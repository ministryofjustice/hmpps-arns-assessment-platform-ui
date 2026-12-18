import crypto from 'node:crypto'
import logger from '../../../../logger'
import { getExcludedFields } from '../../training-session-launcher/flags/handlers'
import { TrainingSessionLauncherEffectsDeps } from '../../training-session-launcher/effects/types'
import {
  generateSeed,
  getPresetById,
  getRandomizeFields,
  resolvePreset,
  ScenarioPreset,
} from '../../training-session-launcher/scenarios'
import { Session, TargetApplication, TrainingLauncherPreferences } from '../../training-session-launcher/types'
import { buildScenarioDetails, ScenarioDetails } from './scenarioDetails'
import {
  addNotification,
  createInCoordinator,
  generateLaunchpadHandoverLink,
  LAUNCHPAD_PATHS,
  LaunchpadContext,
  NOTIFICATION_TARGETS,
  readTrainingLauncher,
  removeUnusedStubs,
  requirePreferencesId,
  updateTrainingLauncher,
  withReservedIdentifiers,
} from './shared'

export interface LearnerScenario {
  /** The built-in preset the learner scenario starts from */
  id: string
  name: string
  setting: string
}

/** Learners only see the two SAN v2 scenarios */
export const LEARNER_SCENARIOS: LearnerScenario[] = [
  { id: 'san-v2-community', name: 'Strengths and Needs v2 · Community', setting: 'Community' },
  { id: 'san-v2-prison', name: 'Strengths and Needs v2 · Prison', setting: 'Prison' },
]

export const LEARNER_SERVICES: { value: TargetApplication; label: string }[] = [
  { value: 'strengths-and-needs', label: 'Strengths and Needs' },
  { value: 'sentence-plan', label: 'Sentence Plan' },
]

export const LAUNCH_FAILED_MESSAGE =
  'The scenario could not be started. Try again. If it keeps happening, tell the training team.'

export const HANDOVER_FAILED_MESSAGE =
  'The link could not be created. Try again. If it keeps happening, tell the training team.'

export interface LearnerScenarioRow {
  id: string
  name: string
  description: string
  inProgress: boolean
  open: boolean
  section: 'person' | 'needs'
  actions: { service: TargetApplication; text: string }[]
  details: ScenarioDetails
}

export function getLearnerScenario(scenarioId: unknown): LearnerScenario | undefined {
  return LEARNER_SCENARIOS.find(scenario => scenario.id === scenarioId)
}

function getLearnerPreset(scenario: LearnerScenario): ScenarioPreset {
  const preset = getPresetById(scenario.id)

  if (!preset) {
    throw new Error(`Training launchpad: no preset found for learner scenario '${scenario.id}'`)
  }

  return preset
}

function isLearnerService(service: unknown): service is TargetApplication {
  return LEARNER_SERVICES.some(option => option.value === service)
}

/** The scenario's sessions that still exist, oldest first. IDs whose session was removed elsewhere are skipped */
export function learnerSessionsFor(trainingLauncher: TrainingLauncherPreferences, scenarioId: string): Session[] {
  const ids = trainingLauncher.learnerScenarioSessionIds?.[scenarioId] ?? []

  return ids
    .map(id => trainingLauncher.sessions.find(session => session.id === id))
    .filter((session): session is Session => session !== undefined)
}

export function latestLearnerSession(
  trainingLauncher: TrainingLauncherPreferences,
  scenarioId: string,
): Session | undefined {
  return learnerSessionsFor(trainingLauncher, scenarioId).at(-1)
}

/** Stores the session with the other training sessions and indexes it under its scenario */
export function addLearnerSession(
  trainingLauncher: TrainingLauncherPreferences,
  session: Session & { scenarioId: string },
): TrainingLauncherPreferences {
  const index = trainingLauncher.learnerScenarioSessionIds ?? {}

  return {
    ...trainingLauncher,
    sessions: [...trainingLauncher.sessions, session],
    learnerScenarioSessionIds: {
      ...index,
      [session.scenarioId]: [...(index[session.scenarioId] ?? []), session.id],
    },
  }
}

/** Removes the given sessions from both the sessions list and the learner index */
function withoutSessions(
  trainingLauncher: TrainingLauncherPreferences,
  sessionIds: Set<string>,
): TrainingLauncherPreferences {
  const index = trainingLauncher.learnerScenarioSessionIds ?? {}

  return {
    ...trainingLauncher,
    sessions: trainingLauncher.sessions.filter(session => !sessionIds.has(session.id)),
    learnerScenarioSessionIds: Object.fromEntries(
      Object.entries(index)
        .map(([scenarioId, ids]): [string, string[]] => [scenarioId, ids.filter(id => !sessionIds.has(id))])
        .filter(([, ids]) => ids.length > 0),
    ),
  }
}

/**
 * Removes every session of one learner scenario from both the index and the sessions list.
 * Other scenarios and trainer sessions are left as they are.
 */
export function removeLearnerScenario(
  trainingLauncher: TrainingLauncherPreferences,
  scenarioId: string,
): { trainingLauncher: TrainingLauncherPreferences; removed: Session[] } {
  const indexed = new Set(trainingLauncher.learnerScenarioSessionIds?.[scenarioId] ?? [])
  const removed = trainingLauncher.sessions.filter(
    session => indexed.has(session.id) || session.scenarioId === scenarioId,
  )
  const removedIds = new Set([...indexed, ...removed.map(session => session.id)])
  const updated = withoutSessions(trainingLauncher, removedIds)
  const { [scenarioId]: _removed, ...otherScenarios } = updated.learnerScenarioSessionIds ?? {}

  return { trainingLauncher: { ...updated, learnerScenarioSessionIds: otherScenarios }, removed }
}

/** Removes sessions by ID, keeping the learner index in step so no ID points at a removed session */
export function removeSessions(
  trainingLauncher: TrainingLauncherPreferences,
  sessionIds: string[],
): TrainingLauncherPreferences {
  return withoutSessions(trainingLauncher, new Set(sessionIds))
}

async function createLearnerSession(
  deps: TrainingSessionLauncherEffectsDeps,
  context: LaunchpadContext,
  preferencesId: string,
  scenario: LearnerScenario,
  service: TargetApplication,
): Promise<Session | undefined> {
  const preset = getLearnerPreset(scenario)
  const resolved = resolvePreset(preset, generateSeed(), getExcludedFields(preset.flags))
  const values = await withReservedIdentifiers(deps, resolved.values, resolved.randomizeFields)
  const session: Session & { scenarioId: string } = {
    id: crypto.randomUUID(),
    name: scenario.name,
    createdAt: Date.now(),
    targetApplication: service,
    flags: resolved.flags,
    values,
    scenarioId: scenario.id,
  }

  await updateTrainingLauncher(deps, preferencesId, trainingLauncher => addLearnerSession(trainingLauncher, session))

  try {
    await createInCoordinator(deps, context, session, preferencesId, NOTIFICATION_TARGETS.learnerScenarios)
  } catch (error) {
    // Without the Coordinator association the session cannot be opened, so it must not show as in progress
    logger.error({ err: error, scenarioId: scenario.id }, 'Training launchpad: could not start learner scenario')
    await updateTrainingLauncher(deps, preferencesId, trainingLauncher =>
      removeSessions(trainingLauncher, [session.id]),
    )
    context.setData('launchError', LAUNCH_FAILED_MESSAGE)

    return undefined
  }

  return session
}

/**
 * Starts or continues a learner scenario and opens the requested service.
 *
 * Reuses the scenario's latest session when there is one. Otherwise resolves the preset with a fresh seed, reserves
 * a unique CRN and OASys assessment PK, stores the session, indexes it under the scenario and creates it in the
 * Coordinator API. Then sets data `handoverLink` for the redirect, or `launchError` when something failed.
 */
export const startOrContinueLearnerSession =
  (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext) => {
    const preferencesId = requirePreferencesId(context)
    const scenario = getLearnerScenario(context.getPostData('scenarioId'))
    const service = context.getPostData('service')

    if (!scenario || !isLearnerService(service)) {
      context.setData('launchError', LAUNCH_FAILED_MESSAGE)
      return
    }

    const trainingLauncher = await readTrainingLauncher(deps, preferencesId)
    const session =
      latestLearnerSession(trainingLauncher, scenario.id) ??
      (await createLearnerSession(deps, context, preferencesId, scenario, service))

    if (!session) {
      return
    }

    await generateLaunchpadHandoverLink(deps, context, session.id, service, LAUNCHPAD_PATHS.learnerScenarios)

    if (context.getData('handoverApiFailure')) {
      context.setData('launchError', HANDOVER_FAILED_MESSAGE)
    }
  }

/** Resets one learner scenario, removing all of its sessions, then queues the confirmation banner */
export const resetLearnerScenario = (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext) => {
  const preferencesId = requirePreferencesId(context)
  const scenario = getLearnerScenario(context.getPostData('scenarioId'))

  if (!scenario) {
    return
  }

  let removed: Session[] = []
  let remaining: Session[] = []

  await updateTrainingLauncher(deps, preferencesId, current => {
    const result = removeLearnerScenario(current, scenario.id)

    removed = result.removed
    remaining = result.trainingLauncher.sessions

    return result.trainingLauncher
  })

  await removeUnusedStubs(deps, removed, remaining)

  addNotification(context, {
    type: 'success',
    title: 'Scenario reset',
    message: `${scenario.name} has been reset.`,
    target: NOTIFICATION_TARGETS.learnerScenarios,
  })
}

function buildLearnerRow(
  scenario: LearnerScenario,
  session: Session | undefined,
  openScenarioId: unknown,
  section: unknown,
): LearnerScenarioRow {
  const preset = getLearnerPreset(scenario)
  const inProgress = session !== undefined
  const randomisedFields = inProgress ? [] : getRandomizeFields(preset.fixedValues, getExcludedFields(preset.flags))
  const values = session?.values ?? preset.fixedValues
  const person = [preset.fixedValues.givenName, preset.fixedValues.familyName].filter(Boolean).join(' ')
  const open = openScenarioId === scenario.id

  return {
    id: scenario.id,
    name: scenario.name,
    description: ['Strengths and Needs (v2) and Sentence Plan', scenario.setting, person].filter(Boolean).join(' · '),
    inProgress,
    open,
    section: open && section === 'needs' ? 'needs' : 'person',
    actions: LEARNER_SERVICES.map(service => ({
      service: service.value,
      text: `${inProgress ? 'Continue' : 'Start'} ${service.label}`,
    })),
    details: buildScenarioDetails(values, session?.flags ?? preset.flags, randomisedFields, 'Picked when you start'),
  }
}

/** Sets data `learnerScenarios`: one row per learner scenario, showing whether it is in progress */
export const loadLearnerScenarios = (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext) => {
  const trainingLauncher = await readTrainingLauncher(deps, requirePreferencesId(context))
  const openScenarioId = context.getQueryParam('scenario')
  const section = context.getQueryParam('section')

  context.setData(
    'learnerScenarios',
    LEARNER_SCENARIOS.map(scenario =>
      buildLearnerRow(scenario, latestLearnerSession(trainingLauncher, scenario.id), openScenarioId, section),
    ),
  )
}

/** Sets data `resetScenario` when the scenario in the query is a learner scenario with saved progress */
export const loadLearnerResetTarget =
  (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext) => {
    const scenario = getLearnerScenario(context.getQueryParam('scenario') ?? context.getPostData('scenarioId'))

    if (!scenario) {
      return
    }

    const trainingLauncher = await readTrainingLauncher(deps, requirePreferencesId(context))

    if (latestLearnerSession(trainingLauncher, scenario.id)) {
      context.setData('resetScenario', { id: scenario.id, name: scenario.name })
    }
  }
