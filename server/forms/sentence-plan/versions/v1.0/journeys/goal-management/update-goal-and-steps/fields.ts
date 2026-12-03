import {
  Data,
  Format,
  Item,
  Loop,
  when,
  Transformer,
  Iterator,
  Condition,
  not,
} from '@ministryofjustice/hmpps-forge/core/authoring'
import { HtmlBlock, TemplateWrapper, CollectionBlock } from '@ministryofjustice/hmpps-forge/core/components'
import {
  GovUKButton,
  GovUKSelectInput,
  GovUKTextareaInput,
  GovUKGridRow,
  GovUKHeading,
  GovUKBody,
  GovUKInsetText,
  GovUKButtonGroup,
} from '@ministryofjustice/hmpps-forge/govuk-components'
import { WrappingSelect } from '../../../../../components'
import { CaseData } from '../../../constants'
import { isPlanAgreementUpdatesEnabled } from '../../../guards'

const hasSteps = Data('activeGoal.steps').match(Condition.IsRequired())
const hasMoreThanOneStep = Data('activeGoal.steps')
  .pipe(Transformer.Array.Length())
  .match(Condition.Number.GreaterThan(1))

const stepStatusOptions = [
  { text: 'Not started', value: 'NOT_STARTED' },
  { text: 'In progress', value: 'IN_PROGRESS' },
  { text: 'Completed', value: 'COMPLETED' },
  { text: 'Cannot be done yet', value: 'CANNOT_BE_DONE_YET' },
  { text: 'No longer needed', value: 'NO_LONGER_NEEDED' },
]

export const pageHeading = GovUKHeading({
  text: 'Update goal and steps',
})

/**
 * Inset text block summarising the goal context
 *
 * Shows:
 * - Area of need (in bold)
 * - Also relates to (only when the goal is related to other areas)
 * - Goal text
 * - Aim to achieve by date (if the goal is not a future goal)
 * - Update goal details link
 *
 */
const areaOfNeedText = Data('activeGoal.areaOfNeedLabel').pipe(
  Transformer.String.ToLowerCase(),
  Transformer.String.EscapeHtml(),
)

const relatedAreasOfNeedText = Data('activeGoal.relatedAreasOfNeedLabels').pipe(
  Transformer.Array.Sort(),
  Transformer.Array.Join('; '),
  Transformer.String.ToLowerCase(),
  Transformer.String.EscapeHtml(),
)

const areaBlockContent = when(Data('activeGoal.relatedAreasOfNeedLabels').match(Condition.IsRequired()))
  .then(
    Format('<p>Area of need: <strong>%1</strong><br>Also relates to: %2</p>', areaOfNeedText, relatedAreasOfNeedText),
  )
  .else(Format('<p>Area of need: <strong>%1</strong></p>', areaOfNeedText))

const goalBlockContent = Format('<p>Goal: %1</p>', Data('activeGoal.title').pipe(Transformer.String.EscapeHtml()))

const updatedOnContent = Format(
  '<p class="govuk-!-margin-bottom-0">Updated on %1.</p>',
  Data('activeGoal.statusDate').pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
)

const achieveByContent = when(Data('activeGoal.status').match(Condition.Equals('FUTURE')))
  .then('<p>This is a future goal.</p>')
  .else(
    Format(
      '<p>Aim to achieve this by %1.</p>',
      Data('activeGoal.targetDate').pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
    ),
  )

const updateGoalDetailsLinkId = when(Data('activeGoal.status').match(Condition.Equals('FUTURE')))
  .then('update-goal-and-steps-future-goal-details-link')
  .else('update-goal-and-steps-active-goal-details-link')

const updateGoalDetailsLink = Format(
  '<p><a href="../../goal/%1/change-goal" class="govuk-link" data-ai-id="%2">Update goal details</a></p>',
  Data('activeGoal.uuid'),
  updateGoalDetailsLinkId,
)

export const goalContextInsetText = GovUKInsetText({
  classes: 'guidance-panel govuk-!-margin-top-2',
  blocks: [
    HtmlBlock({ content: areaBlockContent }),
    HtmlBlock({ content: goalBlockContent }),
    HtmlBlock({ content: updatedOnContent, visibleWhen: isPlanAgreementUpdatesEnabled }),
    HtmlBlock({ content: achieveByContent }),
    HtmlBlock({ content: updateGoalDetailsLink }),
  ],
})

export const reviewStepsHeading = GovUKHeading({
  text: 'Review steps',
  size: 'm',
})

const addOrUpdateStepsButton = GovUKButton({
  text: 'Add or update steps',
  name: 'action',
  value: 'addOrUpdateSteps',
  classes: 'govuk-button--secondary',
  attributes: {
    'data-ai-id': 'update-goal-and-steps-add-or-update-steps-button',
  },
  visibleWhen: hasSteps,
})

const reorderStepButton = GovUKButton({
  text: 'Reorder steps',
  name: 'action',
  value: 'reorderSteps',
  classes: 'govuk-button--secondary',
  attributes: {
    'data-ai-id': 'update-goal-and-steps-reorder-steps-button',
  },
  visibleWhen: hasMoreThanOneStep,
})

export const stepActionButtonsGroup = GovUKButtonGroup({ buttons: [addOrUpdateStepsButton, reorderStepButton] })

export const noStepsMessage = TemplateWrapper({
  visibleWhen: Data('activeGoal.steps').not.match(Condition.IsRequired()),
  template: `
    <div class="govuk-body">
      <span class="govuk-!-display-inline-block govuk-!-padding-top-1 govuk-!-padding-right-1">No steps added.</span>
      {{slot:addStepsButton}}
    </div>
  `,
  slots: {
    addStepsButton: [
      GovUKButton({
        text: 'Add steps',
        name: 'action',
        value: 'addSteps',
        classes: 'govuk-button--secondary',
        attributes: {
          'data-ai-id': 'update-goal-and-steps-add-steps-button',
        },
        visibleWhen: not(hasSteps),
      }),
    ],
  },
})

export const reviewStepsTable = TemplateWrapper({
  visibleWhen: hasSteps,
  template: `
    <table class="govuk-table goal-summary-card__steps">
      <thead class="govuk-table__head">
        <tr class="govuk-table__row">
          <th scope="col" class="govuk-table__header">Who will do this</th>
          <th scope="col" class="govuk-table__header">Steps</th>
          <th scope="col" class="govuk-table__header">Status</th>
        </tr>
      </thead>
      <tbody class="govuk-table__body">
        {{slot:steps}}
      </tbody>
    </table>
  `,
  slots: {
    steps: [
      CollectionBlock({
        collection: Data('activeGoal.steps').each(
          Iterator.Map(
            TemplateWrapper({
              template: `<tr class="govuk-table__row">
                  <td class="govuk-table__cell">{{actorLabel}}</td>
                  <td class="govuk-table__cell">{{description}}</td>
                  <td class="govuk-table__cell">{{slot:statusField}}</td>
                </tr>`,
              values: {
                actorLabel: Item().path('actorLabel').pipe(Transformer.String.EscapeHtml()),
                description: Item().path('description').pipe(Transformer.String.EscapeHtml()),
              },
              slots: {
                statusField: [
                  WrappingSelect({
                    field: GovUKSelectInput({
                      code: Format('step_status_%1', Loop.Index0()),
                      label: {
                        text: 'Status',
                        classes: 'govuk-visually-hidden',
                      },
                      classes: 'govuk-select--auto-width',
                      formGroup: {
                        classes: 'govuk-!-margin-bottom-0',
                      },
                      items: stepStatusOptions,
                      defaultValue: Item().path('status'),
                    }),
                  }),
                ],
              },
            }),
          ),
        ),
      }),
    ],
  },
})

const progressNotesField = GovUKTextareaInput({
  code: 'progress_notes',
  label: {
    text: 'Add notes about progress (optional)',
    classes: 'govuk-label govuk-label--m',
  },
  hint: Format(
    'For example, how %1 feels about their progress, any strengths or protective factors they have developed, or any support they need.',
    CaseData.Forename,
  ),
  rows: '3',
})

export const progressNotesSection = GovUKGridRow({
  columns: [{ width: 'two-thirds', blocks: [progressNotesField] }],
})

export const viewAllNotesSection = TemplateWrapper({
  template: `
    <details class="govuk-details">
      <summary class="govuk-details__summary" data-ai-id="update-goal-and-steps-view-all-notes-details">
        <span class="govuk-details__summary-text">View all notes</span>
      </summary>
      <div class="govuk-details__text">{{slot:notes}}</div>
    </details>
  `,
  slots: {
    notes: [
      CollectionBlock({
        collection: Data('activeGoal.notes').each(
          Iterator.Map(
            TemplateWrapper({
              template: `<label class="govuk-heading-s">{{createdAt}} by {{createdBy}}</label>
                       {{slot:typeLabel}}
                       <p class="goal-note">{{note}}</p>`,
              values: {
                createdAt: Item()
                  .path('createdAt')
                  .pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
                createdBy: Item().path('createdBy'),
                note: Item().path('note'),
              },
              slots: {
                typeLabel: [
                  GovUKBody({
                    visibleWhen: Item().path('type').match(Condition.Equals('READDED')),
                    text: Format(
                      'Goal added back into plan on %1.',
                      Item()
                        .path('createdAt')
                        .pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
                    ),
                  }),
                  GovUKBody({
                    visibleWhen: Item().path('type').match(Condition.Equals('REMOVED')),
                    text: Format(
                      'Goal removed on %1.',
                      Item()
                        .path('createdAt')
                        .pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
                    ),
                  }),
                ],
              },
            }),
          ),
        ),
        fallback: [GovUKBody({ text: 'There are no notes on this goal yet.' })],
      }),
    ],
  },
})

const saveButton = GovUKButton({
  text: 'Save goal and steps',
  name: 'action',
  value: 'save',
  preventDoubleClick: true,
  attributes: {
    'data-ai-id': 'update-goal-and-steps-save-button',
  },
})

const markAsAchievedButton = GovUKButton({
  text: 'Mark as achieved',
  name: 'action',
  value: 'mark-achieved',
  classes: 'govuk-button--secondary',
  preventDoubleClick: true,
  attributes: {
    'data-ai-id': 'update-goal-and-steps-mark-achieved-button',
  },
})

const removeGoalLink = GovUKBody({
  visibleWhen: not(isPlanAgreementUpdatesEnabled),
  text: Format(
    '<a href="../../goal/%1/confirm-remove-goal" class="govuk-link" data-ai-id="update-goal-and-steps-remove-goal-link">Remove goal from plan</a>',
    Data('activeGoal.uuid'),
  ),
})

const removeGoalButton = GovUKButton({
  text: 'Remove goal from plan',
  visibleWhen: isPlanAgreementUpdatesEnabled,
  name: 'action',
  value: 'removeGoal',
  classes: 'govuk-button--secondary',
  preventDoubleClick: true,
  attributes: {
    'data-ai-id': 'update-goal-and-steps-remove-goal-button',
  },
})

export const actionButtons = TemplateWrapper({
  template: `
    <div class="govuk-button-group">
      {{slot:saveButton}}
      {{slot:markAsAchievedButton}}
      {{slot:removeGoalButton}}
    </div>
    {{slot:removeGoalLink}}
  `,
  slots: {
    saveButton: [saveButton],
    markAsAchievedButton: [markAsAchievedButton],
    removeGoalButton: [removeGoalButton],
    removeGoalLink: [removeGoalLink],
  },
})
