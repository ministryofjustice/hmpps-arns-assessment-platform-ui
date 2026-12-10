import { access, Format, redirect, Post, step, submit, Condition } from '@ministryofjustice/hmpps-forge/core/authoring'
import { pageHeading, goalCard, howHelpedField, buttonGroup } from './fields'
import { SentencePlanAuditEvent, SentencePlanEffects } from '../../../../../effects'
import { redirectIfGoalNotFound, redirectIfNotPostAgreement, redirectUnlessGoalIsActiveOrFuture } from '../../../guards'
import { CaseData } from '../../../constants'
import { loadGoalCardStatus } from '../goalCardStatus'

// This page is for manually marking a goal as achieved and is only accessible after a plan has been agreed.
// Page is accessed through 'Mark as achieved' button on 'Update goal and steps' page

export const confirmAchievedGoalStep = step({
  path: '/confirm-achieved-goal',
  title: 'Confirm they have achieved this goal',
  reachability: { entryWhen: true },
  blocks: [pageHeading, goalCard, howHelpedField, buttonGroup],

  onAccess: [
    access({
      effects: [
        SentencePlanEffects.setActiveGoalContext(),
        SentencePlanEffects.sendAuditEvent(SentencePlanAuditEvent.VIEW_CONFIRM_GOAL_ACHIEVED),
      ],
    }),
    // Redirect if plan has not been agreed (DRAFT plans cannot access this page)
    redirectIfNotPostAgreement('../../plan/overview'),
    redirectIfGoalNotFound('../../plan/overview'),
    redirectUnlessGoalIsActiveOrFuture('../../plan/overview'),
    loadGoalCardStatus(),
  ],

  onSubmission: [
    submit({
      when: Post('action').match(Condition.Equals('confirm')),
      validate: true,
      onValid: {
        effects: [
          SentencePlanEffects.markGoalAsAchieved(),
          SentencePlanEffects.sendAuditEvent(SentencePlanAuditEvent.EDIT_GOAL_ACHIEVED),
          SentencePlanEffects.addNotification({
            type: 'success',
            message: Format('Congratulations on achieving a goal, %1', CaseData.Forename),
            target: 'plan-overview',
          }),
        ],
        next: [redirect({ goto: '../../plan/overview?goalStatusTab=achieved' })],
      },
    }),
  ],
})
