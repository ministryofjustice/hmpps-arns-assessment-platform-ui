import {
  and,
  Data,
  Format,
  Item,
  Loop,
  not,
  or,
  Post,
  Query,
  when,
  Condition,
  Transformer,
  Iterator,
} from '@ministryofjustice/hmpps-forge/core/authoring'
import { HtmlBlock, TemplateWrapper, CollectionBlock } from '@ministryofjustice/hmpps-forge/core/components'
import { MOJAlert, MOJSubNavigation } from '@ministryofjustice/hmpps-forge/moj-components'
import { GovUKBody } from '@ministryofjustice/hmpps-forge/govuk-components'
import { GoalSummaryCardDraft, GoalSummaryCardAgreed } from '../../../../../../components'
import { CaseData } from '../../../../constants'
import {
  canAccessSanContent,
  hasAtLeastOneActiveGoal,
  hasCouldNotAnswerStatus,
  hasPostAgreementStatus,
  isReadOnlyAccess,
  isPlanAgreementUpdatesEnabled,
} from '../../../../guards'
import { POST_AGREEMENT_PROCESS_STATUSES } from '../../../../../../effects'

const isMissingStepsOnAgreePlan = and(
  Post('action').match(Condition.Equals('agree-plan')),
  Item().path('status').match(Condition.Equals('ACTIVE')),
  Item().path('steps').pipe(Transformer.Array.Length()).match(Condition.Equals(0)),
)

const isAchievedGoal = Item().path('status').match(Condition.Equals('ACHIEVED'))

/**
 * Builds move buttons for goal cards.
 * Hide controls when the goal cannot move:
 * - READ_ONLY users cannot reorder
 * - first item cannot move up
 * - last item cannot move down
 */
function buildMoveButtonProps() {
  return {
    showMoveUp: when(not(or(isReadOnlyAccess, Item().path('isFirstInStatus').match(Condition.Equals(true))))),
    showMoveDown: when(not(or(isReadOnlyAccess, Item().path('isLastInStatus').match(Condition.Equals(true))))),
    moveUpHref: Format('overview?goalUuid=%1&direction=up&status=%2', Item().path('uuid'), Item().path('status')),
    moveDownHref: Format('overview?goalUuid=%1&direction=down&status=%2', Item().path('uuid'), Item().path('status')),
  }
}

// Calculate goal counts for sub-navigation tabs
// Achieved and removed tabs are conditionally shown only when count > 0
const activeGoalsCount = Data('goals').each(Iterator.Count(Item().path('status').match(Condition.Equals('ACTIVE'))))

const futureGoalsCount = Data('goals').each(Iterator.Count(Item().path('status').match(Condition.Equals('FUTURE'))))

const achievedGoalsCount = Data('goals').each(Iterator.Count(Item().path('status').match(Condition.Equals('ACHIEVED'))))

const removedGoalsCount = Data('goals').each(Iterator.Count(Item().path('status').match(Condition.Equals('REMOVED'))))

export const lastUpdatedMessage = GovUKBody({
  visibleWhen: and(isPlanAgreementUpdatesEnabled, Data('lastUpdatedDate').match(Condition.IsRequired())),
  text: Format(
    'Last updated on %1 by %2.',
    Data('lastUpdatedDate').pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
    Data('lastUpdatedByName'),
  ),
  classes: when(hasPostAgreementStatus).then('govuk-!-margin-bottom-0').else(''),
})

export const planConfirmedMessage = GovUKBody({
  visibleWhen: and(
    isPlanAgreementUpdatesEnabled,
    Data('latestAgreementStatus').match(Condition.Array.IsIn(POST_AGREEMENT_PROCESS_STATUSES)),
  ),
  text: when(hasCouldNotAnswerStatus)
    .then(
      Format(
        'Last confirmed on %1 by %2.',
        Data('latestAgreementDate').pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
        Data('planAgreements').pipe(Transformer.Array.First()).path('createdBy'),
      ),
    )
    .else(
      Format(
        'Last confirmed on %1 by %2 and %3.',
        Data('latestAgreementDate').pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
        Data('planAgreements').pipe(Transformer.Array.First()).path('createdBy'),
        CaseData.Forename,
      ),
    ),
})

// only to show when flag is off
// TODO: to be removed once feature flag is gone
export const planLastUpdatedMessage = GovUKBody({
  visibleWhen: and(
    not(isPlanAgreementUpdatesEnabled),
    Data('isUpdatedAfterAgreement').match(Condition.Equals(true)),
    not(and(hasCouldNotAnswerStatus, not(isReadOnlyAccess))),
  ),
  text: Format(
    'Last updated on %1 by %2. <a href="plan-history" class="govuk-link govuk-link--no-visited-state govuk-!-display-none-print" data-ai-id="plan-overview-view-plan-history">View plan history</a>',
    Data('lastUpdatedDate').pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
    Data('lastUpdatedByName'),
  ),
})

// only to show when flag is off
// TODO: to be removed once feature flag is gone
export const planAgreedMessage = GovUKBody({
  visibleWhen: and(
    not(isPlanAgreementUpdatesEnabled),
    Data('latestAgreementStatus').match(Condition.Array.IsIn(['UPDATED_AGREED', 'AGREED'])),
    Data('isUpdatedAfterAgreement').not.match(Condition.Equals(true)),
  ),
  text: Format(
    '%1 agreed to their plan on %2. <a href="plan-history" class="govuk-link govuk-link--no-visited-state govuk-!-display-none-print" data-ai-id="plan-overview-view-plan-history">View plan history</a>',
    CaseData.Forename,
    Data('latestAgreementDate').pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
  ),
})

// only to show when flag is off
// TODO: to be removed once feature flag is gone
export const planCreatedMessage = GovUKBody({
  visibleWhen: and(
    not(isPlanAgreementUpdatesEnabled),
    Data('latestAgreementStatus').match(Condition.Array.IsIn(['DO_NOT_AGREE', 'UPDATED_DO_NOT_AGREE'])),
    Data('isUpdatedAfterAgreement').not.match(Condition.Equals(true)),
  ),
  text: Format(
    'Plan created on %1. <a href="plan-history" class="govuk-link govuk-link--no-visited-state govuk-!-display-none-print" data-ai-id="plan-overview-view-plan-history">View plan history</a>',
    Data('latestAgreementDate').pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
  ),
})

// only to show when flag is off (will be replaced by notification banner)
// TODO: to be removed once feature flag is gone
export const updateAgreementMessage = GovUKBody({
  visibleWhen: and(not(isReadOnlyAccess), hasCouldNotAnswerStatus, not(isPlanAgreementUpdatesEnabled)),
  text: Format(
    '<a href="update-agree-plan" class="govuk-link govuk-link--no-visited-state" data-ai-id="plan-overview-update-plan-agreement">Update %1\'s agreement</a> when you\'ve shared the plan with them.',
    CaseData.Forename,
  ),
})

const hasAchievedGoals = achievedGoalsCount.match(Condition.Number.GreaterThan(0))
const hasRemovedGoals = removedGoalsCount.match(Condition.Number.GreaterThan(0))
const showRemovedGoalsTab = and(hasRemovedGoals, hasPostAgreementStatus)

export const subNavigation = MOJSubNavigation({
  label: 'Plan sections',
  items: [
    {
      text: Format('Goals to work on now (%1)', activeGoalsCount),
      href: 'overview?goalStatusTab=current',
      active: when(Query('goalStatusTab').match(Condition.Equals('current'))),
      attributes: { 'data-ai-id': 'plan-overview-current-goals-tab' },
    },
    {
      text: Format('Future goals (%1)', futureGoalsCount),
      href: 'overview?goalStatusTab=future',
      active: when(Query('goalStatusTab').match(Condition.Equals('future'))),
      attributes: { 'data-ai-id': 'plan-overview-future-goals-tab' },
    },
    {
      text: Format('Achieved goals (%1)', achievedGoalsCount),
      href: 'overview?goalStatusTab=achieved',
      active: when(Query('goalStatusTab').match(Condition.Equals('achieved'))),
      visibleWhen: hasAchievedGoals,
      attributes: { 'data-ai-id': 'plan-overview-achieved-goals-tab' },
    },
    {
      text: Format('Removed goals (%1)', removedGoalsCount),
      href: 'overview?goalStatusTab=removed',
      active: when(Query('goalStatusTab').match(Condition.Equals('removed'))),
      visibleWhen: showRemovedGoalsTab,
      attributes: { 'data-ai-id': 'plan-overview-removed-goals-tab' },
    },
  ],
})

/**
 * Notification banners - renders any flash notifications from session using MOJ Alert
 */
export const notificationBanners = CollectionBlock({
  collection: Data('notifications').each(
    Iterator.Map(
      MOJAlert({
        alertVariant: Item().path('type'),
        title: Item().path('title'),
        text: Item().path('message'),
        showTitleAsHeading: true,
      }),
    ),
  ),
  visibleWhen: not(isPlanAgreementUpdatesEnabled),
})

/**
 * Goals section - renders goal summary cards for each goal in the plan
 * Filters goals based on query param: ?goalStatusTab=current shows ACTIVE, ?goalStatusTab=future shows FUTURE
 * Wrapped in an ordered list for numbered display
 */
export const goalsSection = TemplateWrapper({
  visibleWhen: Data('goals').match(Condition.IsRequired()),
  template: '<ol class="goal-list govuk-list govuk-list--number">{{slot:items}}</ol>',
  slots: {
    items: [
      CollectionBlock({
        collection: Data('goals')
          .each(
            Iterator.Filter(
              or(
                and(
                  Query('goalStatusTab').match(Condition.Equals('current')),
                  Item().path('status').match(Condition.Equals('ACTIVE')),
                ),
                and(
                  Query('goalStatusTab').match(Condition.Equals('future')),
                  Item().path('status').match(Condition.Equals('FUTURE')),
                ),
                and(
                  Query('goalStatusTab').match(Condition.Equals('achieved')),
                  Item().path('status').match(Condition.Equals('ACHIEVED')),
                ),
                and(
                  Query('goalStatusTab').match(Condition.Equals('removed')),
                  Item().path('status').match(Condition.Equals('REMOVED')),
                ),
              ),
            ),
          )
          .each(
            Iterator.Map(
              TemplateWrapper({
                template: Format(
                  '<li class="goal-list__item" id="goal-%1" tabindex="-1">{{slot:card}}</li>',
                  Item().path('uuid'),
                ),
                slots: {
                  card: [
                    TemplateWrapper({
                      // Before any agreement status exists, render the draft card variant.
                      visibleWhen: not(hasPostAgreementStatus),
                      template: '{{slot:draftCard}}',
                      slots: {
                        draftCard: [
                          GoalSummaryCardDraft({
                            goalTitle: Item().path('title'),
                            goalStatus: Item().path('status'),
                            goalUuid: Item().path('uuid'),
                            targetDate: Item()
                              .path('targetDate')
                              .pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
                            statusDate: Item()
                              .path('statusDate')
                              .pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
                            statusInformation: when(Item().path('statusInformation').match(Condition.IsRequired()))
                              .then(
                                Format(
                                  '%1 %2.',
                                  Item().path('statusInformation.label'),
                                  Item()
                                    .path('statusInformation.date')
                                    .pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
                                ),
                              )
                              .else(''),
                            errorMessage: when(isMissingStepsOnAgreePlan)
                              .then(Format("Add steps to '%1'", Item().path('title')))
                              .else(''),
                            areaOfNeed: Item().path('areaOfNeedLabel'),
                            relatedAreasOfNeed: Item().path('relatedAreasOfNeedLabels'),
                            steps: Item()
                              .path('steps')
                              .each(
                                Iterator.Map({
                                  actor: Item().path('actorLabel'),
                                  description: Item().path('description'),
                                  status: Item().path('status'),
                                }),
                              ),
                            notes: Item()
                              .path('notes')
                              .each(
                                Iterator.Map({
                                  type: Item().path('type'),
                                  note: Item().path('note'),
                                }),
                              ),
                            actions: [
                              {
                                text: when(isAchievedGoal)
                                  .then('View details')
                                  .else('Update goal'),
                                href: when(isAchievedGoal)
                                  .then(Format('../goal/%1/view-inactive-goal', Item().path('uuid')))
                                  .else(Format('../goal/%1/change-goal', Item().path('uuid'))),
                                dataAiId: when(isAchievedGoal)
                                  .then('goal-summary-card-view-inactive-goal-link')
                                  .else('goal-summary-card-update-draft-goal-link'),
                              },
                              {
                                text: 'Add or update steps',
                                href: Format('../goal/%1/add-steps', Item().path('uuid')),
                                dataAiId: 'goal-summary-card-add-or-update-goal-steps-link',
                                hidden: or(
                                  isAchievedGoal,
                                  Item().path('steps').pipe(Transformer.Array.Length()).match(Condition.Equals(0)),
                                ),
                              },
                              {
                                text: 'Delete',
                                href: Format('../goal/%1/confirm-delete-goal', Item().path('uuid')),
                                dataAiId: 'goal-summary-card-delete-goal-link',
                                hidden: isAchievedGoal,
                              },
                            ],
                            isReadOnly: when(isReadOnlyAccess),
                            index: Loop.Index0(),
                            ...buildMoveButtonProps(),
                          }),
                        ],
                      },
                    }),
                    TemplateWrapper({
                      // Once an agreement status exists (including "could not answer"), use the agreed variant.
                      visibleWhen: hasPostAgreementStatus,
                      template: '{{slot:agreedCard}}',
                      slots: {
                        agreedCard: [
                          GoalSummaryCardAgreed({
                            goalTitle: Item().path('title'),
                            goalStatus: Item().path('status'),
                            goalUuid: Item().path('uuid'),
                            targetDate: Item()
                              .path('targetDate')
                              .pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
                            statusDate: Item()
                              .path('statusDate')
                              .pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
                            statusInformation: when(Item().path('statusInformation').match(Condition.IsRequired()))
                              .then(
                                Format(
                                  '%1 %2.',
                                  Item().path('statusInformation.label'),
                                  Item()
                                    .path('statusInformation.date')
                                    .pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
                                ),
                              )
                              .else(''),
                            errorMessage: when(isMissingStepsOnAgreePlan)
                              .then(Format("Add steps to '%1'", Item().path('title')))
                              .else(''),
                            areaOfNeed: Item().path('areaOfNeedLabel'),
                            relatedAreasOfNeed: Item().path('relatedAreasOfNeedLabels'),
                            steps: Item()
                              .path('steps')
                              .each(
                                Iterator.Map({
                                  actor: Item().path('actorLabel'),
                                  description: Item().path('description'),
                                  status: Item().path('status'),
                                }),
                              ),
                            notes: Item()
                              .path('notes')
                              .each(
                                Iterator.Map({
                                  type: Item().path('type'),
                                  note: Item().path('note'),
                                }),
                              ),
                            actions: [
                              {
                                text: when(
                                  Item()
                                    .path('status')
                                    .match(Condition.Array.IsIn(['ACHIEVED', 'REMOVED'])),
                                )
                                  .then('View details')
                                  .else('Update'),
                                href: when(
                                  Item()
                                    .path('status')
                                    .match(Condition.Array.IsIn(['ACHIEVED', 'REMOVED'])),
                                )
                                  .then(Format('../goal/%1/view-inactive-goal', Item().path('uuid')))
                                  .else(Format('../goal/%1/update-goal-steps', Item().path('uuid'))),
                                dataAiId: when(
                                  Item()
                                    .path('status')
                                    .match(Condition.Array.IsIn(['ACHIEVED', 'REMOVED'])),
                                )
                                  .then('goal-summary-card-view-inactive-goal-link')
                                  .else('goal-summary-card-update-goal-link'),
                              },
                            ],
                            isReadOnly: when(isReadOnlyAccess),
                            index: Loop.Index0(),
                            ...buildMoveButtonProps(),
                          }),
                        ],
                      },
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

const hideBlankPlanOverviewContent = or(
  Query('goalStatusTab').match(Condition.Array.IsIn(['future', 'achieved', 'removed'])),
  hasAtLeastOneActiveGoal,
)

export const blankPlanOverviewContentReadOnly = HtmlBlock({
  visibleWhen: not(or(not(isReadOnlyAccess), hideBlankPlanOverviewContent)),
  content: Format(
    `<div id="blank-plan-content">
      <p class="govuk-body">%1 does not have any goals to work on now.</p>
    </div>`,
    CaseData.Forename,
  ),
})

export const blankPlanOverviewContent = HtmlBlock({
  visibleWhen: not(or(isReadOnlyAccess, hideBlankPlanOverviewContent)),
  content: Format(
    '<div id="blank-plan-content" class="%1">%2%3</div>',
    when(Post('action').match(Condition.Equals('agree-plan')))
      .then('govuk-form-group govuk-form-group--error')
      .else(''),
    when(Post('action').match(Condition.Equals('agree-plan')))
      .then(
        Format(
          '<p class="govuk-error-message"><span class="govuk-visually-hidden">Error:</span> %1</p>',
          when(isPlanAgreementUpdatesEnabled)
            .then('To confirm the plan, create a goal to work on now')
            .else('To agree the plan, create a goal to work on now'),
        ),
      )
      .else(''),
    when(canAccessSanContent)
      .then(
        Format(
          `<p class="govuk-body govuk-!-display-none-print">%1 does not have any goals to work on now. You can either:</p>
      <ul class="govuk-list govuk-list--bullet govuk-!-display-none-print">
        <li><a href="../goal/new/select-area-of-need" class="govuk-link govuk-link--no-visited-state" data-ai-id="plan-overview-create-goal-link">create a goal with %1</a></li>
        <li><a href="../about-person" class="govuk-link govuk-link--no-visited-state" data-ai-id="about-page-blank-plan-link">view information from %1's assessment</a></li>
      </ul>`,
          CaseData.Forename,
        ),
      )
      .else(
        Format(
          '<p class="govuk-body govuk-!-display-none-print">%1 does not have any goals to work on now. You can <a href="../goal/new/select-area-of-need" class="govuk-link govuk-link--no-visited-state" data-ai-id="plan-overview-create-goal-link">create a goal with %1</a>.</p>',
          CaseData.Forename,
        ),
      ),
  ),
})

export const futureGoalsContent = GovUKBody({
  visibleWhen: not(
    or(
      Query('goalStatusTab').not.match(Condition.Equals('future')),
      Data('goals').each(Iterator.Some(Item().path('status').match(Condition.Equals('FUTURE')))),
    ),
  ),
  text: Format('%1 does not have any future goals in their plan.', CaseData.Forename),
  classes: 'govuk-!-display-none-print',
})
