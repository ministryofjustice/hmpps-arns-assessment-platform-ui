import {
  Format,
  step,
  access,
  submit,
  validation,
  Query,
  redirect,
  and,
  not,
  or,
  Post,
  Data,
  Item,
  Condition,
  Iterator,
  Transformer,
  when,
} from '@ministryofjustice/hmpps-forge/core/authoring'
import {
  blankPlanOverviewContent,
  blankPlanOverviewContentReadOnly,
  futureGoalsContent,
  goalsSection,
  planLastUpdatedMessage,
  lastUpdatedMessage,
  planAgreedMessage,
  planCreatedMessage,
  updateAgreementMessage,
  subNavigation,
  notificationBanners,
  planConfirmedMessage,
} from './fields'
import { SentencePlanAuditEvent, SentencePlanEffects } from '../../../../../../effects'
import { CaseData } from '../../../../constants'
import {
  hasAtLeastOneActiveGoal,
  hasPostAgreementStatus,
  isPlanAgreementUpdatesEnabled,
  isOasysAccess,
  isPrintAndShareEnabled,
  isReadOnlyAccess,
} from '../../../../guards'

/**
 * True when at least one goal appears in a tab a draft plan can show.
 * REMOVED is left out because the removed tab only appears after agreement.
 */
const hasGoalsInDisplayedTabs = Data('goals').each(
  Iterator.Some(
    Item()
      .path('status')
      .match(Condition.Array.IsIn(['ACTIVE', 'FUTURE', 'ACHIEVED'])),
  ),
)

/**
 * A draft plan with no goals on show has nothing to print, so the button is hidden.
 * Once the plan reaches a post-agreement status the button always shows.
 */
const showPrintAllGoalsButton = and(isPrintAndShareEnabled, or(hasPostAgreementStatus, hasGoalsInDisplayedTabs))

const canReconfirmPlan = and(isPlanAgreementUpdatesEnabled, hasPostAgreementStatus)

export const planStep = step({
  path: '/overview',
  title: 'Plan',
  code: 'plan-overview',
  view: {
    locals: {
      headerPageHeading: Format(`%1 plan`, CaseData.ForenamePossessive),
      currentTab: Query('goalStatusTab'),
      buttons: {
        showPrintAllGoalsButton,
        showCreateGoalButton: not(isReadOnlyAccess),
        // Draft plans can be confirmed; once agreed, the action becomes "Reconfirm plan" (behind the feature flag).
        showAgreePlanButton: and(or(not(hasPostAgreementStatus), canReconfirmPlan), not(isReadOnlyAccess)),
        isReconfirmPlan: canReconfirmPlan,
      },
      showReturnToOasys: isOasysAccess,
    },
  },
  validWhen: [
    validation({
      condition: hasAtLeastOneActiveGoal,
      message: when(isPlanAgreementUpdatesEnabled)
        .then('To confirm the plan, create a goal to work on now')
        .else('To agree the plan, create a goal to work on now'),
      details: { href: '#blank-plan-content' },
    }),
    Data('goals')
      .each(Iterator.Filter(Item().path('status').match(Condition.Equals('ACTIVE'))))
      .each(
        Iterator.Map(
          validation({
            condition: Item().path('steps').pipe(Transformer.Array.Length()).match(Condition.Number.GreaterThan(0)),
            message: Format("Add steps to '%1'", Item().path('title')),
            details: { href: Format('#goal-%1', Item().path('uuid')) },
          }),
        ),
      ),
  ],
  reachability: { entryWhen: true },
  blocks: [
    planLastUpdatedMessage,
    lastUpdatedMessage,
    planConfirmedMessage,
    planAgreedMessage,
    planCreatedMessage,
    updateAgreementMessage,
    notificationBanners,
    subNavigation,
    goalsSection,
    blankPlanOverviewContentReadOnly,
    blankPlanOverviewContent,
    futureGoalsContent,
  ],
  onAccess: [
    access({
      when: and(Query('goalUuid').match(Condition.IsRequired()), not(isReadOnlyAccess)),
      effects: [SentencePlanEffects.reorderGoal()],
      next: [
        redirect({ when: Query('status').match(Condition.Equals('FUTURE')), goto: 'overview?goalStatusTab=future' }),
        redirect({
          when: Query('status').match(Condition.Equals('ACHIEVED')),
          goto: 'overview?goalStatusTab=achieved',
        }),
        redirect({ when: Query('status').match(Condition.Equals('REMOVED')), goto: 'overview?goalStatusTab=removed' }),
        redirect({ goto: 'overview?goalStatusTab=current' }),
      ],
    }),
    access({
      effects: [
        SentencePlanEffects.loadPlanTimeline(),
        SentencePlanEffects.derivePlanLastUpdated(),
        SentencePlanEffects.deriveGoalStatusInformation(),
      ],
      next: [
        redirect({
          when: Query('goalStatusTab').not.match(Condition.Array.IsIn(['current', 'future', 'achieved', 'removed'])),
          goto: 'overview?goalStatusTab=current',
        }),
      ],
    }),
    // Audited after the tab redirect so a request without a tab is only recorded once, on the redirected page.
    // Load notification to final render req to ensure the redirect above doesn't consume and clear notification before it could be seen
    access({
      effects: [
        SentencePlanEffects.loadNotifications('plan-overview'),
        SentencePlanEffects.sendAuditEvent(SentencePlanAuditEvent.VIEW_PLAN_OVERVIEW, { tab: Query('goalStatusTab') }),
      ],
    }),
  ],
  onSubmission: [
    submit({
      when: Post('action').match(Condition.Equals('agree-plan')),
      validate: true,
      onValid: {
        next: [redirect({ when: canReconfirmPlan, goto: 'update-agree-plan' }), redirect({ goto: 'agree-plan' })],
      },
    }),
  ],
})
