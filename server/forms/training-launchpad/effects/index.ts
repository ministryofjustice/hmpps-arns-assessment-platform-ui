import { EffectRegistry } from '@ministryofjustice/hmpps-forge/core/authoring'
import { TrainingSessionLauncherEffectsDeps } from '../../training-session-launcher/effects/types'
import { storeCsrf } from '../../training-session-launcher/effects/storeCsrf'
import {
  deleteSavedScenario,
  loadCustomiseForm,
  loadDeleteScenarioConfirm,
  randomiseCustomiseForm,
  saveCustomScenario,
} from './customiseScenario'
import {
  createSession,
  deleteAllScenarioSessions,
  deleteSession,
  launchSession,
  loadScenarioList,
  loadScenarioPage,
  loadSessionConfirm,
  loadSessionsPage,
  resetRoleSessions,
  resetSession,
} from './sessions'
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

  // Scenarios and sessions, for learners and trainers
  loadScenarioList: trainingLaunchpadEffectRegistry.register(loadScenarioList),
  loadScenarioPage: trainingLaunchpadEffectRegistry.register(loadScenarioPage),
  loadSessionsPage: trainingLaunchpadEffectRegistry.register(loadSessionsPage),
  createSession: trainingLaunchpadEffectRegistry.register(createSession),
  launchSession: trainingLaunchpadEffectRegistry.register(launchSession),
  loadSessionConfirm: trainingLaunchpadEffectRegistry.register(loadSessionConfirm),
  resetSession: trainingLaunchpadEffectRegistry.register(resetSession),
  deleteSession: trainingLaunchpadEffectRegistry.register(deleteSession),
  deleteAllScenarioSessions: trainingLaunchpadEffectRegistry.register(deleteAllScenarioSessions),
  resetRoleSessions: trainingLaunchpadEffectRegistry.register(resetRoleSessions),

  // Trainers only
  loadCustomiseForm: trainingLaunchpadEffectRegistry.register(loadCustomiseForm),
  randomiseCustomiseForm: trainingLaunchpadEffectRegistry.register(randomiseCustomiseForm),
  saveCustomScenario: trainingLaunchpadEffectRegistry.register(saveCustomScenario),
  loadDeleteScenarioConfirm: trainingLaunchpadEffectRegistry.register(loadDeleteScenarioConfirm),
  deleteSavedScenario: trainingLaunchpadEffectRegistry.register(deleteSavedScenario),
}
