import {
  access,
  Data,
  Post,
  redirect,
  step,
  submit,
  when,
  Condition,
} from '@ministryofjustice/hmpps-forge/core/authoring'
import { updatePlanAgreementQuestion, buttonGroup, notesField } from './fields'
import { SentencePlanAuditEvent, SentencePlanEffects } from '../../../../../../effects'
import { sentencePlanOverviewPath } from '../../../../constants'
import { redirectUnlessAgreementCanBeUpdated, redirectToOverviewIfReadOnly } from '../../../../guards'

export const updateAgreePlanStep = step({
  path: '/update-agree-plan',
  title: 'Do they agree to their plan?',
  blocks: [updatePlanAgreementQuestion, notesField, buttonGroup],
  onAccess: [
    redirectToOverviewIfReadOnly(),
    redirectUnlessAgreementCanBeUpdated(sentencePlanOverviewPath),
    access({
      effects: [SentencePlanEffects.sendAuditEvent(SentencePlanAuditEvent.VIEW_PLAN_AGREEMENT_UPDATE)],
    }),
  ],
  view: {
    locals: {
      backlink: when(Data('navigationReferrer').match(Condition.Equals('plan-history')))
        .then('plan-history')
        .else('overview?goalStatusTab=current'),
    },
  },
  onSubmission: [
    submit({
      when: Post('action').match(Condition.Equals('save')),
      validate: true,
      onValid: {
        effects: [
          SentencePlanEffects.updatePlanAgreement(),
          SentencePlanEffects.sendAuditEvent(SentencePlanAuditEvent.EDIT_PLAN_AGREEMENT_UPDATE, {
            agreementStatus: Post('update_plan_agreement_question'),
          }),
        ],
        next: [redirect({ goto: 'overview?goalStatusTab=current' })],
      },
    }),
  ],
})
