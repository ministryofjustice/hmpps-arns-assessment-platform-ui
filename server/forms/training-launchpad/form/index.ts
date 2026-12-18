import { access, journey } from '@ministryofjustice/hmpps-forge/core/authoring'
import { TrainingLaunchpadEffects } from '../effects'
import { LAUNCHPAD_PATH, LAUNCHPAD_PATHS } from '../effects/shared'
import { homeStep } from './steps/home/step'
import { learnerResetStep, learnerScenariosStep } from './steps/learner/step'
import { trainerSteps } from './steps/trainer/step'

/** Learners: start or continue the SAN v2 scenarios, nothing to configure */
const learnerJourney = journey({
  code: 'training-launchpad-learner',
  title: 'Learners',
  path: '/learner',
  view: {
    locals: { launchpadRole: 'learner', launchpadCaption: 'Learners' },
  },
  steps: [learnerScenariosStep, learnerResetStep],
})

/** Trainers: every scenario, customising, saved scenarios and their sessions */
const trainerJourney = journey({
  code: 'training-launchpad-trainer',
  title: 'Trainers',
  path: '/trainer',
  view: {
    locals: { launchpadRole: 'trainer', launchpadCaption: 'Trainers' },
  },
  steps: trainerSteps,
})

/**
 * Training launchpad
 *
 * A simpler way into training sessions, built from the research prototype. It sits beside the Training session
 * launcher and shares its stored sessions, but has its own routes, templates and selectors.
 */
export const trainingLaunchpadJourney = journey({
  code: 'training-launchpad',
  title: 'Training environment',
  path: LAUNCHPAD_PATH,

  view: {
    template: 'training-launchpad/views/template',
    locals: {
      // Keeps the header service name inside the launchpad
      hmppsHeaderServiceNameLink: LAUNCHPAD_PATHS.home,
      footerBaseUrl: '/platform',
    },
  },

  onAccess: [
    access({
      effects: [TrainingLaunchpadEffects.storeCsrf(), TrainingLaunchpadEffects.loadLaunchpadContext()],
    }),
  ],

  steps: [homeStep],
  children: [learnerJourney, trainerJourney],
})
