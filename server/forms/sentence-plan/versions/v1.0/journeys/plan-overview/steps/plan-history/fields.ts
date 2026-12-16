import {
  and,
  Data,
  Format,
  Item,
  match,
  when,
  Iterator,
  Condition,
  Transformer,
} from '@ministryofjustice/hmpps-forge/core/authoring'
import { HtmlBlock } from '@ministryofjustice/hmpps-forge/core/components'
import { GovUKAccordion, GovUKBody } from '@ministryofjustice/hmpps-forge/govuk-components'
import { GoalSummaryCardHistory } from '../../../../../../components'
import { CaseData } from '../../../../constants'
import { hasCouldNotAnswerStatus, isPlanAgreementUpdatesEnabled, isReadOnlyAccess } from '../../../../guards'

const GOAL_EVENT_TYPES = ['goal_created', 'goal_achieved', 'goal_removed', 'goal_readded', 'goal_updated']
const INACTIVE_GOAL_STATUSES = ['ACHIEVED', 'REMOVED']

export const subtitleText = GovUKBody({ text: 'View all updates to this plan.' })

// Plan agreement event heading: "<strong>{action}</strong> on {date} by {practitioner}[ and {forename}]"
// The trailing forename is appended only when the practitioner agreed (or updated to agreed) on behalf of the person.
// Note: createdBy and CaseData.Forename are NOT html-escaped here, matching the prior behaviour for agreement events.
const agreementHeadingHtml = Format(
  '<strong>%1</strong> on %2 by %3%4',
  match(Item().path('status'))
    .branch(Condition.Array.IsIn(['UPDATED_AGREED', 'UPDATED_DO_NOT_AGREE']), 'Agreement updated')
    .case('AGREED', 'Plan agreed')
    .otherwise('Plan created'),
  Item().path('date').pipe(Transformer.String.FormatDate()),
  Item().path('createdBy').nullish('Unknown'),
  when(
    Item()
      .path('status')
      .match(Condition.Array.IsIn(['AGREED', 'UPDATED_AGREED'])),
  )
    .then(Format(' and %1', CaseData.Forename))
    .else(''),
)

// Plan agreement event summary: status statement plus reason, always visible without expanding.
// Free-text notes are in the expandable content
const agreementStatusStatement = match(Item().path('status'))
  .branch(Condition.Array.IsIn(['AGREED', 'UPDATED_AGREED']), Format('%1 agreed to this plan.', CaseData.Forename))
  .branch(
    Condition.Array.IsIn(['DO_NOT_AGREE', 'UPDATED_DO_NOT_AGREE']),
    Format('%1 did not agree to this plan.', CaseData.Forename),
  )
  .otherwise(Format('%1 could not agree to this plan.', CaseData.Forename))

const agreementSummaryHtml = Format('<p class="govuk-body">%1</p>', agreementStatusStatement)

// Plan agreement event content: shown when the accordion section is expanded.
const agreementContentHtml = Format(
  '%1 %2 %3',
  // mandatory details for DO_NOT_AGREE/UPDATED_DO_NOT_AGREE/COULD_NOT_ANSWER events:
  when(Item().path('detailsNo').match(Condition.IsRequired()))
    .then(Format('<p class="govuk-body">%1</p>', Item().path('detailsNo').pipe(Transformer.String.EscapeHtml())))
    .else(
      when(Item().path('detailsCouldNotAnswer').match(Condition.IsRequired()))
        .then(
          Format(
            '<p class="govuk-body">%1</p>',
            Item().path('detailsCouldNotAnswer').pipe(Transformer.String.EscapeHtml()),
          ),
        )
        .else(''),
    ),

  // Optional notes for AGREED/DO_NOT_AGREE/COULD_NOT_ANSWER/UPDATED_DO_NOT_AGREE/UPDATED_AGREED events - show if present, otherwise `No additional notes.`
  when(
    Item()
      .path('status')
      .match(
        Condition.Array.IsIn([
          'AGREED',
          'DO_NOT_AGREE',
          'COULD_NOT_ANSWER',
          'UPDATED_AGREED',
          'UPDATED_DO_NOT_AGREE',
          'UPDATED_AGREED',
        ]),
      ),
  )
    .then(
      when(Item().path('notes').match(Condition.IsRequired()))
        .then(Format('<p class="govuk-body">%1</p>', Item().path('notes').pipe(Transformer.String.EscapeHtml())))
        .else('<p class="govuk-body">No additional notes.</p>'),
    )
    .else(''),

  // update agreement link for COULD_NOT_ANSWER events (hidden in read-only):
  when(hasCouldNotAnswerStatus)
    .then(
      when(isReadOnlyAccess)
        .then('')
        .else(
          Format(
            `<p class="govuk-body">
                <a href="update-agree-plan"
                   class="govuk-link govuk-link--no-visited-state govuk-!-display-none-print"
                   data-qa="plan-history-update-agreement-link"
                   data-ai-id="plan-history-update-agreement-link">
                     Update %1 agreement
                </a>
            </p>`,
            CaseData.ForenamePossessive,
          ),
        ),
    )
    .else(''),
)

// Factory: builds a goal-event heading "<strong>{action}</strong> on {date} by {actorField}".
// The actor field name varies per event (achievedBy, removedBy, readdedBy, etc.) — passed in.
// The actor IS html-escaped, matching the prior behaviour for goal events.
const goalHeading = (action: string, actorField: string) =>
  Format(
    '<strong>%1</strong> on %2 by %3',
    action,
    Item().path('date').pipe(Transformer.String.FormatDate()),
    Item().path(actorField).nullish('Unknown').pipe(Transformer.String.EscapeHtml()),
  )

// Factory: builds a goal-event summary with the goal title (bold) followed by an optional notes/reason paragraph.
// The notes field name varies (notes for achieved/updated, reason for removed/readded) — passed in.
const goalSummaryWithNotes = (notesField: string) =>
  Format(
    '<p class="govuk-body"><strong>%1</strong></p>%2',
    Item().path('goalTitle').pipe(Transformer.String.EscapeHtml()),
    when(Item().path(notesField).match(Condition.IsRequired()))
      .then(Format('<p class="govuk-body">%1</p>', Item().path(notesField).pipe(Transformer.String.EscapeHtml())))
      .else(''),
  )

const goalAchievedHeadingHtml = goalHeading('Goal marked as achieved', 'achievedBy')
const goalAchievedSummaryHtml = goalSummaryWithNotes('notes')

const goalAddedHeadingHtml = goalHeading('Goal created', 'createdBy')
// goal_created has no notes/reason, so it doesn't fit the factory shape.
const goalAddedSummaryHtml = Format(
  '<p class="govuk-body"><strong>%1</strong></p>',
  Item().path('goalTitle').pipe(Transformer.String.EscapeHtml()),
)

const goalRemovedHeadingHtml = goalHeading('Goal removed', 'removedBy')
const goalRemovedSummaryHtml = goalSummaryWithNotes('reason')

const goalReaddedHeadingHtml = goalHeading('Goal added back into plan', 'readdedBy')
const goalReaddedSummaryHtml = goalSummaryWithNotes('reason')

const goalUpdatedHeadingHtml = goalHeading('Goal updated', 'updatedBy')
const goalUpdatedSummaryHtml = goalSummaryWithNotes('notes')

const goalSummaryCardForHistory = GoalSummaryCardHistory({
  visibleWhen: Item().path('type').match(Condition.Array.IsIn(GOAL_EVENT_TYPES)),
  goalTitle: Item().path('goalTitle'),
  goalStatus: Item().path('goalStatus'),
  goalUuid: Item().path('goalUuid'),
  targetDate: when(Item().path('targetDate').match(Condition.IsRequired()))
    .then(Item().path('targetDate').pipe(Transformer.String.FormatDate()))
    .else(''),
  statusDate: when(Item().path('statusDate').match(Condition.IsRequired()))
    .then(Item().path('statusDate').pipe(Transformer.String.FormatDate()))
    .else(''),
  statusInformation: when(and(isPlanAgreementUpdatesEnabled, Item().path('date').match(Condition.IsRequired())))
    .then(
      Format(
        '%1 %2.',
        match(Item().path('type'))
          .case('goal_created', 'Added on')
          .case('goal_readded', 'Added on')
          .case('goal_updated', 'Updated on')
          .case('goal_achieved', 'Achieved on')
          .case('goal_removed', 'Removed on')
          .otherwise(''),
        Item()
          .path('date')
          .pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
      ),
    )
    .else(''),
  areaOfNeed: Item().path('areaOfNeedLabel'),
  relatedAreasOfNeed: Item().path('relatedAreasOfNeedLabels'),
  steps: Item().path('steps'),
  actions: [
    {
      text: 'View goal',
      href: when(Item().path('currentGoalStatus').match(Condition.Array.IsIn(INACTIVE_GOAL_STATUSES)))
        .then(Format('../goal/%1/view-inactive-goal', Item().path('goalUuid')))
        .else(Format('../goal/%1/update-goal-steps', Item().path('goalUuid'))),
      dataAiId: 'plan-history-summary-card-view-goal-link',
      hidden: when(isReadOnlyAccess),
    },
  ],
})

const agreementContentBlock = HtmlBlock({
  visibleWhen: Item().path('type').match(Condition.Equals('agreement')),
  content: agreementContentHtml,
})

export const agreementHistory = GovUKAccordion({
  id: 'plan-history-accordion',
  rememberExpanded: false,
  items: Data('planHistoryEntries').each(
    Iterator.Map({
      heading: {
        html: match(Item().path('type'))
          .case('goal_achieved', goalAchievedHeadingHtml)
          .case('goal_created', goalAddedHeadingHtml)
          .case('goal_removed', goalRemovedHeadingHtml)
          .case('goal_readded', goalReaddedHeadingHtml)
          .case('goal_updated', goalUpdatedHeadingHtml)
          .otherwise(agreementHeadingHtml),
      },
      summary: {
        html: match(Item().path('type'))
          .case('goal_achieved', goalAchievedSummaryHtml)
          .case('goal_created', goalAddedSummaryHtml)
          .case('goal_removed', goalRemovedSummaryHtml)
          .case('goal_readded', goalReaddedSummaryHtml)
          .case('goal_updated', goalUpdatedSummaryHtml)
          .otherwise(agreementSummaryHtml),
      },
      content: {
        blocks: [goalSummaryCardForHistory, agreementContentBlock],
      },
    }),
  ),
})
