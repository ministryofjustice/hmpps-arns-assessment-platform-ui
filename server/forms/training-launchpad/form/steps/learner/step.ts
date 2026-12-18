import { access, Condition, Data, Post, redirect, step, submit } from '@ministryofjustice/hmpps-forge/core/authoring'
import { TrainingLaunchpadEffects } from '../../../effects'
import { LAUNCHPAD_PATHS, NOTIFICATION_TARGETS } from '../../../effects/shared'

/** Lists the SAN v2 scenarios and starts or continues one straight into Strengths and Needs or Sentence Plan */
export const learnerScenariosStep = step({
  path: '/select-a-scenario',
  title: 'Start or continue a scenario',
  reachability: { entryWhen: true },
  blocks: [],
  view: {
    template: 'training-launchpad/views/learner-scenarios',
    locals: { launchpadPage: 'scenarios' },
  },

  onAccess: [
    access({
      effects: [
        TrainingLaunchpadEffects.loadLaunchpadNotifications(NOTIFICATION_TARGETS.learnerScenarios),
        TrainingLaunchpadEffects.loadLearnerScenarios(),
      ],
    }),
  ],

  onSubmission: [
    submit({
      when: Post('action').match(Condition.Equals('launch')),
      onAlways: {
        effects: [TrainingLaunchpadEffects.startOrContinueLearnerSession()],
        // Without a handover link the page renders again with the error
        next: [redirect({ when: Data('handoverLink').match(Condition.IsRequired()), goto: Data('handoverLink') })],
      },
    }),
  ],
})

/** Asks the learner to confirm before removing a scenario's progress */
export const learnerResetStep = step({
  path: '/reset-scenario',
  title: 'Reset scenario',
  reachability: { entryWhen: true },
  blocks: [],
  view: {
    template: 'training-launchpad/views/learner-reset',
    locals: { launchpadPage: 'reset-scenario' },
  },

  onAccess: [
    access({
      effects: [TrainingLaunchpadEffects.loadLearnerResetTarget()],
    }),
    // Nothing to reset, so go back to the list
    access({
      when: Data('resetScenario').not.match(Condition.IsRequired()),
      next: [redirect({ goto: LAUNCHPAD_PATHS.learnerScenarios })],
    }),
  ],

  onSubmission: [
    submit({
      when: Post('action').match(Condition.Equals('reset')),
      onAlways: {
        effects: [TrainingLaunchpadEffects.resetLearnerScenario()],
        next: [redirect({ goto: LAUNCHPAD_PATHS.learnerScenarios })],
      },
    }),
  ],
})
