import config from '../../../config'
import { CreateHandoverLinkRequest } from '../../../interfaces/handover-api/request'
import { OasysCreateRequest } from '../../../interfaces/coordinator-api/oasysCreate'
import { TrainingScenarioFlag } from '../constants'
import { PartialScenarioValues, ScenarioFieldKey, getFieldsByGroup } from '../scenarios'
import { randomOasysAssessmentPk } from '../scenarios/helpers'
import { TrainingSessionLauncherContext, Session, TargetApplication } from '../types'
import { TrainingSessionLauncherEffectsDeps } from '../effects/types'

/**
 * Configuration for the session creation phase
 */
export interface FlagSessionConfig {
  /** Modify the coordinator API request before sending */
  modifyRequest?: (request: OasysCreateRequest) => OasysCreateRequest

  /** Run additional logic before session is created */
  beforeCreate?: (
    deps: TrainingSessionLauncherEffectsDeps,
    context: TrainingSessionLauncherContext,
    session: Session,
  ) => Promise<void>

  /** Run additional logic after session is created */
  afterCreate?: (
    deps: TrainingSessionLauncherEffectsDeps,
    context: TrainingSessionLauncherContext,
    session: Session,
  ) => Promise<void>
}

/**
 * Configuration for the handover link generation phase
 */
export interface FlagHandoverConfig {
  /** Constrain which services are available for this flag */
  availableServices?: TargetApplication[]

  /** Additional query params to append to the handover URL */
  urlParams?: Record<string, string>

  /** Modify the handover request before sending */
  modifyRequest?: (request: CreateHandoverLinkRequest) => CreateHandoverLinkRequest
}

/**
 * Flag handler configuration
 * Each flag can configure behavior for session creation and handover link generation
 */
export interface FlagHandler {
  /** Session creation phase configuration */
  session?: FlagSessionConfig

  /** Handover link generation phase configuration */
  handover?: FlagHandoverConfig
}

/**
 * Registry mapping flags to their handlers
 */
const flagHandlers: Record<TrainingScenarioFlag, FlagHandler> = {
  SAN_BETA: {
    session: {
      modifyRequest: request => ({ ...request, assessmentType: 'SAN_SP' }),
    },
    handover: {
      availableServices: Object.keys(config.handoverTargets) as TargetApplication[],
    },
  },

  NEW_PERIOD_OF_SUPERVISION: {
    session: {
      modifyRequest: request => ({
        ...request,
        newPeriodOfSupervision: 'Y' as const,
        previousOasysSpPk: request.oasysAssessmentPk,
        oasysAssessmentPk: randomOasysAssessmentPk(),
      }),
    },
    handover: {
      // New Period of Supervision resets the plan to a blank draft, the user must see the current editable state,
      // not a historic read-only snapshot. Strip the version so the handover context has
      // planVersion: null and the AAP UI skips the historic-view redirect.
      modifyRequest: request => ({ ...request, sentencePlanVersion: undefined }),
    },
  },

  MERGED: {
    session: {
      beforeCreate: async (deps, context, session) => {
        const oldPk = context.getAnswer('mergeOldPk') as string | undefined
        const newPk = session.values.oasysAssessmentPk
        const userId = session.values.practitionerIdentifier
        const userName = session.values.practitionerDisplayName

        if (!oldPk) {
          throw new Error('Cannot merge: "Previous OASys Assessment PK" is required when using the Merged flag')
        }

        await deps.coordinatorApiClient.mergeOasysAssociation({
          merge: [{ oldOasysAssessmentPK: oldPk, newOasysAssessmentPK: newPk }],
          userDetails: { id: userId, name: userName },
        })
      },
    },
    handover: {
      // After merge the plan version may have changed, strip it so the UI fetches the current state
      modifyRequest: request => ({ ...request, sentencePlanVersion: undefined }),
    },
  },
  TIERING_ASSESSMENT: {
    handover: {
      availableServices: Object.keys(config.handoverTargets) as TargetApplication[],
    },
  },
}

/**
 * Resolved handover configuration after merging all flag configs
 */
export interface ResolvedHandoverConfig {
  availableServices: TargetApplication[]
  urlParams: Record<string, string>
  modifyRequest: (request: CreateHandoverLinkRequest) => CreateHandoverLinkRequest
}

/**
 * Get the default list of available services.
 * Defaults to Sentence Plan only; other services are revealed by flags.
 */
function getDefaultAvailableServices(): TargetApplication[] {
  return ['sentence-plan']
}

/**
 * Whether a target service may be offered at all in this environment, whatever the session flags say
 */
export function isTargetEnabled(target: TargetApplication): boolean {
  if (target === 'strengths-and-needs') {
    return config.forms.trainingSessionLauncher.sanTargetEnabled
  }

  if (target === 'sentence-plan') {
    return config.forms.trainingSessionLauncher.sentencePlanTargetEnabled
  }

  return true
}

/**
 * Drop SAN or Sentence Plan from scenario text when this environment does not offer that target
 */
export function textForEnabledTargets(text: string): string {
  if (!isTargetEnabled('strengths-and-needs')) {
    return text.replace(/ or SAN$/, '').replace('Strengths and Needs (SAN) and Sentence Plan', 'Sentence Plan')
  }

  if (!isTargetEnabled('sentence-plan')) {
    return text
      .replace(/Sentence Plan or SAN$/, 'SAN')
      .replace('Strengths and Needs (SAN) and Sentence Plan', 'Strengths and Needs (SAN)')
  }

  return text
}

/**
 * Resolve handover configuration by merging all flag configs
 * Later flags override earlier flags for simple properties
 * urlParams are merged, modifyRequest functions are chained
 */
export function resolveHandoverConfig(flags: TrainingScenarioFlag[]): ResolvedHandoverConfig {
  const defaults: ResolvedHandoverConfig = {
    availableServices: getDefaultAvailableServices(),
    urlParams: {},
    modifyRequest: req => req,
  }

  return flags.reduce((acc, flag) => {
    const handover = flagHandlers[flag]?.handover

    if (!handover) {
      return acc
    }

    const flagToTarget = mapFlagToTargetApplication(flag)

    const isAvailableService = handover.availableServices?.includes(flagToTarget)

    const filteredServices =
      isAvailableService && !acc.availableServices.includes(flagToTarget)
        ? [...acc.availableServices, flagToTarget]
        : acc.availableServices

    return {
      availableServices: filteredServices.filter(isTargetEnabled),
      urlParams: { ...acc.urlParams, ...handover.urlParams },
      modifyRequest: handover.modifyRequest
        ? req => handover.modifyRequest!(acc.modifyRequest(req))
        : acc.modifyRequest,
    }
  }, defaults)
}

/**
 * Get all fields that should be excluded based on flags and the scenario's fixed values.
 * Excluded fields remain undefined (not fixed, not randomized).
 *
 * Criminogenic needs fields are excluded only when the SAN_BETA flag is off and the
 * scenario has turned the mocked criminogenic needs off. Built-in presets never fix that
 * setting, so they always get needs.
 */
export function getExcludedFields(
  flags: TrainingScenarioFlag[],
  fixedValues: PartialScenarioValues = {},
): Set<ScenarioFieldKey> {
  // A scenario that never set the mocks setting counts as on
  const mocksTurnedOff = fixedValues.useMockedCriminogenicNeeds === 'NO'

  if (flags.includes('SAN_BETA') || !mocksTurnedOff) {
    return new Set<ScenarioFieldKey>()
  }

  return new Set<ScenarioFieldKey>(getFieldsByGroup('criminogenicNeeds'))
}

/**
 * Apply all flag handlers to modify a create session request
 * Handlers are applied in the order flags appear in the array
 */
export function applyCreateSessionModifiers(
  flags: TrainingScenarioFlag[],
  request: OasysCreateRequest,
): OasysCreateRequest {
  return flags.reduce((req, flag) => {
    const handler = flagHandlers[flag]

    return handler?.session?.modifyRequest?.(req) ?? req
  }, request)
}

/**
 * Run all beforeCreate hooks for the given flags
 */
export async function runBeforeCreateSessionHooks(
  flags: TrainingScenarioFlag[],
  deps: TrainingSessionLauncherEffectsDeps,
  context: TrainingSessionLauncherContext,
  session: Session,
): Promise<void> {
  for (const flag of flags) {
    const handler = flagHandlers[flag]

    if (handler?.session?.beforeCreate) {
      // eslint-disable-next-line no-await-in-loop -- Hooks must run sequentially
      await handler.session.beforeCreate(deps, context, session)
    }
  }
}

/**
 * Run all afterCreate hooks for the given flags
 */
export async function runAfterCreateSessionHooks(
  flags: TrainingScenarioFlag[],
  deps: TrainingSessionLauncherEffectsDeps,
  context: TrainingSessionLauncherContext,
  session: Session,
): Promise<void> {
  for (const flag of flags) {
    const handler = flagHandlers[flag]

    if (handler?.session?.afterCreate) {
      // eslint-disable-next-line no-await-in-loop -- Hooks must run sequentially
      await handler.session.afterCreate(deps, context, session)
    }
  }
}

export function mapFlagToTargetApplication(flag: TrainingScenarioFlag): TargetApplication {
  switch (flag) {
    case 'SAN_BETA':
      return 'strengths-and-needs'

    case 'TIERING_ASSESSMENT':
      return 'tiering-assessment'

    default:
      return 'sentence-plan'
  }
}
