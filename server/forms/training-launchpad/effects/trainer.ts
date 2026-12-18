import crypto from 'node:crypto'
import logger from '../../../../logger'
import { TrainingScenarioFlag } from '../../training-session-launcher/constants'
import { getExcludedFields, resolveHandoverConfig } from '../../training-session-launcher/flags/handlers'
import { TrainingSessionLauncherEffectsDeps } from '../../training-session-launcher/effects/types'
import {
  applyRandomization,
  generateSeed,
  getRandomizeFields,
  PartialScenarioValues,
  ScenarioFieldKey,
  scenarioPresets,
  ScenarioValues,
} from '../../training-session-launcher/scenarios'
import {
  SavedScenario,
  Session,
  TargetApplication,
  TrainingLauncherPreferences,
} from '../../training-session-launcher/types'
import { customiseOptions, parseCustomiseForm, randomiseFormValues, readFormValues, toFormValues } from './customise'
import { removeSessions } from './learnerSessions'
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

export const GENERATE_FAILED_MESSAGE =
  'The session could not be created. Try again. If it keeps happening, tell the training team.'

export const START_FAILED_MESSAGE =
  'The session could not be opened. Try again. If it keeps happening, tell the training team.'

/** Service labels for the Service to open list, in the order trainers see them */
const SERVICE_LABELS: Record<TargetApplication, string> = {
  'strengths-and-needs': 'Strengths and Needs',
  'sentence-plan': 'Sentence Plan',
  'tiering-assessment': 'Tiering Assessment',
}

const SERVICE_ORDER: TargetApplication[] = ['strengths-and-needs', 'sentence-plan', 'tiering-assessment']

/** A built-in preset or one of the trainer's saved scenarios, as the trainer pages show it */
export interface TrainerScenario {
  id: string
  name: string
  shortDescription: string
  description: string
  custom: boolean
  /** Name of the preset a saved scenario was based on */
  basedOnName?: string
  flags: TrainingScenarioFlag[]
  fixedValues: PartialScenarioValues
}

export interface TrainerSessionRow {
  id: string
  name: string
  person: string
  crn: string
  location: string
  createdAt: string
  createdAtIso: string
  open: boolean
  section: 'person' | 'needs'
  services: { value: TargetApplication; text: string; selected: boolean }[]
  details: ScenarioDetails
}

const LOCATION_LABELS: Record<string, string> = { COMMUNITY: 'Community', PRISON: 'Prison' }

function presetScenarios(): TrainerScenario[] {
  return scenarioPresets.map(preset => ({
    id: preset.id,
    name: preset.name,
    shortDescription: preset.shortDescription,
    description: preset.description,
    custom: false,
    flags: preset.flags,
    fixedValues: preset.fixedValues,
  }))
}

function savedScenarioToTrainerScenario(saved: SavedScenario): TrainerScenario {
  return {
    id: saved.id,
    name: saved.name,
    shortDescription: saved.shortDescription,
    description: saved.description,
    custom: true,
    basedOnName: scenarioPresets.find(preset => preset.id === saved.basedOnPresetId)?.name,
    flags: saved.flags,
    fixedValues: saved.fixedValues,
  }
}

/** Built-in presets first, then the trainer's saved scenarios in the order they were saved */
export function trainerScenarioList(trainingLauncher: TrainingLauncherPreferences): TrainerScenario[] {
  return [...presetScenarios(), ...trainingLauncher.savedScenarios.map(savedScenarioToTrainerScenario)]
}

export function findTrainerScenario(
  trainingLauncher: TrainingLauncherPreferences,
  scenarioId: unknown,
): TrainerScenario | undefined {
  return trainerScenarioList(trainingLauncher).find(scenario => scenario.id === scenarioId)
}

function randomisedFieldsFor(scenario: { flags: TrainingScenarioFlag[]; fixedValues: PartialScenarioValues }) {
  return getRandomizeFields(scenario.fixedValues, getExcludedFields(scenario.flags, scenario.fixedValues))
}

/** The services a session can open, Strengths and Needs first */
export function sessionServices(flags: TrainingScenarioFlag[]): TargetApplication[] {
  const available = resolveHandoverConfig(flags).availableServices

  return SERVICE_ORDER.filter(service => available.includes(service))
}

/**
 * Stores a new trainer session and creates it in the Coordinator API.
 * When the Coordinator call fails the session is removed again and data `actionError` is set.
 */
async function createTrainerSession(
  deps: TrainingSessionLauncherEffectsDeps,
  context: LaunchpadContext,
  scenario: { name: string; flags: TrainingScenarioFlag[]; fixedValues: PartialScenarioValues },
  answers: Record<string, unknown> = {},
): Promise<Session | undefined> {
  const preferencesId = requirePreferencesId(context)
  const randomisedFields: ScenarioFieldKey[] = randomisedFieldsFor(scenario)
  const resolved: ScenarioValues = applyRandomization(scenario.fixedValues, randomisedFields, generateSeed())
  const values = await withReservedIdentifiers(deps, resolved, randomisedFields)
  const session: Session = {
    id: crypto.randomUUID(),
    name: scenario.name,
    createdAt: Date.now(),
    targetApplication: sessionServices(scenario.flags)[0] ?? 'sentence-plan',
    flags: scenario.flags,
    values,
  }

  await updateTrainingLauncher(deps, preferencesId, trainingLauncher => ({
    ...trainingLauncher,
    sessions: [...trainingLauncher.sessions, session],
  }))

  try {
    await createInCoordinator(deps, context, session, preferencesId, NOTIFICATION_TARGETS.trainerSessions, answers)
  } catch (error) {
    logger.error({ err: error, scenarioName: scenario.name }, 'Training launchpad: could not create trainer session')
    await updateTrainingLauncher(deps, preferencesId, trainingLauncher =>
      removeSessions(trainingLauncher, [session.id]),
    )
    context.setData('actionError', GENERATE_FAILED_MESSAGE)

    return undefined
  }

  context.setData('generatedSessionId', session.id)
  addNotification(context, {
    type: 'success',
    title: 'Session created',
    message: `${session.name} session started.`,
    target: NOTIFICATION_TARGETS.trainerSessions,
  })

  return session
}

/**
 * Sets data `trainerScenarios` with the scenario list and the selected scenario's details.
 * Query `scenario` picks the scenario, `section` picks the Person or Criminogenic needs tab.
 */
export const loadTrainerScenarios = (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext) => {
  const trainingLauncher = await readTrainingLauncher(deps, requirePreferencesId(context))
  const scenarios = trainerScenarioList(trainingLauncher)
  const selected = scenarios.find(scenario => scenario.id === context.getQueryParam('scenario')) ?? scenarios[0]
  const section = context.getQueryParam('section') === 'needs' ? 'needs' : 'person'
  const toItem = (scenario: TrainerScenario) => ({
    id: scenario.id,
    name: scenario.name,
    shortDescription: scenario.shortDescription,
    selected: scenario.id === selected.id,
  })

  context.setData('trainerScenarios', {
    presets: scenarios.filter(scenario => !scenario.custom).map(toItem),
    saved: scenarios.filter(scenario => scenario.custom).map(toItem),
    selected: {
      id: selected.id,
      name: selected.name,
      description: selected.description,
      custom: selected.custom,
      basedOnName: selected.basedOnName,
      section,
      details: buildScenarioDetails(selected.fixedValues, selected.flags, randomisedFieldsFor(selected)),
    },
  })
}

/** Generates a session from the posted `scenarioId`, a built-in preset or a saved scenario */
export const generateTrainerSession =
  (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext) => {
    const trainingLauncher = await readTrainingLauncher(deps, requirePreferencesId(context))
    const scenario = findTrainerScenario(trainingLauncher, context.getPostData('scenarioId'))

    if (!scenario) {
      context.setData('actionError', GENERATE_FAILED_MESSAGE)
      return
    }

    await createTrainerSession(deps, context, scenario)
  }

/**
 * Sets data `customise` for the customise page, starting from the scenario in post `basedOn` or query `scenario`.
 * After a POST that did not redirect, the template shows data `customiseForm` (the posted or randomised form) instead.
 */
export const loadCustomiseForm = (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext) => {
  const trainingLauncher = await readTrainingLauncher(deps, requirePreferencesId(context))
  const baseId = context.getPostData('basedOn') ?? context.getQueryParam('scenario')
  const base = findTrainerScenario(trainingLauncher, baseId) ?? trainerScenarioList(trainingLauncher)[0]

  context.setData('customise', {
    base: { id: base.id, name: base.name },
    form: toFormValues(base.fixedValues, {
      name: base.name,
      description: base.description,
      basedOn: base.id,
      flags: base.flags,
    }),
    options: customiseOptions,
  })
}

function readPostedForm(context: LaunchpadContext) {
  const form = readFormValues(name => context.getPostData(name))

  context.setData('customiseForm', form)

  return form
}

/** Replaces every setting on the customise form with a random value. The form is shown again to edit */
export const randomiseCustomiseForm = () => async (context: LaunchpadContext) => {
  context.setData('customiseForm', randomiseFormValues(readFormValues(name => context.getPostData(name))))
}

function parsePostedForm(context: LaunchpadContext) {
  const parsed = parseCustomiseForm(readPostedForm(context))

  if (parsed.errors.length > 0) {
    context.setData('customiseErrors', parsed.errors)
    context.setData('customiseFieldErrors', parsed.fieldErrors)

    return undefined
  }

  return parsed
}

/** Saves the customise form as a new scenario. Sets data `savedScenarioId` when it was saved */
export const saveCustomScenario = (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext) => {
  const parsed = parsePostedForm(context)

  if (!parsed) {
    return
  }

  const preferencesId = requirePreferencesId(context)
  const trainingLauncher = await readTrainingLauncher(deps, preferencesId)
  const base = findTrainerScenario(trainingLauncher, parsed.basedOn)
  const basedOnPresetId = base?.custom
    ? (trainingLauncher.savedScenarios.find(saved => saved.id === base.id)?.basedOnPresetId ?? null)
    : (base?.id ?? null)
  const description = parsed.description || `Custom scenario based on ${base?.name ?? 'a preset'}.`
  const now = Date.now()
  const scenario: SavedScenario = {
    id: crypto.randomUUID(),
    name: parsed.name,
    shortDescription: description,
    description,
    createdAt: now,
    updatedAt: now,
    basedOnPresetId,
    flags: parsed.flags,
    fixedValues: parsed.fixedValues,
  }

  await updateTrainingLauncher(deps, preferencesId, current => ({
    ...current,
    savedScenarios: [...current.savedScenarios, scenario],
  }))

  context.setData('savedScenarioId', scenario.id)
  addNotification(context, {
    type: 'success',
    title: 'New scenario added',
    message: `${scenario.name} has been added to your scenarios list.`,
    target: NOTIFICATION_TARGETS.trainerScenarios,
  })
}

/** Generates a session straight from the customise form, without saving the scenario */
export const generateCustomSession =
  (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext) => {
    const parsed = parsePostedForm(context)

    if (!parsed) {
      return
    }

    await createTrainerSession(
      deps,
      context,
      { name: parsed.name, flags: parsed.flags, fixedValues: parsed.fixedValues },
      { mergeOldPk: parsed.mergeOldPk },
    )
  }

/** Deletes the saved scenario in post `scenarioId`. Built-in presets cannot be deleted */
export const deleteSavedScenario = (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext) => {
  const preferencesId = requirePreferencesId(context)
  const scenarioId = context.getPostData('scenarioId')
  let deleted: SavedScenario | undefined

  await updateTrainingLauncher(deps, preferencesId, current => {
    deleted = current.savedScenarios.find(saved => saved.id === scenarioId)

    return { ...current, savedScenarios: current.savedScenarios.filter(saved => saved.id !== scenarioId) }
  })

  if (deleted) {
    addNotification(context, {
      type: 'success',
      title: 'Scenario deleted',
      message: `${deleted.name} has been deleted.`,
      target: NOTIFICATION_TARGETS.trainerScenarios,
    })
  }
}

function formatCreatedAt(createdAt: number): string {
  return new Date(createdAt).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Europe/London',
  })
}

export function buildTrainerSessionRow(session: Session, openSessionId: unknown, section: unknown): TrainerSessionRow {
  const open = session.id === openSessionId

  return {
    id: session.id,
    name: session.name,
    person: [session.values.givenName, session.values.familyName].filter(Boolean).join(' '),
    crn: session.values.crn ?? '',
    location: LOCATION_LABELS[session.values.location] ?? session.values.location ?? '',
    createdAt: formatCreatedAt(session.createdAt),
    createdAtIso: new Date(session.createdAt).toISOString(),
    open,
    section: open && section === 'needs' ? 'needs' : 'person',
    services: sessionServices(session.flags).map(service => ({
      value: service,
      text: SERVICE_LABELS[service],
      selected: service === session.targetApplication,
    })),
    details: buildScenarioDetails(session.values, session.flags),
  }
}

/** Sets data `trainerSessions`, newest first. Query `session` opens one row, `section` picks its tab */
export const loadTrainerSessions = (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext) => {
  const trainingLauncher = await readTrainingLauncher(deps, requirePreferencesId(context))
  const openSessionId = context.getQueryParam('session')
  const section = context.getQueryParam('section')

  context.setData(
    'trainerSessions',
    [...trainingLauncher.sessions]
      .sort((a, b) => b.createdAt - a.createdAt)
      .map(session => buildTrainerSessionRow(session, openSessionId, section)),
  )
}

/** Opens the posted `trainingSessionId` in the posted `service`. Sets data `handoverLink`, or `actionError` */
export const startTrainerSession = (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext) => {
  const trainingLauncher = await readTrainingLauncher(deps, requirePreferencesId(context))
  const session = trainingLauncher.sessions.find(stored => stored.id === context.getPostData('trainingSessionId'))
  const service = context.getPostData('service') as TargetApplication | undefined

  if (!session || !service || !sessionServices(session.flags).includes(service)) {
    context.setData('actionError', START_FAILED_MESSAGE)
    return
  }

  await generateLaunchpadHandoverLink(deps, context, session.id, service, LAUNCHPAD_PATHS.trainerSessions)

  if (context.getData('handoverApiFailure')) {
    context.setData('actionError', START_FAILED_MESSAGE)
  }
}

/** Removes the posted `trainingSessionId`, keeping the learner index in step */
export const deleteTrainerSession = (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext) => {
  const preferencesId = requirePreferencesId(context)
  const sessionId = context.getPostData('trainingSessionId')
  let removed: Session[] = []
  let remaining: Session[] = []

  await updateTrainingLauncher(deps, preferencesId, current => {
    removed = current.sessions.filter(session => session.id === sessionId)
    const updated = removeSessions(
      current,
      removed.map(session => session.id),
    )
    remaining = updated.sessions

    return updated
  })

  if (removed.length === 0) {
    return
  }

  await removeUnusedStubs(deps, removed, remaining)

  addNotification(context, {
    type: 'success',
    title: 'Session deleted',
    message: `${removed[0].name} has been deleted.`,
    target: NOTIFICATION_TARGETS.trainerSessions,
  })
}

/** Removes every session, learner sessions included, and clears the learner index */
export const resetAllSessions = (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext) => {
  const preferencesId = requirePreferencesId(context)
  let removed: Session[] = []

  await updateTrainingLauncher(deps, preferencesId, current => {
    removed = current.sessions

    return { ...current, sessions: [], learnerScenarioSessionIds: {} }
  })

  await removeUnusedStubs(deps, removed, [])

  addNotification(context, {
    type: 'success',
    title: 'Sessions reset',
    message: 'All sessions were deleted.',
    target: NOTIFICATION_TARGETS.trainerSessions,
  })
}

/**
 * Sets data `confirmTarget` for the trainer confirmation pages.
 * `session` and `scenario` read the ID from the query or post data. Only saved scenarios can be deleted.
 */
export const loadConfirmTarget =
  (deps: TrainingSessionLauncherEffectsDeps) =>
  async (context: LaunchpadContext, kind: 'session' | 'scenario' | 'all-sessions') => {
    const trainingLauncher = await readTrainingLauncher(deps, requirePreferencesId(context))

    if (kind === 'all-sessions') {
      if (trainingLauncher.sessions.length > 0) {
        context.setData('confirmTarget', { count: trainingLauncher.sessions.length })
      }
      return
    }

    if (kind === 'session') {
      const id = context.getQueryParam('session') ?? context.getPostData('trainingSessionId')
      const session = trainingLauncher.sessions.find(stored => stored.id === id)

      if (session) {
        context.setData('confirmTarget', { id: session.id, name: session.name })
      }
      return
    }

    const id = context.getQueryParam('scenario') ?? context.getPostData('scenarioId')
    const saved = trainingLauncher.savedScenarios.find(scenario => scenario.id === id)

    if (saved) {
      context.setData('confirmTarget', { id: saved.id, name: saved.name })
    }
  }
