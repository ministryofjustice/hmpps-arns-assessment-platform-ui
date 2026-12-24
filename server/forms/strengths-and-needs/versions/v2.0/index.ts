import {
  access,
  and,
  Condition,
  Data,
  journey,
  Params,
  Request,
  redirect,
  when,
} from '@ministryofjustice/hmpps-forge/core/authoring'
import { accommodationJourney } from './journeys/accommodation'
import { employmentJourney } from './journeys/employment-and-education'
import { financeJourney } from './journeys/finance'
import { drugUseJourney } from './journeys/drug-use'
import { alcoholUseJourney } from './journeys/alcohol-use'
import { StrengthsAndNeedsEffects } from '../../effects'
import { Section } from './constants/section'
import { basePath, formVersion } from './constants/formVersion'
import { commonContentFor } from './locales'
import { healthWellbeingJourney } from './journeys/health-wellbeing'
import { personalRelationshipsJourney } from './journeys/personal-relationships-and-community'
import { thinkingBehavioursAndAttitudesJourney } from './journeys/thinking-behaviours-and-attitudes'
import { isEditMode, isReadyForSmartSurvey, routeGuards, showPreviousVersionsLink, showReturnToOasys } from './guards'
import { offenceAnalysisJourney } from './journeys/offence-analysis'
import config from '../../../../config'
import { createPlatformPages, notAPlatformPage } from '../../../platform'
import { viewAllAnswersStep } from './steps/view-all-answers/step'
import { previousVersionsStep } from './steps/previous-versions/step'
import { createConfigStep } from '../createConfigStep'
import { formConfigsByVersion } from '../../constants/formConfigRegistry'
import { StrengthsAndNeedsTransformers } from '../../transformers'
import { createRoute } from '../../generators'
import { baseSanRoute } from './constants/path'
import { formRootPath, resumeUrlAppend } from '../../constants/common'

const feedbackUrl = config.privateBetaFeedbackUrl

/**
 * Strengths and Needs v2.0 Journey
 *
 * Contains all section journeys for the SAN assessment.
 * Sets the SAN template and section navigation for all child journeys.
 */
export const strengthsAndNeedsV2Journey = journey({
  code: 'strengths-and-needs-v2',
  title: commonContentFor('strengths_and_needs'),
  path: `/${formVersion}/:mode/:assessmentUuid/:versionUuid`,
  view: {
    template: 'strengths-and-needs/views/san-step',
    locals: {
      basePath: createRoute(baseSanRoute),
      assessmentVersionDate: Data('sessionDetails.assessmentVersion').pipe(
        StrengthsAndNeedsTransformers.FormatFullDateTime(),
      ),
      sectionNavItems: Object.values(Section).map(section => ({
        ...section,
        complete: Data(section.statusKey),
        text: commonContentFor(`sectionTitle.${section.code}`),
        // Override sideNavHref for read-only mode to point to analysis step
        sideNavHref: when(Params('mode').match(Condition.Equals('edit')))
          .then(createRoute([...baseSanRoute, section.sideNavHref], [{ name: 'resume', value: 'true' }]))
          .else(createRoute([...baseSanRoute, section.sideNavHref])),
      })),
      viewPreviousVersionsLink: createRoute([...baseSanRoute, 'previous-versions']),
      viewAllAnswersLink: createRoute([...baseSanRoute, 'view-all-answers']),
      showPreviousVersionsLink,
      buttons: {
        showReturnToOasysButton: showReturnToOasys,
      },
      feedbackUrl,
      sanSmartSurveyPopupCode: config.sanV1SmartSurveyPopupCode,
      isReadyForSmartSurvey,
      autosave: isEditMode, // Only enable autosave if we are in edit mode
      previousVersionDate: Data('previousVersionDate').pipe(StrengthsAndNeedsTransformers.FormatFullDateTime()),
    },
  },
  data: {
    formVersion,
  },
  onAccess: [
    // The URL mode and UUID must match the access
    ...routeGuards(),
    // Writes to the assessment, so only when the user is editing the current version
    access({
      when: isEditMode,
      effects: [StrengthsAndNeedsEffects.setRiskOfSexualHarm()],
    }),
    // Only redirect to privacy screen for non-read-only users who haven't accepted privacy
    access({
      when: and(notAPlatformPage, Data('privacyAccepted').not.match(Condition.Equals(true)), isEditMode),
      next: [redirect({ goto: `${formRootPath}/privacy` })],
    }),
    // Redirect to first page of v2 journey
    access({
      // a 5-slug path means we are not in a section e.g. /strengths-and-needs/v2.0/edit/<assessmentUuid>/current
      when: Request.Path().match(Condition.String.MatchesRegex('^/[^/]+/[^/]+/[^/]+/[^/]+/[^/]+$')),
      next: [redirect({ goto: `${Section.accommodation.sideNavHref}${resumeUrlAppend}` })],
    }),
  ],
  steps: [
    ...createPlatformPages({ baseUrl: basePath, feedbackUrl }),
    viewAllAnswersStep,
    previousVersionsStep,
    createConfigStep(formConfigsByVersion[formVersion]),
  ],
  children: [
    accommodationJourney,
    employmentJourney,
    financeJourney,
    drugUseJourney,
    alcoholUseJourney,
    healthWellbeingJourney,
    personalRelationshipsJourney,
    thinkingBehavioursAndAttitudesJourney,
    offenceAnalysisJourney,
  ],
})

export default strengthsAndNeedsV2Journey
