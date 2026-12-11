import {
  Format,
  validation,
  Self,
  Answer,
  Condition,
  and,
  not,
  when,
} from '@ministryofjustice/hmpps-forge/core/authoring'
import { GovUKButton, GovUKRadioInput, GovUKTextareaInput } from '@ministryofjustice/hmpps-forge/govuk-components'
import { CaseData } from '../../../../constants'
import { isPlanAgreementUpdatesEnabled } from '../../../../guards'

const doesNotAgreeText = Format('Explain why %1 does not agree with the plan', CaseData.Forename)
const confirmedWithoutText = Format('Explain why you are confirming without %1', CaseData.Forename)

const showAgreedNotes = and(
  isPlanAgreementUpdatesEnabled,
  Answer('plan_agreement_question').match(Condition.Equals('yes')),
)

const notesForYesField = GovUKTextareaInput({
  code: 'plan_agreement_notes_yes',
  label: 'Add notes (optional)',
  visibleWhen: isPlanAgreementUpdatesEnabled,
  dependentWhen: showAgreedNotes,
})

const detailsForNoField = GovUKTextareaInput({
  code: 'plan_agreement_details_no',
  label: when(isPlanAgreementUpdatesEnabled).then(doesNotAgreeText).else('Enter details'),
  dependentWhen: Answer('plan_agreement_question').match(Condition.Equals('no')),
  validWhen: [
    validation({
      condition: Self().match(Condition.IsRequired()),
      message: when(isPlanAgreementUpdatesEnabled)
        .then(doesNotAgreeText)
        .else('Enter details about why they do not agree'),
    }),
  ],
})

const detailsForCouldNotAnswerField = GovUKTextareaInput({
  code: 'plan_agreement_details_could_not_answer',
  label: when(isPlanAgreementUpdatesEnabled).then(confirmedWithoutText).else('Enter details'),
  dependentWhen: Answer('plan_agreement_question').match(Condition.Equals('could_not_answer')),
  validWhen: [
    validation({
      condition: Self().match(Condition.IsRequired()),
      message: when(isPlanAgreementUpdatesEnabled)
        .then(confirmedWithoutText)
        .else('Enter details about why they could not answer'),
    }),
  ],
})

export const planAgreementQuestion = GovUKRadioInput({
  code: 'plan_agreement_question',
  fieldset: {
    legend: {
      text: when(isPlanAgreementUpdatesEnabled)
        .then(Format('Have you discussed this plan with %1?', CaseData.Forename))
        .else(Format('Does %1 agree to this plan?', CaseData.Forename)),
      classes: 'govuk-fieldset__legend--l',
      isPageHeading: true,
    },
  },
  hint: when(isPlanAgreementUpdatesEnabled)
    .then('')
    .else(Format('%1 must answer this question, or you must record why %1 could not.', CaseData.Forename)),
  items: [
    {
      value: 'yes',
      text: when(isPlanAgreementUpdatesEnabled)
        .then(Format('Yes, and %1 agrees with the plan', CaseData.Forename))
        .else('Yes, I agree'),
      attributes: { 'data-ai-id': 'plan-overview-agree-plan-radio-yes' },
      block: notesForYesField,
    },
    {
      value: 'no',
      text: when(isPlanAgreementUpdatesEnabled)
        .then(Format('Yes, but %1 does not agree with the plan', CaseData.Forename))
        .else('No, I do not agree'),
      attributes: { 'data-ai-id': 'plan-overview-agree-plan-radio-no' },
      block: detailsForNoField,
    },
    { divider: 'or' },
    {
      value: 'could_not_answer',
      text: when(isPlanAgreementUpdatesEnabled)
        .then(Format('Plan confirmed without %1', CaseData.Forename))
        .else(Format('%1 could not answer this question', CaseData.Forename)),
      hint: when(isPlanAgreementUpdatesEnabled)
        .then('')
        .else(Format('Share this plan with %1 next time you see them.', CaseData.Forename)),
      block: detailsForCouldNotAnswerField,
      attributes: { 'data-ai-id': 'plan-overview-agree-plan-radio-could-not-answer' },
    },
  ],
  validWhen: [
    validation({
      condition: Self().match(Condition.IsRequired()),
      message: when(isPlanAgreementUpdatesEnabled)
        .then('Select whether you have discussed the plan')
        .else('Select if they agree to the plan, or that they could not answer this question'),
    }),
  ],
})

const showStandaloneNotes = not(isPlanAgreementUpdatesEnabled)

export const notesField = GovUKTextareaInput({
  code: 'plan_agreement_notes',
  visibleWhen: showStandaloneNotes,
  dependentWhen: showStandaloneNotes,
  label: {
    text: 'Add any notes (optional)',
    classes: 'govuk-label--m',
  },
})

export const saveButton = GovUKButton({
  text: when(isPlanAgreementUpdatesEnabled).then('Confirm plan').else('Save'),
  name: 'action',
  value: 'save',
  attributes: {
    'data-ai-id': 'agree-plan-save-button',
  },
})
