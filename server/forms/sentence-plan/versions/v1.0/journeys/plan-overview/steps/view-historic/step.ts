import {
  Format,
  step,
  access,
  Query,
  redirect,
  Params,
  and,
  Data,
  Condition,
  Transformer,
} from '@ministryofjustice/hmpps-forge/core/authoring'
import {
  blankPlanOverviewContentReadOnly,
  futureGoalsContent,
  goalsSection,
  planLastUpdatedMessage,
  planAgreedMessage,
  planCreatedMessage,
  subNavigation,
  notificationBanners,
} from './fields'
import { SentencePlanAuditEvent, SentencePlanEffects } from '../../../../../../effects'
import { CaseData } from '../../../../constants'
import { isOasysAccess } from '../../../../guards'

export const viewHistoricStep = step({
  path: '/view-historic/:timestamp',
  title: 'View historic version',
  view: {
    locals: {
      hidePreviousVersions: true,
      hideNavigation: true,
      hideFooter: true,
      disableHeaderLink: true,
      headerPageHeading: Format(`%1's plan`, CaseData.Forename),
      currentTab: Query('goalStatusTab'),
      buttons: {
        showReturnToOasysButton: and(isOasysAccess, Data('navigationReferrer').not.match(Condition.IsRequired())),
        showCreateGoalButton: false,
        showAgreePlanButton: false,
      },
      hasPlanOverviewErrors: false,
      alert: {
        title: 'Plan version date',
        message: Format(
          'This version is from %1',
          Params('timestamp').pipe(Transformer.String.ToTimestampDate(), Transformer.Date.Format('Do MMMM YYYY')),
        ),
      },
    },
  },
  reachability: { entryWhen: true },
  blocks: [
    planLastUpdatedMessage,
    planAgreedMessage,
    planCreatedMessage,
    notificationBanners,
    subNavigation,
    goalsSection,
    blankPlanOverviewContentReadOnly,
    futureGoalsContent,
  ],
  onAccess: [
    access({
      effects: [
        SentencePlanEffects.loadPlanTimeline(),
        SentencePlanEffects.loadHistoricPlan(),
        SentencePlanEffects.derivePlanLastUpdatedForHistoric(),
        SentencePlanEffects.deriveGoalStatusInformation(),
      ],
      next: [
        redirect({
          when: Query('goalStatusTab').not.match(Condition.Array.IsIn(['current', 'future', 'achieved', 'removed'])),
          goto: Format('view-historic/%1?goalStatusTab=current', Params('timestamp')),
        }),
      ],
    }),
    // Audited after the tab redirect so a request without a tab is only recorded once, on the redirected page.
    access({
      effects: [
        SentencePlanEffects.sendAuditEvent(SentencePlanAuditEvent.VIEW_HISTORIC_PLAN, {
          planVersionTimestamp: Params('timestamp'),
        }),
      ],
    }),
  ],
})
