import {
  access,
  Data,
  Format,
  redirect,
  Post,
  step,
  submit,
  when,
  Condition,
  or,
  validation,
} from '@ministryofjustice/hmpps-forge/core/authoring'
import {
  pageHeading,
  reviewStepsHeading,
  reviewStepsTable,
  noStepsMessage,
  progressNotesSection,
  viewAllNotesSection,
  actionButtons,
  goalContextInsetText,
  stepActionButtonsGroup,
} from './fields'
import { SentencePlanAuditEvent, SentencePlanEffects } from '../../../../../effects'
import {
  hasOneOtherActiveFutureOrAchievedGoal,
  isPlanAgreementUpdatesEnabled,
  redirectIfGoalNotFound,
  redirectIfNotPostAgreement,
  redirectUnlessGoalIsActiveOrFuture,
} from '../../../guards'

/**
 * Update goal and steps
 * This is used AFTER a plan is agreed to update a goal and its steps
 */
export const updateGoalAndStepsStep = step({
  path: '/update-goal-steps',
  title: 'Update goal and steps',
  reachability: { entryWhen: true },
  view: {
    locals: {
      backlink: when(Data('activeGoal.status').match(Condition.Equals('ACTIVE')))
        .then('../../plan/overview?goalStatusTab=current')
        .else('../../plan/overview?goalStatusTab=future'),
    },
  },
  blocks: [
    pageHeading,
    goalContextInsetText,
    reviewStepsHeading,
    reviewStepsTable,
    stepActionButtonsGroup,
    noStepsMessage,
    progressNotesSection,
    viewAllNotesSection,
    actionButtons,
  ],

  onAccess: [
    access({
      effects: [
        SentencePlanEffects.loadActiveGoalForEdit(),
        SentencePlanEffects.sendAuditEvent(SentencePlanAuditEvent.VIEW_UPDATE_GOAL_AND_STEPS),
      ],
    }),
    // Redirect if plan has not been agreed (DRAFT plans cannot access this page)
    redirectIfNotPostAgreement('../../plan/overview'),
    redirectIfGoalNotFound('../../plan/overview'),
    redirectUnlessGoalIsActiveOrFuture('../../plan/overview'),
  ],

  validWhen: [
    validation({
      condition: hasOneOtherActiveFutureOrAchievedGoal,
      message:
        'You cannot remove this goal because the plan must have at least one goal. {linkToInsert} before removing this one.',
      groups: ['removeGoal'],
      details: { linkToInsert: { text: 'Add another goal', href: '../new/select-area-of-need' } },
    }),
  ],

  onSubmission: [
    submit({
      when: Post('action').match(Condition.Equals('reorderSteps')),
      validate: false,
      onAlways: {
        effects: [
          SentencePlanEffects.updateGoalProgress(),
          SentencePlanEffects.sendAuditEvent(SentencePlanAuditEvent.EDIT_STEP_PROGRESS, {
            goalStatus: Data('activeGoal.status'),
            action: 'reorderSteps',
          }),
        ],
        next: [redirect({ goto: 'reorder-steps' })],
      },
    }),
    submit({
      when: or(
        Post('action').match(Condition.Equals('addSteps')),
        Post('action').match(Condition.Equals('addOrUpdateSteps')),
      ),
      validate: false,
      onAlways: {
        effects: [
          SentencePlanEffects.updateGoalProgress(),
          SentencePlanEffects.sendAuditEvent(SentencePlanAuditEvent.EDIT_STEP_PROGRESS, {
            goalStatus: Data('activeGoal.status'),
            action: when(Post('action').match(Condition.Equals('addSteps')))
              .then('addSteps')
              .else('addOrUpdateSteps'),
          }),
        ],
        next: [redirect({ goto: 'add-steps' })],
      },
    }),
    submit({
      when: Post('action').match(Condition.Equals('save')),
      validate: false,
      onAlways: {
        effects: [
          SentencePlanEffects.updateGoalProgress(),
          SentencePlanEffects.sendAuditEvent(SentencePlanAuditEvent.EDIT_STEP_PROGRESS, {
            goalStatus: Data('activeGoal.status'),
            action: 'save',
          }),
        ],
        next: [
          // If all steps completed, go to confirm-if-achieved page
          redirect({
            when: Data('allStepsCompleted').match(Condition.Equals(true)),
            goto: Format('../../goal/%1/confirm-if-achieved', Data('activeGoal.uuid')),
          }),
          // Otherwise, go back to plan overview based on goal status
          redirect({
            when: Data('activeGoal.status').match(Condition.Equals('FUTURE')),
            goto: '../../plan/overview?goalStatusTab=future',
          }),
          redirect({ goto: '../../plan/overview?goalStatusTab=current' }),
        ],
      },
    }),
    submit({
      when: Post('action').match(Condition.Equals('mark-achieved')),
      validate: false,
      onAlways: {
        effects: [
          SentencePlanEffects.updateGoalProgress(),
          SentencePlanEffects.sendAuditEvent(SentencePlanAuditEvent.EDIT_STEP_PROGRESS, {
            goalStatus: Data('activeGoal.status'),
            action: 'mark-achieved',
          }),
        ],
        next: [redirect({ goto: Format('../../goal/%1/confirm-achieved-goal', Data('activeGoal.uuid')) })],
      },
    }),
    submit({
      when: Post('action').match(Condition.Equals('removeGoal')),
      guards: isPlanAgreementUpdatesEnabled,
      validate: { groups: ['removeGoal'] },
      onValid: {
        next: [redirect({ goto: Format('../../goal/%1/confirm-remove-goal', Data('activeGoal.uuid')) })],
      },
    }),
  ],
})
