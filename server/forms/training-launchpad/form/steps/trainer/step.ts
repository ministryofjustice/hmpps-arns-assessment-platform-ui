import {
  access,
  Condition,
  Data,
  Format,
  Post,
  redirect,
  step,
  submit,
} from '@ministryofjustice/hmpps-forge/core/authoring'
import { TrainingLaunchpadEffects } from '../../../effects'
import { LAUNCHPAD_PATHS, NOTIFICATION_TARGETS } from '../../../effects/shared'

const confirmTemplate = 'training-launchpad/views/trainer-confirm'

/** Lists every preset and saved scenario, with the selected scenario's details and actions */
export const trainerScenariosStep = step({
  path: '/select-a-scenario',
  title: 'Select or customise a scenario',
  reachability: { entryWhen: true },
  blocks: [],
  view: {
    template: 'training-launchpad/views/trainer-scenarios',
    locals: { launchpadPage: 'scenarios' },
  },

  onAccess: [
    access({
      effects: [
        TrainingLaunchpadEffects.loadLaunchpadNotifications(NOTIFICATION_TARGETS.trainerScenarios),
        TrainingLaunchpadEffects.loadTrainerScenarios(),
      ],
    }),
  ],

  onSubmission: [
    submit({
      when: Post('action').match(Condition.Equals('generate')),
      onAlways: {
        effects: [TrainingLaunchpadEffects.generateTrainerSession()],
        next: [
          redirect({
            when: Data('generatedSessionId').match(Condition.IsRequired()),
            goto: Format(`${LAUNCHPAD_PATHS.trainerSessions}?session=%1`, Data('generatedSessionId')),
          }),
        ],
      },
    }),
  ],
})

/** Edits a copy of a scenario, to save it as a new scenario or generate a session from it */
export const trainerCustomiseStep = step({
  path: '/customise-scenario',
  title: 'Customise scenario',
  reachability: { entryWhen: true },
  blocks: [],
  view: {
    template: 'training-launchpad/views/trainer-customise',
    locals: { launchpadPage: 'customise' },
  },

  onAccess: [
    access({
      effects: [TrainingLaunchpadEffects.loadCustomiseForm()],
    }),
  ],

  onSubmission: [
    submit({
      when: Post('action').match(Condition.Equals('randomise')),
      onAlways: {
        effects: [TrainingLaunchpadEffects.randomiseCustomiseForm()],
      },
    }),
    submit({
      when: Post('action').match(Condition.Equals('save')),
      onAlways: {
        effects: [TrainingLaunchpadEffects.saveCustomScenario()],
        next: [
          redirect({
            when: Data('savedScenarioId').match(Condition.IsRequired()),
            goto: Format(`${LAUNCHPAD_PATHS.trainerScenarios}?scenario=%1`, Data('savedScenarioId')),
          }),
        ],
      },
    }),
    submit({
      when: Post('action').match(Condition.Equals('generate')),
      onAlways: {
        effects: [TrainingLaunchpadEffects.generateCustomSession()],
        next: [
          redirect({
            when: Data('generatedSessionId').match(Condition.IsRequired()),
            goto: Format(`${LAUNCHPAD_PATHS.trainerSessions}?session=%1`, Data('generatedSessionId')),
          }),
        ],
      },
    }),
  ],
})

/** Lists the trainer's sessions and opens one in the chosen service */
export const trainerSessionsStep = step({
  path: '/your-sessions',
  title: 'Your sessions',
  reachability: { entryWhen: true },
  blocks: [],
  view: {
    template: 'training-launchpad/views/trainer-sessions',
    locals: { launchpadPage: 'sessions' },
  },

  onAccess: [
    access({
      effects: [
        TrainingLaunchpadEffects.loadLaunchpadNotifications(NOTIFICATION_TARGETS.trainerSessions),
        TrainingLaunchpadEffects.loadTrainerSessions(),
      ],
    }),
  ],

  onSubmission: [
    submit({
      when: Post('action').match(Condition.Equals('start')),
      onAlways: {
        effects: [TrainingLaunchpadEffects.startTrainerSession()],
        // Without a handover link the page renders again with the error
        next: [redirect({ when: Data('handoverLink').match(Condition.IsRequired()), goto: Data('handoverLink') })],
      },
    }),
  ],
})

/** Confirms removing every session */
export const trainerResetSessionsStep = step({
  path: '/reset-sessions',
  title: 'Reset all sessions',
  reachability: { entryWhen: true },
  blocks: [],
  view: {
    template: confirmTemplate,
    locals: { launchpadPage: 'reset-sessions', confirmKind: 'all-sessions' },
  },

  onAccess: [
    access({
      effects: [TrainingLaunchpadEffects.loadConfirmTarget('all-sessions')],
    }),
    access({
      when: Data('confirmTarget').not.match(Condition.IsRequired()),
      next: [redirect({ goto: LAUNCHPAD_PATHS.trainerSessions })],
    }),
  ],

  onSubmission: [
    submit({
      when: Post('action').match(Condition.Equals('confirm')),
      onAlways: {
        effects: [TrainingLaunchpadEffects.resetAllSessions()],
        next: [redirect({ goto: LAUNCHPAD_PATHS.trainerSessions })],
      },
    }),
  ],
})

/** Confirms removing one session */
export const trainerDeleteSessionStep = step({
  path: '/delete-session',
  title: 'Delete session',
  reachability: { entryWhen: true },
  blocks: [],
  view: {
    template: confirmTemplate,
    locals: { launchpadPage: 'delete-session', confirmKind: 'session' },
  },

  onAccess: [
    access({
      effects: [TrainingLaunchpadEffects.loadConfirmTarget('session')],
    }),
    access({
      when: Data('confirmTarget').not.match(Condition.IsRequired()),
      next: [redirect({ goto: LAUNCHPAD_PATHS.trainerSessions })],
    }),
  ],

  onSubmission: [
    submit({
      when: Post('action').match(Condition.Equals('confirm')),
      onAlways: {
        effects: [TrainingLaunchpadEffects.deleteTrainerSession()],
        next: [redirect({ goto: LAUNCHPAD_PATHS.trainerSessions })],
      },
    }),
  ],
})

/** Confirms deleting one saved scenario. Built-in presets cannot be deleted */
export const trainerDeleteScenarioStep = step({
  path: '/delete-scenario',
  title: 'Delete scenario',
  reachability: { entryWhen: true },
  blocks: [],
  view: {
    template: confirmTemplate,
    locals: { launchpadPage: 'delete-scenario', confirmKind: 'scenario' },
  },

  onAccess: [
    access({
      effects: [TrainingLaunchpadEffects.loadConfirmTarget('scenario')],
    }),
    access({
      when: Data('confirmTarget').not.match(Condition.IsRequired()),
      next: [redirect({ goto: LAUNCHPAD_PATHS.trainerScenarios })],
    }),
  ],

  onSubmission: [
    submit({
      when: Post('action').match(Condition.Equals('confirm')),
      onAlways: {
        effects: [TrainingLaunchpadEffects.deleteSavedScenario()],
        next: [redirect({ goto: LAUNCHPAD_PATHS.trainerScenarios })],
      },
    }),
  ],
})

export const trainerSteps = [
  trainerScenariosStep,
  trainerCustomiseStep,
  trainerSessionsStep,
  trainerResetSessionsStep,
  trainerDeleteSessionStep,
  trainerDeleteScenarioStep,
]
