import crypto from 'node:crypto'
import { telemetry } from '@ministryofjustice/hmpps-azure-telemetry'
import { TrainingScenarioFlag } from '../../constants'
import { scenarioFieldKeys, scenarioFieldSchema, ScenarioValues } from '../../scenarios'
import { TrainingSessionLauncherContext, TrainingLauncherPreferences, Session } from '../../types'
import { TrainingSessionLauncherEffectsDeps, TrainingLauncherNotification } from '../types'
import { createInCoordinatorAndUpdatePreferences } from './coordinatorHelpers'
import { reserveUniqueIdentifiers } from './reserveUniqueIdentifiers'
import { readMockedNeedsAnswer } from '../customise/readMockedNeedsAnswer'

/**
 * Default empty preferences
 */
const DEFAULT_PREFERENCES: TrainingLauncherPreferences = {
  savedScenarios: [],
  sessions: [],
}

/**
 * Collect all field values from form submission.
 *
 * For fields marked as randomized, generates a fresh random value using the
 * schema's randomizer. For other fields, uses the submitted form value.
 * Also reports whether the CRN and PK ended up randomised, so only those get reserved.
 */
function collectSessionData(context: TrainingSessionLauncherContext): {
  scenarioName: string
  values: ScenarioValues
  flags: TrainingScenarioFlag[]
  randomisedCrn: boolean
  randomisedOasysAssessmentPk: boolean
} {
  // The Customise step requires a scenario name before this effect runs
  const scenarioName = context.getAnswer('scenarioName')
  const selectedFlags: TrainingScenarioFlag[] = context.getAnswer('flags') ?? []
  const flags =
    selectedFlags.includes('SAN_PATHWAY') && !selectedFlags.includes('SAN_BETA')
      ? [...selectedFlags, 'SAN_BETA' as const]
      : selectedFlags

  const values: Partial<ScenarioValues> = {}
  const isRandomised = (fieldKey: string) => context.getPostData(`${fieldKey}_randomize`) === 'true'

  for (const fieldKey of scenarioFieldKeys) {
    if (isRandomised(fieldKey)) {
      ;(values as Record<string, unknown>)[fieldKey] = scenarioFieldSchema[fieldKey].randomize()
    } else {
      const value = context.getAnswer(fieldKey)

      if (value !== undefined) {
        ;(values as Record<string, unknown>)[fieldKey] = value
      }
    }
  }

  const stubbedCrn = context.getAnswer('stubbedCrn')
  const usesStubbedCrn = typeof stubbedCrn === 'string' && stubbedCrn !== ''

  if (usesStubbedCrn) {
    values.crn = stubbedCrn
  }

  values.useMockedCriminogenicNeeds = readMockedNeedsAnswer(context)

  return {
    scenarioName,
    values: values as ScenarioValues,
    flags,
    // A chosen stubbed CRN replaces any typed or randomised CRN, and is shared so never reserved
    randomisedCrn: isRandomised('crn') && !usesStubbedCrn,
    randomisedOasysAssessmentPk: isRandomised('oasysAssessmentPk'),
  }
}

/**
 * Create a training session from the customised scenario.
 *
 * This effect:
 * 1. Collects field values - using form values for fixed fields, generating
 *    fresh random values for fields marked as randomized
 * 2. Reserves the randomised CRN and OASys Assessment PK, regenerating either on a collision.
 *    Typed values and stubbed CRNs are used as given
 * 3. Saves the Session to preferences
 * 4. Calls coordinator API to create the OASys association
 * 5. Updates the session with response IDs
 */
export const createSessionFromCustomize =
  (deps: TrainingSessionLauncherEffectsDeps) => async (context: TrainingSessionLauncherContext) => {
    const preferencesId = context.getState('preferencesId')

    if (!preferencesId) {
      throw new Error('Cannot create session: preferencesId is missing from state')
    }

    const { scenarioName, values, flags, randomisedCrn, randomisedOasysAssessmentPk } = collectSessionData(context)

    const reserved = await reserveUniqueIdentifiers(deps.preferencesStore, {
      crn: values.crn,
      oasysAssessmentPk: values.oasysAssessmentPk,
      randomisedCrn,
      randomisedOasysAssessmentPk,
    })

    const session: Session = {
      id: crypto.randomUUID(),
      name: scenarioName,
      createdAt: Date.now(),
      targetApplication: 'sentence-plan',
      flags,
      values: {
        ...values,
        crn: reserved.crn ?? values.crn,
        oasysAssessmentPk: reserved.oasysAssessmentPk ?? values.oasysAssessmentPk,
      },
    }

    // Save session to preferences
    await deps.preferencesStore.update<{ trainingLauncher?: TrainingLauncherPreferences }>(preferencesId, current => {
      const trainingLauncher = current?.trainingLauncher ?? DEFAULT_PREFERENCES

      return {
        ...current,
        trainingLauncher: {
          ...trainingLauncher,
          sessions: [...trainingLauncher.sessions, session],
        },
      }
    })

    // Create in coordinator API and update preferences with response
    await createInCoordinatorAndUpdatePreferences(deps, context, session, preferencesId)

    // Update the san form version if the flag is set and version is selected
    await updateSanFormVersion(deps, session)

    // Store the session ID for use by subsequent effects or redirects
    context.setData('generatedSessionId', session.id)

    telemetry.trackEvent('TrainingSessionCreated', {
      sessionId: session.id,
      sessionName: scenarioName,
      source: 'customize',
    })

    // Add success notification
    const userSession = context.getSession()
    userSession.notifications = userSession.notifications || []

    const notification: TrainingLauncherNotification = {
      type: 'success',
      title: 'Session created',
      message: `${scenarioName} session started. Select Generate link to open it.`,
      target: 'sessions',
    }
    userSession.notifications.push(notification)
  }

async function updateSanFormVersion(deps: TrainingSessionLauncherEffectsDeps, session: Session) {
  if (session.flags.includes('SAN_FORM_VERSION') && session.values.sanFormVersion) {
    await deps.assessmentPlatformApiClient.executeCommand({
      type: 'UpdateFormVersionCommand',
      assessmentUuid: session.sanAssessmentId,
      user: {
        id: session.values.practitionerIdentifier,
        name: session.values.practitionerDisplayName,
        authSource: 'OASYS',
      },
      version: session.values.sanFormVersion,
    })
  }
}
