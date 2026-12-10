import {
  and,
  Data,
  Format,
  Item,
  Loop,
  not,
  or,
  Params,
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
import { POST_AGREEMENT_PROCESS_STATUSES } from '../../../../../../effects'

const hasHistoricPostAgreementStatus = Data('historic.latestAgreementStatus').match(
  Condition.Array.IsIn(POST_AGREEMENT_PROCESS_STATUSES),
)

function buildMoveButtonProps() {
  return {
    showMoveUp: false,
    showMoveDown: false,
    moveUpHref: '',
    moveDownHref: '',
  }
}

// Calculate goal counts for sub-navigation tabs
// Achieved and removed tabs are conditionally shown only when count > 0
const activeGoalsCount = Data('historic.goals').each(
  Iterator.Count(Item().path('status').match(Condition.Equals('ACTIVE'))),
)

const futureGoalsCount = Data('historic.goals').each(
  Iterator.Count(Item().path('status').match(Condition.Equals('FUTURE'))),
)

const achievedGoalsCount = Data('historic.goals').each(
  Iterator.Count(Item().path('status').match(Condition.Equals('ACHIEVED'))),
)

const removedGoalsCount = Data('historic.goals').each(
  Iterator.Count(Item().path('status').match(Condition.Equals('REMOVED'))),
)

export const planLastUpdatedMessage = GovUKBody({
  visibleWhen: Data('historic.isUpdatedAfterAgreement').match(Condition.Equals(true)),
  text: Format(
    'Last updated on %1 by %2.',
    Data('historic.lastUpdatedDate').pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
    Data('historic.lastUpdatedByName'),
  ),
})

export const planAgreedMessage = GovUKBody({
  visibleWhen: not(
    or(
      Data('historic.latestAgreementStatus').not.match(Condition.Array.IsIn(['UPDATED_AGREED', 'AGREED'])),
      Data('historic.isUpdatedAfterAgreement').match(Condition.Equals(true)),
    ),
  ),
  text: Format(
    '%1 agreed to their plan on %2.',
    CaseData.Forename,
    Data('historic.latestAgreementDate').pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
  ),
})

export const planCreatedMessage = GovUKBody({
  visibleWhen: not(
    or(
      Data('historic.latestAgreementStatus').not.match(Condition.Array.IsIn(['DO_NOT_AGREE', 'UPDATED_DO_NOT_AGREE'])),
      Data('historic.isUpdatedAfterAgreement').match(Condition.Equals(true)),
    ),
  ),
  text: Format(
    'Plan created on %1.',
    Data('historic.latestAgreementDate').pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
  ),
})

const currentGoalsNavigationItem = {
  text: Format('Goals to work on now (%1)', activeGoalsCount),
  href: Format('%1?goalStatusTab=current', Params('timestamp')),
  active: when(Query('goalStatusTab').match(Condition.Equals('current'))),
  attributes: { 'data-ai-id': 'view-historic-current-goals-tab' },
}

const futureGoalsNavigationItem = {
  text: Format('Future goals (%1)', futureGoalsCount),
  href: Format('%1?goalStatusTab=future', Params('timestamp')),
  active: when(Query('goalStatusTab').match(Condition.Equals('future'))),
  attributes: { 'data-ai-id': 'view-historic-future-goals-tab' },
}

const achievedGoalsNavigationItem = {
  text: Format('Achieved goals (%1)', achievedGoalsCount),
  href: Format('%1?goalStatusTab=achieved', Params('timestamp')),
  active: when(Query('goalStatusTab').match(Condition.Equals('achieved'))),
  attributes: { 'data-ai-id': 'view-historic-achieved-goals-tab' },
}

const removedGoalsNavigationItem = {
  text: Format('Removed goals (%1)', removedGoalsCount),
  href: Format('%1?goalStatusTab=removed', Params('timestamp')),
  active: when(Query('goalStatusTab').match(Condition.Equals('removed'))),
  attributes: { 'data-ai-id': 'view-historic-removed-goals-tab' },
}

const hasAchievedGoals = achievedGoalsCount.match(Condition.Number.GreaterThan(0))
const hasRemovedGoals = removedGoalsCount.match(Condition.Number.GreaterThan(0))

export const subNavigation = MOJSubNavigation({
  label: 'Plan sections',
  items: when(hasAchievedGoals)
    .then(
      when(hasRemovedGoals)
        .then([
          currentGoalsNavigationItem,
          futureGoalsNavigationItem,
          achievedGoalsNavigationItem,
          removedGoalsNavigationItem,
        ])
        .else([currentGoalsNavigationItem, futureGoalsNavigationItem, achievedGoalsNavigationItem]),
    )
    .else(
      when(hasRemovedGoals)
        .then([currentGoalsNavigationItem, futureGoalsNavigationItem, removedGoalsNavigationItem])
        .else([currentGoalsNavigationItem, futureGoalsNavigationItem]),
    ),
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
})

/**
 * Goals section - renders goal summary cards for each goal in the plan
 * Filters goals based on query param: ?goalStatusTab=current shows ACTIVE, ?goalStatusTab=future shows FUTURE
 * Wrapped in an ordered list for numbered display
 */
export const goalsSection = TemplateWrapper({
  visibleWhen: Data('historic.goals').match(Condition.IsRequired()),
  template: '<ol class="goal-list govuk-list govuk-list--number">{{slot:items}}</ol>',
  slots: {
    items: [
      CollectionBlock({
        collection: Data('historic.goals')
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
                  '<li class="goal-list__item %2" id="goal-%1">%3{{slot:card}}</li>',
                  Item().path('uuid'),
                  when(
                    and(
                      Query('error').match(Condition.Equals('no-steps')),
                      Item().path('steps').pipe(Transformer.Array.Length()).match(Condition.Equals(0)),
                    ),
                  )
                    .then('govuk-form-group govuk-form-group--error')
                    .else(''),
                  when(
                    and(
                      Query('error').match(Condition.Equals('no-steps')),
                      Item().path('steps').pipe(Transformer.Array.Length()).match(Condition.Equals(0)),
                    ),
                  )
                    .then(
                      Format(
                        '<span class="govuk-error-message"><span class="govuk-visually-hidden">Error:</span>Add steps to \'%1\'</span>',
                        Item().path('title').pipe(Transformer.String.EscapeHtml()),
                      ),
                    )
                    .else(''),
                ),
                slots: {
                  card: [
                    TemplateWrapper({
                      // Before any agreement status exists, render the draft card variant.
                      visibleWhen: not(hasHistoricPostAgreementStatus),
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
                            actions: [],
                            isReadOnly: true,
                            index: Loop.Index0(),
                            ...buildMoveButtonProps(),
                          }),
                        ],
                      },
                    }),
                    TemplateWrapper({
                      // Once an agreement status exists (including "could not answer"), use the agreed variant.
                      visibleWhen: hasHistoricPostAgreementStatus,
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
                            actions: [],
                            isReadOnly: true,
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
  Data('historic.goals').each(Iterator.Some(Item().path('status').match(Condition.Equals('ACTIVE')))),
)

export const blankPlanOverviewContentReadOnly = HtmlBlock({
  visibleWhen: not(hideBlankPlanOverviewContent),
  content: Format(
    `<div id="blank-plan-content">
      <p class="govuk-body">%1 does not have any goals to work on now.</p>
    </div>`,
    CaseData.Forename,
  ),
})

export const futureGoalsContent = GovUKBody({
  visibleWhen: not(
    or(
      Query('goalStatusTab').not.match(Condition.Equals('future')),
      Data('historic.goals').each(Iterator.Some(Item().path('status').match(Condition.Equals('FUTURE')))),
    ),
  ),
  text: Format('%1 does not have any future goals in their plan.', CaseData.Forename),
  classes: 'govuk-!-display-none-print',
})
