import { createForgePackage } from '@ministryofjustice/hmpps-forge/core/authoring'
import { trainingLaunchpadJourney } from './form'
import { trainingLaunchpadEffectRegistry } from './effects'
import { TrainingSessionLauncherEffectsDeps } from '../training-session-launcher/effects/types'
import config from '../../config'

/**
 * Training launchpad form package, mounted at /training-launchpad.
 * Turned on with FORM_TRAINING_LAUNCHPAD_ENABLED.
 */
export default createForgePackage<TrainingSessionLauncherEffectsDeps>({
  enabled: config.forms.trainingLaunchpad.enabled ?? false,
  journey: trainingLaunchpadJourney,
  functions: [trainingLaunchpadEffectRegistry],
})
