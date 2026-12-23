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
import { ConfirmKind } from '../../../effects/sessions'
import { LaunchpadRole, NOTIFICATION_TARGETS, rolePaths } from '../../../effects/shared'

const confirmTemplate = 'training-launchpad/views/confirm'

/** Opens a session in a service through the Handover service. Without a handover link the page shows the error */
const launchSubmission = (role: LaunchpadRole) =>
  submit({
    when: Post('action').match(Condition.Equals('launch')),
    onAlways: {
      effects: [TrainingLaunchpadEffects.launchSession(role)],
      next: [redirect({ when: Data('handoverLink').match(Condition.IsRequired()), goto: Data('handoverLink') })],
    },
  })

/** A confirmation page for a session action. Goes back to `confirmFallback` when there is nothing to confirm */
const sessionConfirmStep = (
  role: LaunchpadRole,
  kind: ConfirmKind,
  title: string,
  confirmEffect: ReturnType<
    | typeof TrainingLaunchpadEffects.resetSession
    | typeof TrainingLaunchpadEffects.deleteSession
    | typeof TrainingLaunchpadEffects.deleteAllScenarioSessions
    | typeof TrainingLaunchpadEffects.resetRoleSessions
  >,
) =>
  step({
    path: `/${kind}`,
    title,
    reachability: { entryWhen: true },
    blocks: [],
    view: {
      template: confirmTemplate,
      locals: { launchpadPage: kind },
    },

    onAccess: [
      access({
        effects: [TrainingLaunchpadEffects.loadSessionConfirm(role, kind)],
      }),
      access({
        when: Data('confirm').not.match(Condition.IsRequired()),
        next: [redirect({ goto: Data('confirmFallback') })],
      }),
    ],

    onSubmission: [
      submit({
        when: Post('action').match(Condition.Equals('confirm')),
        onAlways: {
          effects: [confirmEffect],
          // When resetting fails the page renders again with the error
          next: [redirect({ when: Data('returnUrl').match(Condition.IsRequired()), goto: Data('returnUrl') })],
        },
      }),
    ],
  })

/** The pages learners and trainers share: All scenarios, a scenario, All sessions and the session confirmations */
export function roleSteps(role: LaunchpadRole) {
  const paths = rolePaths(role)

  const scenariosStep = step({
    path: '/select-a-scenario',
    title: 'All scenarios',
    reachability: { entryWhen: true },
    blocks: [],
    view: {
      template: 'training-launchpad/views/scenarios',
      locals: { launchpadPage: 'scenarios' },
    },

    onAccess: [
      access({
        effects: [
          TrainingLaunchpadEffects.loadLaunchpadNotifications(NOTIFICATION_TARGETS[role]),
          TrainingLaunchpadEffects.loadScenarioList(role),
        ],
      }),
    ],
  })

  const scenarioStep = step({
    path: '/scenario',
    title: 'Scenario',
    reachability: { entryWhen: true },
    blocks: [],
    view: {
      template: 'training-launchpad/views/scenario',
      locals: { launchpadPage: 'scenario' },
    },

    onAccess: [
      access({
        effects: [
          TrainingLaunchpadEffects.loadLaunchpadNotifications(NOTIFICATION_TARGETS[role]),
          TrainingLaunchpadEffects.loadScenarioPage(role),
        ],
      }),
      access({
        when: Data('scenarioPage').not.match(Condition.IsRequired()),
        next: [redirect({ goto: paths.scenarios })],
      }),
    ],

    onSubmission: [
      submit({
        when: Post('action').match(Condition.Equals('create')),
        onAlways: {
          effects: [TrainingLaunchpadEffects.createSession(role)],
          // When creating fails the page renders again with the error
          next: [
            redirect({
              when: Data('createdSessionId').match(Condition.IsRequired()),
              goto: Format(
                `${paths.scenario}?scenario=%1&created=%2`,
                Data('createdScenarioId'),
                Data('createdSessionId'),
              ),
            }),
          ],
        },
      }),
      launchSubmission(role),
    ],
  })

  const sessionsStep = step({
    path: '/your-sessions',
    title: 'All sessions',
    reachability: { entryWhen: true },
    blocks: [],
    view: {
      template: 'training-launchpad/views/sessions',
      locals: { launchpadPage: 'sessions' },
    },

    onAccess: [
      access({
        effects: [
          TrainingLaunchpadEffects.loadLaunchpadNotifications(NOTIFICATION_TARGETS[role]),
          TrainingLaunchpadEffects.loadSessionsPage(role),
        ],
      }),
    ],

    onSubmission: [launchSubmission(role)],
  })

  return [
    scenariosStep,
    scenarioStep,
    sessionsStep,
    sessionConfirmStep(role, 'reset-session', 'Reset session', TrainingLaunchpadEffects.resetSession(role)),
    sessionConfirmStep(role, 'delete-session', 'Delete session', TrainingLaunchpadEffects.deleteSession(role)),
    sessionConfirmStep(
      role,
      'delete-all-sessions',
      'Delete all sessions',
      TrainingLaunchpadEffects.deleteAllScenarioSessions(role),
    ),
    sessionConfirmStep(role, 'reset-sessions', 'Reset all sessions', TrainingLaunchpadEffects.resetRoleSessions(role)),
  ]
}

/** Edits a copy of a scenario to save it as a new scenario */
const customiseStep = step({
  path: '/customise-scenario',
  title: 'Customise scenario',
  reachability: { entryWhen: true },
  blocks: [],
  view: {
    template: 'training-launchpad/views/customise',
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
            goto: Format(`${rolePaths('trainer').scenarios}?scenario=%1`, Data('savedScenarioId')),
          }),
        ],
      },
    }),
  ],
})

/** Confirms deleting one saved scenario. Built-in presets cannot be deleted */
const deleteScenarioStep = step({
  path: '/delete-scenario',
  title: 'Delete scenario',
  reachability: { entryWhen: true },
  blocks: [],
  view: {
    template: confirmTemplate,
    locals: { launchpadPage: 'delete-scenario' },
  },

  onAccess: [
    access({
      effects: [TrainingLaunchpadEffects.loadDeleteScenarioConfirm()],
    }),
    access({
      when: Data('confirm').not.match(Condition.IsRequired()),
      next: [redirect({ goto: rolePaths('trainer').scenarios })],
    }),
  ],

  onSubmission: [
    submit({
      when: Post('action').match(Condition.Equals('confirm')),
      onAlways: {
        effects: [TrainingLaunchpadEffects.deleteSavedScenario()],
        next: [redirect({ goto: rolePaths('trainer').scenarios })],
      },
    }),
  ],
})

export const learnerSteps = roleSteps('learner')

export const trainerSteps = [...roleSteps('trainer'), customiseStep, deleteScenarioStep]
