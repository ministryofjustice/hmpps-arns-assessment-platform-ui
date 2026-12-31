import { HandoverApiClient } from '../../../data'
import { CreateHandoverLinkRequest } from '../../../interfaces/handover-api/request'
import config from '../../../config'
import { generateHandoverLink } from '../../training-session-launcher/effects/sessions/generateHandoverLink'
import { createInCoordinatorAndUpdatePreferences } from '../../training-session-launcher/effects/sessions/coordinatorHelpers'
import { reserveUniqueIdentifiers } from '../../training-session-launcher/effects/sessions/reserveUniqueIdentifiers'
import { removeTrainingStubs } from '../../training-session-launcher/effects/sessions/trainingStubs'
import { TrainingSessionLauncherEffectsDeps } from '../../training-session-launcher/effects/types'
import { ScenarioFieldKey, ScenarioValues } from '../../training-session-launcher/scenarios'
import {
  Session,
  TargetApplication,
  TrainingLauncherPreferences,
  TrainingSessionLauncherContext,
} from '../../training-session-launcher/types'

export type LaunchpadContext = TrainingSessionLauncherContext

export interface StoredPreferences extends Record<string, unknown> {
  trainingLauncher?: TrainingLauncherPreferences
}

export const LAUNCHPAD_PATH = '/training-launchpad'

export type LaunchpadRole = 'learner' | 'trainer'

/** Pages of one role's space, such as `/training-launchpad/learner` */
export const rolePaths = (role: LaunchpadRole) => {
  const base = `${LAUNCHPAD_PATH}/${role}`

  return {
    base,
    scenarios: `${base}/select-a-scenario`,
    scenario: `${base}/scenario`,
    sessions: `${base}/your-sessions`,
    customise: `${base}/customise-scenario`,
  }
}

export const LAUNCHPAD_PATHS = {
  home: `${LAUNCHPAD_PATH}/home`,
} as const

/** One notification target per role, kept apart from the Training session launcher's own targets */
export const NOTIFICATION_TARGETS: Record<LaunchpadRole, string> = {
  learner: 'training-launchpad:learner',
  trainer: 'training-launchpad:trainer',
}

/** Builds a launchpad URL with its query, leaving out empty values */
export function launchpadUrl(path: string, query: Record<string, string | undefined> = {}): string {
  const params = new URLSearchParams(
    Object.entries(query).filter((entry): entry is [string, string] => Boolean(entry[1])),
  ).toString()

  return params ? `${path}?${params}` : path
}

export interface LaunchpadNotification {
  type: 'success' | 'information'
  title: string
  message: string
  target: string
}

export const emptyTrainingLauncher = (): TrainingLauncherPreferences => ({
  savedScenarios: [],
  sessions: [],
  learnerScenarioSessionIds: {},
})

export function requirePreferencesId(context: LaunchpadContext): string {
  const preferencesId = context.getState('preferencesId')

  if (!preferencesId) {
    throw new Error('Training launchpad: preferencesId is missing from state')
  }

  return preferencesId
}

export async function readTrainingLauncher(
  deps: TrainingSessionLauncherEffectsDeps,
  preferencesId: string,
): Promise<TrainingLauncherPreferences> {
  const preferences = await deps.preferencesStore.get<StoredPreferences>(preferencesId)

  return { ...emptyTrainingLauncher(), ...(preferences?.trainingLauncher ?? {}) }
}

export async function updateTrainingLauncher(
  deps: TrainingSessionLauncherEffectsDeps,
  preferencesId: string,
  change: (trainingLauncher: TrainingLauncherPreferences) => TrainingLauncherPreferences,
): Promise<void> {
  await deps.preferencesStore.update<StoredPreferences>(preferencesId, current => ({
    ...current,
    trainingLauncher: change({ ...emptyTrainingLauncher(), ...(current?.trainingLauncher ?? {}) }),
  }))
}

export function addNotification(context: LaunchpadContext, notification: LaunchpadNotification): void {
  const session = context.getSession()

  session.notifications = [...(session.notifications ?? []), notification]
}

/** Gives the launchpad's targets to notifications the launcher's helpers added for its own Your sessions page */
function retargetNewNotifications(context: LaunchpadContext, fromIndex: number, target: string): void {
  const session = context.getSession()

  session.notifications = (session.notifications ?? []).map((notification, index) =>
    index >= fromIndex && notification.target === 'sessions' ? { ...notification, target } : notification,
  )
}

/**
 * Reserves the CRN and OASys assessment PK when they were randomised, so no two sessions share them.
 * A typed or stubbed CRN is kept as it is.
 */
export async function withReservedIdentifiers(
  deps: TrainingSessionLauncherEffectsDeps,
  values: ScenarioValues,
  randomisedFields: ScenarioFieldKey[],
): Promise<ScenarioValues> {
  const reserved = await reserveUniqueIdentifiers(deps.preferencesStore, {
    crn: values.crn,
    oasysAssessmentPk: values.oasysAssessmentPk,
    randomisedCrn: randomisedFields.includes('crn'),
    randomisedOasysAssessmentPk: randomisedFields.includes('oasysAssessmentPk'),
  })

  return {
    ...values,
    crn: reserved.crn ?? values.crn,
    oasysAssessmentPk: reserved.oasysAssessmentPk ?? values.oasysAssessmentPk,
  }
}

/**
 * Creates the session in the Coordinator API through the launcher's helper, which also runs the flag hooks.
 * The Merged flag hook reads the previous PK as an answer, so it is passed in here.
 */
export async function createInCoordinator(
  deps: TrainingSessionLauncherEffectsDeps,
  context: LaunchpadContext,
  session: Session,
  preferencesId: string,
  notificationTarget: string,
  answers: Record<string, unknown> = {},
): Promise<void> {
  const notificationCount = (context.getSession().notifications ?? []).length
  const coordinatorContext = {
    getState: (key: string) => context.getState(key),
    getSession: () => context.getSession(),
    getAnswer: (key: string) => answers[key],
    getPostData: (key: string) => context.getPostData(key),
    setData: (key: string, value: unknown) => context.setData(key, value),
  } as unknown as LaunchpadContext

  await createInCoordinatorAndUpdatePreferences(deps, coordinatorContext, session, preferencesId)

  retargetNewNotifications(context, notificationCount, notificationTarget)
}

/** Points the handover return links at a launchpad page instead of the launcher's Your sessions page */
function withReturnUrl(handoverApiClient: HandoverApiClient, returnUrl: string): HandoverApiClient {
  const wrapped = Object.create(handoverApiClient) as HandoverApiClient

  wrapped.createHandoverLink = (request: CreateHandoverLinkRequest) =>
    handoverApiClient.createHandoverLink({ ...request, user: { ...request.user, returnUrl } })
  wrapped.updateContext = (handoverSessionId, request) =>
    handoverApiClient.updateContext(handoverSessionId, {
      ...request,
      principal: request.principal ? { ...request.principal, returnUrl } : request.principal,
    })

  return wrapped
}

/**
 * Generates a handover link for a stored session with the launcher's effect, so flag handling, Wiremock stubs and
 * the SAN context update stay in one place. Sets data `handoverLink`, or `handoverApiFailure` when it fails.
 */
export async function generateLaunchpadHandoverLink(
  deps: TrainingSessionLauncherEffectsDeps,
  context: LaunchpadContext,
  trainingSessionId: string,
  targetApplication: TargetApplication,
  returnPath: string,
): Promise<void> {
  const postData: Record<string, string> = { trainingSessionId, targetApplication }
  const handoverContext = {
    getState: (key: string) => context.getState(key),
    getPostData: (key: string) => postData[key],
    setData: (key: string, value: unknown) => context.setData(key, value),
  } as unknown as LaunchpadContext

  await generateHandoverLink({
    ...deps,
    handoverApiClient: withReturnUrl(deps.handoverApiClient, `${config.ingressUrl}${returnPath}`),
  })(handoverContext)
}

/** Removes the Wiremock stubs for CRNs that no remaining session uses */
export async function removeUnusedStubs(
  deps: TrainingSessionLauncherEffectsDeps,
  removedSessions: Session[],
  remainingSessions: Session[],
): Promise<void> {
  const stillUsed = new Set(remainingSessions.map(session => session.values.crn))
  const crns = new Set(removedSessions.map(session => session.values.crn).filter(crn => crn && !stillUsed.has(crn)))

  await Promise.all([...crns].map(crn => removeTrainingStubs(deps.wiremockAdminClient, crn)))
}

export function serviceLabel(service: TargetApplication): string {
  return config.handoverTargets[service]?.displayName ?? service
}
