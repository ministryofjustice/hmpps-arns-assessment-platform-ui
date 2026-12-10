import { Data, Format, Item, Iterator, Transformer } from '@ministryofjustice/hmpps-forge/core/authoring'
import {
  GovUKButton,
  GovUKTextareaInput,
  GovUKHeading,
  GovUKBody,
  GovUKButtonGroup,
} from '@ministryofjustice/hmpps-forge/govuk-components'
import { GoalSummaryCardDraft } from '../../../../../components'
import { CaseData } from '../../../constants'
import { activeGoalStatusInformation } from '../goalCardStatus'

export const pageHeading = GovUKHeading({
  text: Format('Confirm %1 has achieved this goal', CaseData.Forename),
})

export const goalCard = GoalSummaryCardDraft({
  goalTitle: Data('activeGoal.title'),
  goalStatus: Data('activeGoal.status'),
  statusInformation: activeGoalStatusInformation,
  targetDate: Data('activeGoal.targetDate').pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
  areaOfNeed: Data('activeGoal.areaOfNeedLabel'),
  relatedAreasOfNeed: Data('activeGoal.relatedAreasOfNeedLabels'),
  steps: Data('activeGoal.steps').each(
    Iterator.Map({
      actor: Item().path('actorLabel'),
      description: Item().path('description'),
      status: Item().path('status'),
    }),
  ),
})

export const howHelpedField = GovUKTextareaInput({
  code: 'how_helped',
  label: {
    text: Format('How has achieving this goal helped %1? (optional)', CaseData.Forename),
    classes: 'govuk-label govuk-label--m',
  },
  classes: 'govuk-!-width-two-thirds',
  rows: '3',
})

export const confirmButton = GovUKButton({
  text: 'Confirm',
  name: 'action',
  value: 'confirm',
  attributes: {
    'data-ai-id': 'confirm-achieved-goal-confirm-button',
  },
})

export const cancelLink = GovUKBody({
  text: Format(
    '<a href="../../goal/%1/update-goal-steps" class="govuk-link" data-ai-id="confirm-achieved-goal-cancel-link">Do not mark as achieved</a>',
    Data('activeGoal.uuid'),
  ),
})

export const buttonGroup = GovUKButtonGroup({ buttons: [confirmButton, cancelLink] })
