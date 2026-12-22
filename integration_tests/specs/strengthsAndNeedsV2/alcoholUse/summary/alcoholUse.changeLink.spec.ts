import { CommonOption } from '@server/forms/strengths-and-needs/versions/v2.0/constants/commonOption'
import { Option } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/alcohol-use/constants/option'
import { Question } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/alcohol-use/constants/question'
import { expect } from '@playwright/test'
import { Step } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/alcohol-use/constants/step'
import { alcohol } from '../../sanUtils'
import {
  changeLink,
  expectChangeLinksListed,
  expectEachChangeLinkToLandOnItsQuestion,
  practitionerAnalysisTab,
  Scenario,
  summaryTab,
  withScenarioAdditions,
} from '../../changeLinkUtils'
import { test } from '../../fixtures'

/**
 * Alcohol use change links
 *
 *   1. Questions: for each branch of the section, every question change link followed
 *   2. Practitioner analysis: every practitioner analysis change link followed
 *   3. Summary: what the summary and analysis pages list
 *   4. Practitioner analysis tab and Read only mode: change link behaviour that is the
 *      same in every section.
 *
 * Branches: Having drunk alcohol in the last 3 months in order to cover every question
 */

const summaryPage = 'alcohol-use-summary'
const analysisPage = 'alcohol-use-analysis'

const fullyAnsweredCommunity: Scenario = {
  answers: [
    { question: Question.alcohol_current_issues, value: Option.significant },
    { question: Question.community_alcohol_evidence_of_excess_drinking, value: Option.yes_with_evidence },
    { question: Question.alcohol_past_issues, value: CommonOption.yes },
    { question: Question.alcohol_past_issues_yes_details, value: 'Some details' },
    { question: Question.alcohol_stopped_or_reduced, value: CommonOption.yes },
    { question: Question.alcohol_stopped_or_reduced_yes_details, value: 'Some details' },
    { question: Question.alcohol_use_changes, value: CommonOption.does_not_want_to_make_changes },
    { question: Question.alcohol_changes_does_not_want_to_make_changes_details, value: 'Some details' },
    { question: Question.alcohol_use_practitioner_analysis_strengths_or_protective_factors, value: CommonOption.no },
    {
      question: Question.alcohol_use_practitioner_analysis_strengths_or_protective_factors_no_details,
      value: 'Some details',
    },
    { question: Question.alcohol_use_practitioner_analysis_risk_of_serious_harm, value: CommonOption.yes },
    { question: Question.alcohol_use_practitioner_analysis_risk_of_serious_harm_yes_details, value: 'Some details' },
    { question: Question.alcohol_use_practitioner_analysis_risk_of_reoffending, value: CommonOption.yes },
    { question: Question.alcohol_use_practitioner_analysis_risk_of_reoffending_yes_details, value: 'Some details' },
  ],
  summaryChangeLinks: [
    changeLink(Step.alcohol_use_current_issues.path, Question.alcohol_current_issues),
    changeLink(
      Step.alcohol_use_excessive_drinking_past_issues.path,
      Question.community_alcohol_evidence_of_excess_drinking,
    ),
    changeLink(Step.alcohol_use_excessive_drinking_past_issues.path, Question.alcohol_past_issues),
    changeLink(Step.alcohol_use_stopped_or_reduced.path, Question.alcohol_stopped_or_reduced),
    changeLink(Step.alcohol_use_changes.path, Question.alcohol_use_changes),
  ],
  userSubmittedSteps: [
    Step.alcohol_use_current_issues.code,
    Step.alcohol_use_excessive_drinking_past_issues.code,
    Step.alcohol_use_stopped_or_reduced.code,
    Step.alcohol_use_changes.code,
    Step.alcohol_use_summary.code,
  ],
}

const fullyAnsweredCustody = withScenarioAdditions(fullyAnsweredCommunity, [
  {
    replaceQuestion: Question.community_alcohol_evidence_of_excess_drinking,
    answer: {
      question: Question.custody_alcohol_evidence_of_excess_drinking,
      value: Option.yes_with_evidence,
    },
    summaryChangeLink: changeLink(
      Step.alcohol_use_excessive_drinking_past_issues.path,
      Question.custody_alcohol_evidence_of_excess_drinking,
    ),
  },
])

const practitionerAnalysisChangeLinks = [
  changeLink(summaryPage, Question.alcohol_use_practitioner_analysis_strengths_or_protective_factors),
  changeLink(summaryPage, Question.alcohol_use_practitioner_analysis_risk_of_serious_harm),
  changeLink(summaryPage, Question.alcohol_use_practitioner_analysis_risk_of_reoffending),
]

const question = Question.alcohol_use_practitioner_analysis_risk_of_reoffending
const changeHref = `${summaryPage}#${question}-question`
const landedOnQuestion = new RegExp(`/${summaryPage}#${question}-question$`)

test.describe('Alcohol use change links', () => {
  test.describe('Questions', () => {
    test.describe('fully answered', () => {
      test('each change link lands on its question - community', async ({ page, openSection }) => {
        const section = await openSection(
          alcohol,
          fullyAnsweredCommunity.answers,
          fullyAnsweredCommunity.userSubmittedSteps,
        )

        await expectEachChangeLinkToLandOnItsQuestion(
          page,
          `${section}/${summaryPage}`,
          fullyAnsweredCommunity.summaryChangeLinks,
          summaryTab,
        )
      })
      test('each change link lands on its question - custody', async ({ page, openSection }) => {
        const section = await openSection(
          alcohol,
          fullyAnsweredCustody.answers,
          fullyAnsweredCustody.userSubmittedSteps,
          null,
          'CUSTODY',
        )

        await expectEachChangeLinkToLandOnItsQuestion(
          page,
          `${section}/${summaryPage}`,
          fullyAnsweredCustody.summaryChangeLinks,
          summaryTab,
        )
      })
    })
  })

  test.describe('Practitioner analysis', () => {
    test('each change link lands on its question', async ({ page, openSection }) => {
      const section = await openSection(
        alcohol,
        fullyAnsweredCommunity.answers,
        fullyAnsweredCommunity.userSubmittedSteps,
      )

      await expectEachChangeLinkToLandOnItsQuestion(
        page,
        `${section}/${analysisPage}`,
        practitionerAnalysisChangeLinks,
        practitionerAnalysisTab,
      )
    })
  })

  test.describe('Summary', () => {
    test.describe('fully answered', () => {
      test('the summary and analysis pages list every change link', async ({ page, openSection }) => {
        const section = await openSection(
          alcohol,
          fullyAnsweredCommunity.answers,
          fullyAnsweredCommunity.userSubmittedSteps,
        )

        await expectChangeLinksListed(
          page,
          `${section}/${summaryPage}`,
          fullyAnsweredCommunity.summaryChangeLinks,
          summaryTab,
        )
        await expectChangeLinksListed(
          page,
          `${section}/${analysisPage}`,
          fullyAnsweredCommunity.summaryChangeLinks,
          summaryTab,
        )
        await expectChangeLinksListed(
          page,
          `${section}/${analysisPage}`,
          practitionerAnalysisChangeLinks,
          practitionerAnalysisTab,
        )
      })
    })
  })

  test.describe('Practitioner analysis tab', () => {
    test('a link into the tab survives switching tabs and going Back and Forward', async ({ page, openSection }) => {
      const section = await openSection(
        alcohol,
        fullyAnsweredCommunity.answers,
        fullyAnsweredCommunity.userSubmittedSteps,
      )
      const firstInput = page.locator(`#${question}-question input`).first()

      await page.goto(`${section}/${analysisPage}`)
      await page.getByRole('tab', { name: practitionerAnalysisTab }).click()
      await page.locator(`main a[href="${changeHref}"]`).click()
      await expect(page).toHaveURL(landedOnQuestion)
      await expect(firstInput).toBeFocused()

      // Switching tabs works as normal from there...
      await page.getByRole('tab', { name: 'Summary' }).click()
      await expect(page.locator('#summary')).toBeVisible()
      await page.getByRole('tab', { name: practitionerAnalysisTab }).click()
      await expect(page.locator('#practitioner-analysis')).toBeVisible()

      // ...and going Back to the question reopens its tab and lands on it again.
      await page.goBack()
      await expect(page.locator('#summary')).toBeVisible()
      await page.goBack()
      await expect(page).toHaveURL(landedOnQuestion)
      await expect(page.locator('#practitioner-analysis')).toBeVisible()
      await expect(firstInput).toBeFocused()

      // Landing on the question added no history entry of its own.
      await page.goBack()
      await expect(page).toHaveURL(new RegExp(`/${analysisPage}#practitioner-analysis$`))
      await page.goForward()
      await expect(page.locator('#practitioner-analysis')).toBeVisible()
      await expect(firstInput).toBeFocused()
    })
  })

  test.describe('Read only mode', () => {
    test('no change links are shown', async ({ page, openSection }) => {
      const section = await openSection(
        alcohol,
        fullyAnsweredCommunity.answers,
        fullyAnsweredCommunity.userSubmittedSteps,
      )

      await page.goto(`${section.replace('/edit/', '/view/')}/${analysisPage}`)

      await expect(page.locator('#summary')).toBeVisible()
      await expect(page.getByRole('link', { name: /^Change\b/ })).toHaveCount(0)
    })
  })
})
