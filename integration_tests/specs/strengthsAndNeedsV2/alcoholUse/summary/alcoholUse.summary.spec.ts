import { Option } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/alcohol-use/constants/option'
import { Question } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/alcohol-use/constants/question'
import { CommonOption } from '@server/forms/strengths-and-needs/versions/v2.0/constants/commonOption'
import { expect } from '@playwright/test'
import AlcoholUsePage from 'pages/strengthsAndNeedsV2/alcoholUsePage'
import { Step } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/alcohol-use/constants/step'
import { test, TargetService } from '../../../../support/fixtures'
import { Scenario, withScenarioAdditions } from '../../changeLinkUtils'

const fullyAnsweredCommunity: Scenario = {
  answers: [
    { question: Question.alcohol_current_issues, value: Option.significant },
    { question: Question.community_alcohol_evidence_of_excess_drinking, value: Option.yes_with_some_evidence },
    { question: Question.alcohol_past_issues, value: CommonOption.yes },
    { question: Question.alcohol_past_issues_yes_details, value: 'Had issues a few years ago' },
    { question: Question.alcohol_stopped_or_reduced, value: CommonOption.yes },
    { question: Question.alcohol_stopped_or_reduced_yes_details, value: 'Cut down last year' },
    { question: Question.alcohol_use_changes, value: CommonOption.made_changes },
    { question: Question.alcohol_changes_made_changes_details, value: 'Stopped drinking spirits' },
  ],
  userSubmittedSteps: [
    Step.alcohol_use_current_issues.code,
    Step.alcohol_use_excessive_drinking_past_issues.code,
    Step.alcohol_use_stopped_or_reduced.code,
    Step.alcohol_use_changes.code,
    Step.alcohol_use_summary.code,
  ],
  summaryChangeLinks: [],
  collections: [],
}

const fullyAnsweredCustody = withScenarioAdditions(fullyAnsweredCommunity, [
  {
    replaceQuestion: Question.community_alcohol_evidence_of_excess_drinking,
    answer: {
      question: Question.custody_alcohol_evidence_of_excess_drinking,
      value: Option.yes_with_some_evidence,
    },
  },
])

const summarySnapshot = ({ custody = false } = {}) => `
      - tabpanel "Summary":
        - term: Is there evidence that Test has had any issues with alcohol in the last 6 months?
        - definition:
          - paragraph: Yes, significant issues
        - definition:
          - link "Change Is there evidence that Test has had any issues with alcohol in the last 6 months?":
            - /url: alcohol-use-current-issues#alcohol_current_issues-question
            ${
              custody
                ? `
        - term: Did Test show evidence of binge drinking or excessive alcohol use in the 6 months before custody?
        - definition:
          - paragraph: Yes, some evidence
        - definition:
          - link "Change Did Test show evidence of binge drinking or excessive alcohol use in the 6 months before custody?":
            - /url: alcohol-use-excessive-drinking-past-issues#custody_alcohol_evidence_of_excess_drinking-question`
                : `
        - term: Has Test shown evidence of binge drinking or excessive alcohol use in the last 6 months?
        - definition:
          - paragraph: Yes, some evidence
        - definition:
          - link "Change Has Test shown evidence of binge drinking or excessive alcohol use in the last 6 months?":
            - /url: alcohol-use-excessive-drinking-past-issues#community_alcohol_evidence_of_excess_drinking-question`
            }
        - term: Does Test have any past issues with alcohol?
        - definition:
          - paragraph: "Yes"
          - paragraph: Had issues a few years ago
        - definition:
          - link "Change Does Test have any past issues with alcohol?":
            - /url: alcohol-use-excessive-drinking-past-issues#alcohol_past_issues-question
        - term: Does anything help Test to stop or reduce drinking alcohol?
        - definition:
          - paragraph: "Yes"
          - paragraph: Cut down last year
        - definition:
          - link "Change Does anything help Test to stop or reduce drinking alcohol?":
            - /url: alcohol-use-stopped-or-reduced#alcohol_stopped_or_reduced-question
        - term: Does Test want to make changes to their alcohol use?
        - definition:
          - paragraph: I have already made positive changes and want to maintain them
          - paragraph: Stopped drinking spirits
        - definition:
          - link "Change Does Test want to make changes to their alcohol use?":
            - /url: alcohol-use-changes#alcohol_use_changes-question
        - button "Go to practitioner analysis"
    `

test.describe('Summary', () => {
  test('shows a fully-answered summary including the multi-select reasons and impact questions - community', async ({
    page,
    createSession,
    strengthsAndNeedsBuilder,
    baseURL,
  }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
      subject: { gender: '1' },
    })
    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId)
      .withAnswers(fullyAnsweredCommunity.answers)
      .withUserSubmittedSteps(fullyAnsweredCommunity.userSubmittedSteps)
      .save()

    await AlcoholUsePage.navigateTo(page, handoverLink, baseURL, sanAssessmentId, 'alcohol-use-summary')
    const alcoholUsePage = await AlcoholUsePage.verifyOnPage(page, 'Summary')

    await expect(alcoholUsePage.summary).toMatchAriaSnapshot(summarySnapshot())
  })

  test('shows a fully-answered summary including the multi-select reasons and impact questions - custody', async ({
    page,
    createSession,
    strengthsAndNeedsBuilder,
    assessmentBuilder,
    baseURL,
  }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
      subject: { gender: '1' },
    })
    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId)
      .withAnswers(fullyAnsweredCustody.answers)
      .withUserSubmittedSteps(fullyAnsweredCustody.userSubmittedSteps)
      .save()

    await assessmentBuilder
      .extend(sanAssessmentId)
      .withProperty('SAN_ASSESSMENT_TYPE', 'CUSTODY')
      .save()

    await AlcoholUsePage.navigateTo(page, handoverLink, baseURL, sanAssessmentId, 'alcohol-use-summary')
    const alcoholUsePage = await AlcoholUsePage.verifyOnPage(page, 'Summary')

    await expect(alcoholUsePage.summary).toMatchAriaSnapshot(summarySnapshot({ custody: true }))
  })

  test('practitioner analysis', async ({ baseURL, page, createSession, strengthsAndNeedsBuilder }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
      subject: { gender: '1' },
    })
    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId)
      .withAnswers(fullyAnsweredCommunity.answers)
      .withUserSubmittedSteps(fullyAnsweredCommunity.userSubmittedSteps)
      .save()

    await AlcoholUsePage.navigateTo(page, handoverLink, baseURL, sanAssessmentId, 'alcohol-use-summary')
    const alcoholUsePage = await AlcoholUsePage.verifyOnPage(page, 'Summary')

    await alcoholUsePage.goToPractitionerAnalysis.click()
    await expect(page.getByText('Are there any strengths or protective factors')).toBeVisible()
  })

  test('mark complete', async ({ baseURL, page, createSession, strengthsAndNeedsBuilder }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })
    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId)
      .withAnswers(fullyAnsweredCommunity.answers)
      .withUserSubmittedSteps(fullyAnsweredCommunity.userSubmittedSteps)
      .save()

    await AlcoholUsePage.navigateTo(page, handoverLink, baseURL, sanAssessmentId, 'alcohol-use-summary')

    const alcoholUsePage = await AlcoholUsePage.verifyOnPage(page, 'Summary')

    await alcoholUsePage.goToPractitionerAnalysis.click()

    await AlcoholUsePage.verifyOnPage(page, 'strengths or protective factors')

    await alcoholUsePage.questions.alcohol_use_practitioner_analysis_strengths_or_protective_factors
      .option(CommonOption.no)
      .click()
    await alcoholUsePage.questions.alcohol_use_practitioner_analysis_risk_of_serious_harm
      .option(CommonOption.no)
      .click()
    await alcoholUsePage.questions.alcohol_use_practitioner_analysis_risk_of_reoffending.option(CommonOption.no).click()

    await alcoholUsePage.markComplete.click()
    await expect(alcoholUsePage.complete).toBeVisible()
    expect(page.url()).toContain('alcohol-use-analysis')

    await expect(alcoholUsePage.practitionerAnalysis).toMatchAriaSnapshot(`
      - tabpanel "Practitioner analysis":
        - term: Are there any strengths or protective factors related to Test's alcohol use?
        - definition:
          - paragraph: "No"
        - definition:
          - link "Change Are there any strengths or protective factors related to Test's alcohol use?":
            - /url: alcohol-use-summary#alcohol_use_practitioner_analysis_strengths_or_protective_factors-question
        - term: Is Test's alcohol use linked to risk of serious harm?
        - definition:
          - paragraph: "No"
        - definition:
          - link "Change Is Test's alcohol use linked to risk of serious harm?":
            - /url: alcohol-use-summary#alcohol_use_practitioner_analysis_risk_of_serious_harm-question
        - term: Is Test's alcohol use linked to risk of reoffending?
        - definition:
          - paragraph: "No"
        - definition:
          - link "Change Is Test's alcohol use linked to risk of reoffending?":
            - /url: alcohol-use-summary#alcohol_use_practitioner_analysis_risk_of_reoffending-question
    `)
  })
})
