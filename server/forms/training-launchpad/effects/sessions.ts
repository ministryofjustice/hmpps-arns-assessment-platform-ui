import crypto from 'node:crypto'
import logger from '../../../../logger'
import { reserveUniqueOasysAssessmentPk } from '../../training-session-launcher/effects/sessions/reserveUniqueIdentifiers'
import { TrainingSessionLauncherEffectsDeps } from '../../training-session-launcher/effects/types'
import { applyRandomization, generateSeed, ScenarioValues } from '../../training-session-launcher/scenarios'
import { Session, TargetApplication, TrainingLauncherPreferences } from '../../training-session-launcher/types'
import { buildScenarioDetails } from './scenarioDetails'
import {
  findScenario,
  LaunchpadScenario,
  locationLabel,
  randomisedFieldsFor,
  scenarioDescription,
  scenarioList,
  SERVICE_LABELS,
  sessionServices,
  shortScenarioName,
} from './scenarios'
import {
  addNotification,
  createInCoordinator,
  generateLaunchpadHandoverLink,
  launchpadUrl,
  LaunchpadContext,
  LaunchpadRole,
  NOTIFICATION_TARGETS,
  readTrainingLauncher,
  removeUnusedStubs,
  requirePreferencesId,
  rolePaths,
  updateTrainingLauncher,
  withReservedIdentifiers,
} from './shared'

export type SessionStatus = 'Not started' | 'In progress' | 'Completed'

/**
 * A stored session with the launchpad's own fields. The launcher keeps unknown fields when it updates a session,
 * so these survive the Coordinator and handover helpers.
 */
export type LaunchpadSession = Session & {
  launchpadStatus?: SessionStatus
  /** The service the session was started in. Continue session opens it again */
  launchpadService?: TargetApplication
}

export const STATUSES: SessionStatus[] = ['Not started', 'In progress', 'Completed']

const STATUS_TAG_CLASSES: Record<SessionStatus, string> = {
  'Not started': 'govuk-tag--grey',
  'In progress': 'govuk-tag--light-blue',
  Completed: 'govuk-tag--green',
}

export const CREATE_FAILED_MESSAGE =
  'The session could not be created. Try again. If it keeps happening, tell the training team.'

export const LAUNCH_FAILED_MESSAGE =
  'The session could not be opened. Try again. If it keeps happening, tell the training team.'

export const RESET_FAILED_MESSAGE =
  'The session could not be reset. Try again. If it keeps happening, tell the training team.'

const firstValue = (value: unknown): string | undefined => {
  const first = Array.isArray(value) ? value[0] : value

  return typeof first === 'string' ? first : undefined
}

const queryParam = (context: LaunchpadContext, key: string): string | undefined =>
  firstValue(context.getQueryParam(key))

/** Sessions created before the launchpad had no status. They have been opened, so they count as in progress */
export function sessionStatus(session: LaunchpadSession): SessionStatus {
  return session.launchpadStatus ?? 'In progress'
}

function learnerSessionIds(trainingLauncher: TrainingLauncherPreferences): Set<string> {
  return new Set(Object.values(trainingLauncher.learnerScenarioSessionIds ?? {}).flat())
}

/**
 * One role's sessions, newest first. Learner sessions are the ones in the learner index.
 * Every other session belongs to trainers, including sessions made in the Training session launcher.
 */
export function roleSessions(trainingLauncher: TrainingLauncherPreferences, role: LaunchpadRole): LaunchpadSession[] {
  const learnerIds = learnerSessionIds(trainingLauncher)

  return trainingLauncher.sessions
    .filter(session => learnerIds.has(session.id) === (role === 'learner'))
    .sort((a, b) => b.createdAt - a.createdAt)
}

/** The scenario a session came from: its scenario ID, or a scenario name that only one scenario has */
export function sessionScenario(session: Session, scenarios: LaunchpadScenario[]): LaunchpadScenario | undefined {
  if (session.scenarioId) {
    return scenarios.find(scenario => scenario.id === session.scenarioId)
  }

  const matches = scenarios.filter(scenario => scenario.name === session.name || scenario.displayName === session.name)

  return matches.length === 1 ? matches[0] : undefined
}

export function scenarioSessions(
  trainingLauncher: TrainingLauncherPreferences,
  role: LaunchpadRole,
  scenarioId: string,
): LaunchpadSession[] {
  const scenarios = scenarioList(trainingLauncher)

  return roleSessions(trainingLauncher, role).filter(session => sessionScenario(session, scenarios)?.id === scenarioId)
}

/** Stores a session. Learner sessions are also indexed under their scenario */
export function addRoleSession(
  trainingLauncher: TrainingLauncherPreferences,
  role: LaunchpadRole,
  session: LaunchpadSession & { scenarioId: string },
): TrainingLauncherPreferences {
  const sessions = [...trainingLauncher.sessions, session]

  if (role === 'trainer') {
    return { ...trainingLauncher, sessions }
  }

  const index = trainingLauncher.learnerScenarioSessionIds ?? {}

  return {
    ...trainingLauncher,
    sessions,
    learnerScenarioSessionIds: {
      ...index,
      [session.scenarioId]: [...(index[session.scenarioId] ?? []), session.id],
    },
  }
}

/** Removes sessions by ID, keeping the learner index in step so no ID points at a removed session */
export function removeSessions(
  trainingLauncher: TrainingLauncherPreferences,
  sessionIds: string[],
): TrainingLauncherPreferences {
  const removed = new Set(sessionIds)
  const index = trainingLauncher.learnerScenarioSessionIds ?? {}

  return {
    ...trainingLauncher,
    sessions: trainingLauncher.sessions.filter(session => !removed.has(session.id)),
    learnerScenarioSessionIds: Object.fromEntries(
      Object.entries(index)
        .map(([scenarioId, ids]): [string, string[]] => [scenarioId, ids.filter(id => !removed.has(id))])
        .filter(([, ids]) => ids.length > 0),
    ),
  }
}

function replaceSession(trainingLauncher: TrainingLauncherPreferences, session: Session): TrainingLauncherPreferences {
  return {
    ...trainingLauncher,
    sessions: trainingLauncher.sessions.map(stored => (stored.id === session.id ? session : stored)),
  }
}

const LONDON = 'Europe/London'

const londonDay = (date: Date) => date.toLocaleDateString('en-CA', { timeZone: LONDON })

/** "Created just now", "Created 5 mins ago", "Created yesterday at 09:30" and so on, as the prototype shows them */
export function formatSessionCreatedAt(createdAt: number, now: number = Date.now()): string {
  const created = new Date(createdAt)

  if (Number.isNaN(created.getTime())) {
    return 'Creation time unavailable'
  }

  const minutes = Math.floor((now - createdAt) / 60000)

  if (minutes < 1) {
    return 'Created just now'
  }

  if (minutes < 60) {
    return `Created ${minutes} ${minutes === 1 ? 'min' : 'mins'} ago`
  }

  const today = londonDay(new Date(now))

  if (londonDay(created) === today) {
    const hours = Math.floor(minutes / 60)
    return `Created ${hours} ${hours === 1 ? 'hour' : 'hours'} ago`
  }

  const [year, month, day] = today.split('-').map(Number)
  const yesterday = new Date(Date.UTC(year, month - 1, day - 1)).toISOString().slice(0, 10)
  const time = created.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: LONDON })

  if (londonDay(created) === yesterday) {
    return `Created yesterday at ${time}`
  }

  const date = created.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: LONDON })

  return `Created on ${date} at ${time}`
}

const personName = (values: Partial<ScenarioValues>) => [values.givenName, values.familyName].filter(Boolean).join(' ')

export interface SessionCard {
  id: string
  title: string
  status: SessionStatus
  statusClass: string
  person: string
  createdAtIso: string
  createdLabel: string
  expanded: boolean
  /** Start buttons, shown while the session is not started */
  startServices: { value: TargetApplication; text: string }[]
  /** The service Continue session opens, once the session is started */
  continueService?: TargetApplication
  resetHref: string
  deleteHref: string
  /** Where the handover sends the person back to */
  returnPath: string
}

interface CardOptions {
  role: LaunchpadRole
  scenarios: LaunchpadScenario[]
  /** The scenario page the card is on. Without it the card is on All sessions */
  scenarioId?: string
  expandedId?: string
  now: number
}

function buildSessionCard(session: LaunchpadSession, options: CardOptions): SessionCard {
  const paths = rolePaths(options.role)
  const status = sessionStatus(session)
  const services = sessionServices(session.flags)
  const scenario = sessionScenario(session, options.scenarios)
  const actionQuery = options.scenarioId
    ? { session: session.id, scenario: options.scenarioId }
    : { session: session.id, from: 'sessions' }
  const continueService =
    session.launchpadService && services.includes(session.launchpadService)
      ? session.launchpadService
      : (services.find(service => service === session.targetApplication) ?? services[0])

  return {
    id: session.id,
    title: scenario?.displayName ?? session.name,
    status,
    statusClass: STATUS_TAG_CLASSES[status],
    person: [personName(session.values), session.values.crn, locationLabel(session.values.location)]
      .filter(Boolean)
      .join(' • '),
    createdAtIso: new Date(session.createdAt).toISOString(),
    createdLabel: formatSessionCreatedAt(session.createdAt, options.now),
    expanded: session.id === options.expandedId,
    startServices:
      status === 'Not started'
        ? services.map(service => ({ value: service, text: `Start ${SERVICE_LABELS[service]}` }))
        : [],
    continueService: status === 'Not started' ? undefined : continueService,
    resetHref: launchpadUrl(`${paths.base}/reset-session`, actionQuery),
    deleteHref: launchpadUrl(`${paths.base}/delete-session`, actionQuery),
    returnPath: options.scenarioId
      ? launchpadUrl(paths.scenario, { scenario: options.scenarioId, history: session.id })
      : launchpadUrl(paths.sessions, { session: session.id }),
  }
}

/** Cards for the same person get the start of the session ID, so they can be told apart */
function buildSessionCards(sessions: LaunchpadSession[], options: CardOptions): SessionCard[] {
  const cards = sessions.map(session => buildSessionCard(session, options))
  const counts = new Map<string, number>()

  cards.forEach(card => counts.set(card.person, (counts.get(card.person) ?? 0) + 1))

  return cards.map(card =>
    (counts.get(card.person) ?? 0) > 1 ? { ...card, person: `${card.person} • Session ${card.id.slice(0, 8)}` } : card,
  )
}

function scenarioPreview(scenario: LaunchpadScenario, open: boolean, section: unknown, detailsHref: string) {
  return {
    open,
    section: open && section === 'needs' ? 'needs' : 'person',
    detailsHref,
    details: buildScenarioDetails(scenario.fixedValues, scenario.flags, randomisedFieldsFor(scenario)),
  }
}

/**
 * Sets data `scenarioList`: every scenario with its session count and collapsed details.
 * Query `scenario` opens one scenario's details, `section` picks its Person or Criminogenic needs tab.
 */
export const loadScenarioList =
  (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext, role: LaunchpadRole) => {
    const paths = rolePaths(role)
    const trainingLauncher = await readTrainingLauncher(deps, requirePreferencesId(context))
    const scenarios = scenarioList(trainingLauncher)
    const sessions = roleSessions(trainingLauncher, role)
    const openId = queryParam(context, 'scenario')

    context.setData(
      'scenarioList',
      scenarios.map(scenario => {
        const count = sessions.filter(session => sessionScenario(session, scenarios)?.id === scenario.id).length

        return {
          id: scenario.id,
          name: scenario.displayName,
          href: launchpadUrl(paths.scenario, { scenario: scenario.id }),
          sessionCount: `${count} ${count === 1 ? 'session' : 'sessions'}`,
          description: scenarioDescription(scenario),
          deleteHref:
            role === 'trainer' && scenario.custom
              ? launchpadUrl(`${paths.base}/delete-scenario`, { scenario: scenario.id })
              : undefined,
          ...scenarioPreview(
            scenario,
            openId === scenario.id,
            queryParam(context, 'section'),
            `${launchpadUrl(paths.scenarios, { scenario: scenario.id })}&`,
          ),
        }
      }),
    )
  }

/**
 * Sets data `scenarioPage` for the scenario in query `scenario`: its latest session and session history.
 * Query `history` expands one session, `created` marks the session just created, `section` opens the details.
 */
export const loadScenarioPage =
  (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext, role: LaunchpadRole) => {
    const paths = rolePaths(role)
    const trainingLauncher = await readTrainingLauncher(deps, requirePreferencesId(context))
    const scenario = findScenario(trainingLauncher, queryParam(context, 'scenario'))

    if (!scenario) {
      return
    }

    const section = queryParam(context, 'section')
    const cards = buildSessionCards(scenarioSessions(trainingLauncher, role, scenario.id), {
      role,
      scenarios: scenarioList(trainingLauncher),
      scenarioId: scenario.id,
      expandedId: queryParam(context, 'history'),
      now: Date.now(),
    })

    context.setData('scenarioPage', {
      id: scenario.id,
      name: scenario.displayName,
      description: scenarioDescription(scenario),
      customiseHref: role === 'trainer' ? launchpadUrl(paths.customise, { scenario: scenario.id }) : undefined,
      latest: cards[0],
      history: cards.slice(1),
      justCreated: cards.length > 0 && cards[0].id === queryParam(context, 'created'),
      deleteAllHref: launchpadUrl(`${paths.base}/delete-all-sessions`, { scenario: scenario.id }),
      ...scenarioPreview(
        scenario,
        Boolean(section),
        section,
        `${launchpadUrl(paths.scenario, { scenario: scenario.id })}&`,
      ),
    })
  }

/**
 * Sets data `sessionsPage`: the role's sessions, newest first, with the View filter.
 * Query `view` is a scenario ID or `status:<status>`. Query `session` expands one session.
 */
export const loadSessionsPage =
  (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext, role: LaunchpadRole) => {
    const trainingLauncher = await readTrainingLauncher(deps, requirePreferencesId(context))
    const scenarios = scenarioList(trainingLauncher)
    const view = queryParam(context, 'view') ?? ''
    const statusFilter = view.startsWith('status:') ? view.slice('status:'.length) : undefined
    const scenarioFilter = statusFilter === undefined && view ? view : undefined
    const sessions = roleSessions(trainingLauncher, role).filter(session => {
      if (statusFilter !== undefined) {
        return sessionStatus(session) === statusFilter
      }

      return scenarioFilter === undefined || sessionScenario(session, scenarios)?.id === scenarioFilter
    })
    const cards = buildSessionCards(sessions, {
      role,
      scenarios,
      expandedId: queryParam(context, 'session'),
      now: Date.now(),
    })

    let emptyText = 'No sessions yet.'

    if (statusFilter !== undefined) {
      emptyText = 'There are no sessions with this status.'
    } else if (scenarioFilter !== undefined) {
      emptyText = 'There are no sessions for this scenario.'
    }

    context.setData('sessionsPage', {
      view,
      filtered: Boolean(view),
      scenarioOptions: scenarios.map(scenario => ({
        value: scenario.id,
        text: shortScenarioName(scenario),
        selected: scenario.id === scenarioFilter,
      })),
      statusOptions: STATUSES.map(status => ({
        value: `status:${status}`,
        text: status,
        selected: status === statusFilter,
      })),
      latest: cards[0],
      history: cards.slice(1),
      emptyText,
    })
  }

/**
 * Creates a Not started session from the posted `scenarioId` and adds it to the role's sessions. Reserves a unique
 * CRN and OASys assessment PK when they are random, then creates the session in the Coordinator API.
 * Sets data `createdSessionId` and `createdScenarioId`, or `actionError` when it failed.
 */
export const createSession =
  (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext, role: LaunchpadRole) => {
    const preferencesId = requirePreferencesId(context)
    const trainingLauncher = await readTrainingLauncher(deps, preferencesId)
    const scenario = findScenario(trainingLauncher, context.getPostData('scenarioId'))

    if (!scenario) {
      context.setData('actionError', CREATE_FAILED_MESSAGE)
      return
    }

    try {
      const randomisedFields = randomisedFieldsFor(scenario)
      const resolved = applyRandomization(scenario.fixedValues, randomisedFields, generateSeed())
      const values = await withReservedIdentifiers(deps, resolved, randomisedFields)
      const session: LaunchpadSession & { scenarioId: string } = {
        id: crypto.randomUUID(),
        name: scenario.name,
        createdAt: Date.now(),
        targetApplication: sessionServices(scenario.flags)[0] ?? 'sentence-plan',
        flags: scenario.flags,
        values,
        scenarioId: scenario.id,
        launchpadStatus: 'Not started',
      }

      await updateTrainingLauncher(deps, preferencesId, current => addRoleSession(current, role, session))

      try {
        await createInCoordinator(deps, context, session, preferencesId, NOTIFICATION_TARGETS[role], {
          mergeOldPk: scenario.mergeOldPk,
        })
      } catch (error) {
        // Without the Coordinator association the session cannot be opened, so it is removed again
        await updateTrainingLauncher(deps, preferencesId, current => removeSessions(current, [session.id]))
        throw error
      }

      context.setData('createdSessionId', session.id)
      context.setData('createdScenarioId', scenario.id)
    } catch (error) {
      logger.error({ err: error, scenarioId: scenario.id, role }, 'Training launchpad: could not create session')
      context.setData('actionError', CREATE_FAILED_MESSAGE)
    }
  }

function safeReturnPath(role: LaunchpadRole, returnPath: unknown): string {
  const { base, sessions } = rolePaths(role)

  return typeof returnPath === 'string' && returnPath.startsWith(`${base}/`) ? returnPath : sessions
}

/**
 * Opens the posted `sessionId` in the posted `service` through the Handover service, which brings the person back
 * to the posted `returnPath`. A Not started session becomes In progress and remembers the service.
 * Sets data `handoverLink`, or `actionError` when it failed.
 */
export const launchSession =
  (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext, role: LaunchpadRole) => {
    const preferencesId = requirePreferencesId(context)
    const trainingLauncher = await readTrainingLauncher(deps, preferencesId)
    const session = roleSessions(trainingLauncher, role).find(stored => stored.id === context.getPostData('sessionId'))
    const service = context.getPostData('service') as TargetApplication | undefined

    if (!session || !service || !sessionServices(session.flags).includes(service)) {
      context.setData('actionError', LAUNCH_FAILED_MESSAGE)
      return
    }

    await generateLaunchpadHandoverLink(
      deps,
      context,
      session.id,
      service,
      safeReturnPath(role, context.getPostData('returnPath')),
    )

    if (context.getData('handoverApiFailure') || !context.getData('handoverLink')) {
      context.setData('actionError', LAUNCH_FAILED_MESSAGE)
      return
    }

    if (sessionStatus(session) === 'Not started') {
      await updateTrainingLauncher(deps, preferencesId, current => {
        const stored = current.sessions.find(item => item.id === session.id)

        return stored
          ? replaceSession(current, { ...stored, launchpadStatus: 'In progress', launchpadService: service } as Session)
          : current
      })
    }
  }

export type ConfirmKind = 'reset-session' | 'delete-session' | 'delete-all-sessions' | 'reset-sessions'

const readParam = (context: LaunchpadContext, key: string): string | undefined =>
  queryParam(context, key) ?? firstValue(context.getPostData(key))

interface SessionTarget {
  session: LaunchpadSession
  title: string
  /** Scenario page the action came from. Without it the action came from All sessions */
  scenarioId?: string
}

function findSessionTarget(
  trainingLauncher: TrainingLauncherPreferences,
  role: LaunchpadRole,
  context: LaunchpadContext,
): SessionTarget | undefined {
  const session = roleSessions(trainingLauncher, role).find(stored => stored.id === readParam(context, 'session'))

  if (!session) {
    return undefined
  }

  const scenarios = scenarioList(trainingLauncher)
  const scenario = sessionScenario(session, scenarios)
  const requestedScenario = readParam(context, 'from') === 'sessions' ? undefined : readParam(context, 'scenario')

  return {
    session,
    title: scenario?.displayName ?? session.name,
    scenarioId: requestedScenario && requestedScenario === scenario?.id ? scenario.id : undefined,
  }
}

/** The page a session action goes back to: the scenario page it came from, or All sessions */
function sessionReturnUrl(role: LaunchpadRole, target: SessionTarget, keepExpanded: boolean): string {
  const paths = rolePaths(role)

  if (target.scenarioId) {
    return launchpadUrl(paths.scenario, {
      scenario: target.scenarioId,
      history: keepExpanded ? target.session.id : undefined,
    })
  }

  return launchpadUrl(paths.sessions, { session: keepExpanded ? target.session.id : undefined })
}

/**
 * Sets data `confirm` for a confirmation page, and data `confirmFallback`, the page to go back to when there is
 * nothing to confirm. Reads `session`, `scenario` and `from` from the query, or from the posted form.
 */
export const loadSessionConfirm =
  (deps: TrainingSessionLauncherEffectsDeps) =>
  async (context: LaunchpadContext, role: LaunchpadRole, kind: ConfirmKind) => {
    const paths = rolePaths(role)
    const trainingLauncher = await readTrainingLauncher(deps, requirePreferencesId(context))

    context.setData('confirmFallback', paths.sessions)

    if (kind === 'reset-sessions') {
      if (roleSessions(trainingLauncher, role).length > 0) {
        context.setData('confirm', {
          title: 'Are you sure you want to reset all sessions?',
          body: 'This will remove all your training sessions. It will not delete any saved scenarios.',
          confirmText: 'Yes, reset all sessions',
          cancelHref: paths.sessions,
          fields: {},
        })
      }
      return
    }

    if (kind === 'delete-all-sessions') {
      const scenario = findScenario(trainingLauncher, readParam(context, 'scenario'))

      context.setData(
        'confirmFallback',
        scenario ? launchpadUrl(paths.scenario, { scenario: scenario.id }) : paths.scenarios,
      )

      if (scenario && scenarioSessions(trainingLauncher, role, scenario.id).length > 0) {
        context.setData('confirm', {
          title: 'Are you sure you want to delete all sessions for this scenario?',
          person: scenario.displayName,
          body: 'This will permanently delete the latest session and its session history for this scenario. Sessions for other scenarios will not change.',
          confirmText: 'Yes, delete all sessions',
          cancelHref: launchpadUrl(paths.scenario, { scenario: scenario.id }),
          fields: { scenario: scenario.id },
        })
      }
      return
    }

    const target = findSessionTarget(trainingLauncher, role, context)

    if (!target) {
      return
    }

    const reset = kind === 'reset-session'

    context.setData('confirm', {
      title: `Are you sure you want to ${reset ? 'reset' : 'delete'} this session?`,
      person: [target.title, personName(target.session.values), target.session.values.crn].filter(Boolean).join(', '),
      body: reset
        ? 'This will mark this session as Not started. It will stay in your session list and no other sessions will change.'
        : 'This will permanently delete this session. No other sessions will change.',
      confirmText: reset ? 'Yes, reset session' : 'Yes, delete session',
      cancelHref: sessionReturnUrl(role, target, true),
      fields: target.scenarioId
        ? { session: target.session.id, scenario: target.scenarioId }
        : { session: target.session.id, from: 'sessions' },
    })
  }

/**
 * Marks the posted `session` as Not started. When its OASys assessment PK was random, the session gets a new unique
 * PK and a new Coordinator association, so starting it again starts a fresh assessment and plan.
 * Sets data `returnUrl`, or `actionError` when it failed and the session was left as it was.
 */
export const resetSession =
  (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext, role: LaunchpadRole) => {
    const preferencesId = requirePreferencesId(context)
    const trainingLauncher = await readTrainingLauncher(deps, preferencesId)
    const target = findSessionTarget(trainingLauncher, role, context)

    if (!target) {
      context.setData('returnUrl', rolePaths(role).sessions)
      return
    }

    const original = target.session
    const scenario = sessionScenario(original, scenarioList(trainingLauncher))
    // A merged session's previous PK has already been merged, so it keeps its association
    const freshPk =
      !original.flags.includes('MERGED') && (!scenario || randomisedFieldsFor(scenario).includes('oasysAssessmentPk'))

    try {
      if (freshPk) {
        const oasysAssessmentPk = await reserveUniqueOasysAssessmentPk(deps.preferencesStore)
        const fresh: LaunchpadSession = {
          ...original,
          values: { ...original.values, oasysAssessmentPk },
          launchpadStatus: 'Not started',
          launchpadService: undefined,
          sanAssessmentId: undefined,
          sanAssessmentVersion: undefined,
          sentencePlanId: undefined,
          sentencePlanVersion: undefined,
          tieringAssessmentId: undefined,
          tieringAssessmentVersion: undefined,
        }

        await updateTrainingLauncher(deps, preferencesId, current => replaceSession(current, fresh))

        try {
          await createInCoordinator(deps, context, fresh, preferencesId, NOTIFICATION_TARGETS[role])
        } catch (error) {
          await updateTrainingLauncher(deps, preferencesId, current => replaceSession(current, original))
          throw error
        }
      } else {
        await updateTrainingLauncher(deps, preferencesId, current =>
          replaceSession(current, {
            ...original,
            launchpadStatus: 'Not started',
            launchpadService: undefined,
          } as Session),
        )
      }
    } catch (error) {
      logger.error({ err: error, sessionId: original.id, role }, 'Training launchpad: could not reset session')
      context.setData('actionError', RESET_FAILED_MESSAGE)
      return
    }

    addNotification(context, {
      type: 'success',
      title: 'Session reset',
      message: `${target.title} session for ${personName(original.values) || 'this person'} is now Not started.`,
      target: NOTIFICATION_TARGETS[role],
    })
    context.setData('returnUrl', sessionReturnUrl(role, target, true))
  }

async function deleteSessions(
  deps: TrainingSessionLauncherEffectsDeps,
  preferencesId: string,
  sessionIds: string[],
): Promise<number> {
  let removed: Session[] = []
  let remaining: Session[] = []
  const ids = new Set(sessionIds)

  await updateTrainingLauncher(deps, preferencesId, current => {
    removed = current.sessions.filter(session => ids.has(session.id))
    const updated = removeSessions(current, sessionIds)
    remaining = updated.sessions

    return updated
  })

  await removeUnusedStubs(deps, removed, remaining)

  return removed.length
}

/** Deletes the posted `session`. Sets data `returnUrl` */
export const deleteSession =
  (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext, role: LaunchpadRole) => {
    const preferencesId = requirePreferencesId(context)
    const trainingLauncher = await readTrainingLauncher(deps, preferencesId)
    const target = findSessionTarget(trainingLauncher, role, context)

    if (!target) {
      context.setData('returnUrl', rolePaths(role).sessions)
      return
    }

    await deleteSessions(deps, preferencesId, [target.session.id])

    addNotification(context, {
      type: 'success',
      title: 'Session deleted',
      message: `${target.title} session for ${personName(target.session.values) || 'this person'} has been deleted.`,
      target: NOTIFICATION_TARGETS[role],
    })
    context.setData('returnUrl', sessionReturnUrl(role, target, false))
  }

/** Deletes every session of the posted `scenario` for this role. Sets data `returnUrl` */
export const deleteAllScenarioSessions =
  (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext, role: LaunchpadRole) => {
    const paths = rolePaths(role)
    const preferencesId = requirePreferencesId(context)
    const trainingLauncher = await readTrainingLauncher(deps, preferencesId)
    const scenario = findScenario(trainingLauncher, readParam(context, 'scenario'))

    if (!scenario) {
      context.setData('returnUrl', paths.scenarios)
      return
    }

    const sessions = scenarioSessions(trainingLauncher, role, scenario.id)
    const count = await deleteSessions(
      deps,
      preferencesId,
      sessions.map(session => session.id),
    )

    if (count > 0) {
      addNotification(context, {
        type: 'success',
        title: 'Sessions deleted',
        message: `All sessions for ${scenario.displayName} have been deleted.`,
        target: NOTIFICATION_TARGETS[role],
      })
    }
    context.setData('returnUrl', launchpadUrl(paths.scenario, { scenario: scenario.id }))
  }

/** Deletes all of this role's sessions. Saved scenarios and the other role's sessions do not change */
export const resetRoleSessions =
  (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext, role: LaunchpadRole) => {
    const preferencesId = requirePreferencesId(context)
    const trainingLauncher = await readTrainingLauncher(deps, preferencesId)
    const count = await deleteSessions(
      deps,
      preferencesId,
      roleSessions(trainingLauncher, role).map(session => session.id),
    )

    if (count > 0) {
      addNotification(context, {
        type: 'success',
        title: 'Sessions reset',
        message: 'All your training sessions have been deleted.',
        target: NOTIFICATION_TARGETS[role],
      })
    }
    context.setData('returnUrl', rolePaths(role).sessions)
  }
