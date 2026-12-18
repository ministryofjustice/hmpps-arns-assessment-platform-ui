import { EffectRegistry } from '@ministryofjustice/hmpps-forge/core/authoring'
import { TrainingSessionLauncherEffectsDeps } from '../../training-session-launcher/effects/types'
import { storeCsrf } from '../../training-session-launcher/effects/storeCsrf'
import {
  loadLearnerResetTarget,
  loadLearnerScenarios,
  resetLearnerScenario,
  startOrContinueLearnerSession,
} from './learnerSessions'
import {
  deleteSavedScenario,
  deleteTrainerSession,
  generateCustomSession,
  generateTrainerSession,
  loadConfirmTarget,
  loadCustomiseForm,
  loadTrainerScenarios,
  loadTrainerSessions,
  randomiseCustomiseForm,
  resetAllSessions,
  saveCustomScenario,
  startTrainerSession,
} from './trainer'
import { LaunchpadContext, LaunchpadNotification } from './shared'

export const trainingLaunchpadEffectRegistry = new EffectRegistry<TrainingSessionLauncherEffectsDeps>()

/** Sets data `preferencesId` so the support footer can show it */
const loadLaunchpadContext = () => async (context: LaunchpadContext) => {
  context.setData('preferencesId', context.getState('preferencesId'))
}

/** Moves the notifications for one launchpad page out of the session and into data `notifications` */
const loadLaunchpadNotifications = () => async (context: LaunchpadContext, target: string) => {
  const session = context.getSession()
  const all = (session.notifications ?? []) as LaunchpadNotification[]

  session.notifications = all.filter(notification => notification.target !== target)
  context.setData(
    'notifications',
    all.filter(notification => notification.target === target),
  )
}

export const TrainingLaunchpadEffects = {
  storeCsrf: trainingLaunchpadEffectRegistry.register(storeCsrf),
  loadLaunchpadContext: trainingLaunchpadEffectRegistry.register(loadLaunchpadContext),
  loadLaunchpadNotifications: trainingLaunchpadEffectRegistry.register(loadLaunchpadNotifications),

  // Learners
  loadLearnerScenarios: trainingLaunchpadEffectRegistry.register(loadLearnerScenarios),
  startOrContinueLearnerSession: trainingLaunchpadEffectRegistry.register(startOrContinueLearnerSession),
  loadLearnerResetTarget: trainingLaunchpadEffectRegistry.register(loadLearnerResetTarget),
  resetLearnerScenario: trainingLaunchpadEffectRegistry.register(resetLearnerScenario),

  // Trainers
  loadTrainerScenarios: trainingLaunchpadEffectRegistry.register(loadTrainerScenarios),
  generateTrainerSession: trainingLaunchpadEffectRegistry.register(generateTrainerSession),
  loadCustomiseForm: trainingLaunchpadEffectRegistry.register(loadCustomiseForm),
  randomiseCustomiseForm: trainingLaunchpadEffectRegistry.register(randomiseCustomiseForm),
  saveCustomScenario: trainingLaunchpadEffectRegistry.register(saveCustomScenario),
  generateCustomSession: trainingLaunchpadEffectRegistry.register(generateCustomSession),
  deleteSavedScenario: trainingLaunchpadEffectRegistry.register(deleteSavedScenario),
  loadTrainerSessions: trainingLaunchpadEffectRegistry.register(loadTrainerSessions),
  startTrainerSession: trainingLaunchpadEffectRegistry.register(startTrainerSession),
  deleteTrainerSession: trainingLaunchpadEffectRegistry.register(deleteTrainerSession),
  resetAllSessions: trainingLaunchpadEffectRegistry.register(resetAllSessions),
  loadConfirmTarget: trainingLaunchpadEffectRegistry.register(loadConfirmTarget),
}
