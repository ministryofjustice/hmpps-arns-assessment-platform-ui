import {
  access,
  redirect,
  step,
  submit,
  Post,
  Query,
  Format,
  Condition,
  when,
  Data,
  Answer,
} from '@ministryofjustice/hmpps-forge/core/authoring'
import { planAgreementQuestion, notesField, saveButton } from './fields'
import { SentencePlanAuditEvent, SentencePlanEffects } from '../../../../../../effects'
import {
  isPlanAgreementUpdatesEnabled,
  redirectIfPostAgreement,
  redirectToOverviewIfReadOnly,
  redirectUnlessAllActiveGoalsHaveSteps,
} from '../../../../guards'
import { CaseData } from '../../../../constants'

export const agreePlanStep = step({
  path: '/agree-plan',
  title: when(isPlanAgreementUpdatesEnabled).then('Confirm plan').else('Do they agree to this plan?'),
  reachability: { entryWhen: true },
  blocks: [planAgreementQuestion, notesField, saveButton],
  view: {
    locals: {
      backlink: Format('overview?goalStatusTab=%1', Query('goalStatusTab').nullish('current')),
      hidePreviousVersions: isPlanAgreementUpdatesEnabled,
    },
  },
  onAccess: [
    redirectToOverviewIfReadOnly(),
    redirectIfPostAgreement('overview'),
    redirectUnlessAllActiveGoalsHaveSteps('overview'),
    access({
      effects: [SentencePlanEffects.sendAuditEvent(SentencePlanAuditEvent.VIEW_PLAN_AGREEMENT)],
    }),
  ],
  onSubmission: [
    submit({
      when: Post('action').match(Condition.Equals('save')),
      validate: true,
      onValid: {
        effects: [
          SentencePlanEffects.updatePlanAgreementStatus(),
          SentencePlanEffects.sendAuditEvent(SentencePlanAuditEvent.EDIT_PLAN_AGREEMENT, {
            agreementStatus: Post('plan_agreement_question'),
          }),
          SentencePlanEffects.addNotification({
            type: 'success',
            message: when(Answer('plan_agreement_question').match(Condition.Equals('could_not_answer')))
              .then(Format('You confirmed the plan without %1.', CaseData.Forename))
              .else(Format('You confirmed the plan with %1.', CaseData.Forename)),
            target: 'plan-overview',
            onlyWhen: Data('featureFlags.planAgreementUpdatesEnabled'),
          }),
        ],
        next: [redirect({ goto: 'overview' })],
      },
    }),
  ],
})
