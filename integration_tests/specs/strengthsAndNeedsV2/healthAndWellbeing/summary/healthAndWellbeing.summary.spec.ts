import { Option } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/health-wellbeing/constants/option'
import { Step } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/health-wellbeing/constants/step'
import { CommonOption } from '@server/forms/strengths-and-needs/versions/v2.0/constants/commonOption'
import { expect } from '@playwright/test'
import HealthAndWellbeingPage from 'pages/strengthsAndNeedsV2/healthAndWellbeingPage'
import { test, TargetService } from '../../../../support/fixtures'

const walkToHealthAndWellbeingSummary = async (
  page: Parameters<typeof HealthAndWellbeingPage.navigateTo>[0],
  handoverLink: string,
  baseURL: string,
  sanAssessmentId: string,
): Promise<HealthAndWellbeingPage> => {
  await HealthAndWellbeingPage.navigateTo(page, handoverLink, baseURL, sanAssessmentId)
  const healthAndWellbeingPage = new HealthAndWellbeingPage(page)

  await healthAndWellbeingPage.questions.health_wellbeing_physical_health_condition.option(CommonOption.no).check()
  await healthAndWellbeingPage.questions.health_wellbeing_any_mental_health_conditions.option(CommonOption.no).check()
  await healthAndWellbeingPage.saveAndContinue.click()
  await expect(page).toHaveURL(new RegExp(Step.health_wellbeing_details.path))

  await healthAndWellbeingPage.questions.health_wellbeing_learning_difficulties.option(CommonOption.no).check()
  await healthAndWellbeingPage.questions.health_wellbeing_coping_day_to_day_life.option(CommonOption.no).check()
  await healthAndWellbeingPage.questions.health_wellbeing_gambling.option(CommonOption.no).check()
  await healthAndWellbeingPage.questions.health_wellbeing_attitude_towards_self.option(Option.negative).check()
  await healthAndWellbeingPage.questions.health_wellbeing_self_harmed.option(CommonOption.no).check()
  await healthAndWellbeingPage.questions.health_wellbeing_attempted_suicide_or_suicidal_thoughts
    .option(CommonOption.no)
    .check()
  await healthAndWellbeingPage.saveAndContinue.click()
  await expect(page).toHaveURL(new RegExp(Step.health_wellbeing_want_to_make_changes.path))

  await healthAndWellbeingPage.questions.health_wellbeing_changes.option(CommonOption.not_present).check()
  await healthAndWellbeingPage.saveAndContinue.click()
  await expect(page).toHaveURL(new RegExp(Step.health_wellbeing_summary.path))

  return healthAndWellbeingPage
}

test.describe('Summary', () => {
  test('shows summary page', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })
    await strengthsAndNeedsBuilder.fresh().save()
    const healthAndWellbeingPage = await walkToHealthAndWellbeingSummary(page, handoverLink, baseURL, sanAssessmentId)

    await HealthAndWellbeingPage.verifyOnPage(page, 'Summary')
    await expect(healthAndWellbeingPage.summary).toMatchAriaSnapshot(`
      - tabpanel "Summary":
        - term: Does Test have any physical health conditions?
        - definition:
          - paragraph: "No"
        - definition:
          - link "Change Does Test have any physical health conditions?":
            - /url: health-wellbeing-status#health_wellbeing_physical_health_condition-question
        - term: Does Test have any mental health conditions?
        - definition:
          - paragraph: "No"
        - definition:
          - link "Change Does Test have any mental health conditions?":
            - /url: health-wellbeing-status#health_wellbeing_mental_health_condition-question
        - term: Does Test have any conditions that affect how they learn, understand or process information?
        - definition:
          - paragraph: "No"
        - definition:
          - link "Change Does Test have any conditions that affect how they learn, understand or process information?":
            - /url: health-wellbeing-details#health_wellbeing_learning_difficulties-question
        - term: Is Test able to cope with day-to-day life?
        - definition:
          - paragraph: Not able to cope
        - definition:
          - link "Change Is Test able to cope with day-to-day life?":
            - /url: health-wellbeing-details#health_wellbeing_coping_day_to_day_life-question
        - term: Is Test affected by gambling?
        - definition:
          - paragraph: No, not affected by gambling
        - definition:
          - link "Change Is Test affected by gambling?":
            - /url: health-wellbeing-details#health_wellbeing_gambling-question
        - term: How would you describe how Test sees themselves?
        - definition:
          - paragraph: Negative or unrealistic
        - definition:
          - link "Change How would you describe how Test sees themselves?":
            - /url: health-wellbeing-details#health_wellbeing_attitude_towards_self-question
        - term: Has Test ever self-harmed?
        - definition:
          - paragraph: "No"
        - definition:
          - link "Change Has Test ever self-harmed?":
            - /url: health-wellbeing-details#health_wellbeing_self_harmed-question
        - term: Has Test ever attempted suicide or had suicidal thoughts?
        - definition:
          - paragraph: "No"
        - definition:
          - link "Change Has Test ever attempted suicide or had suicidal thoughts?":
            - /url: health-wellbeing-details#health_wellbeing_attempted_suicide_or_suicidal_thoughts-question
        - term: Does Test want to make changes to their health and wellbeing?
        - definition:
          - paragraph: Test is not present
        - definition:
          - link "Change Does Test want to make changes to their health and wellbeing?":
            - /url: health-wellbeing-want-to-make-changes#health_wellbeing_changes-question
        - button "Go to practitioner analysis"
    `)
  })

  test('practitioner analysis', async ({ baseURL, page, createSession, strengthsAndNeedsBuilder }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
      subject: { gender: '1' },
    })
    await strengthsAndNeedsBuilder.fresh().save()
    const healthAndWellbeingPage = await walkToHealthAndWellbeingSummary(page, handoverLink, baseURL, sanAssessmentId)

    await healthAndWellbeingPage.goToPractitionerAnalysis.click()
    await expect(page.getByText('Are there any strengths or protective factors')).toBeVisible()
  })

  test('mark complete', async ({ baseURL, page, createSession, strengthsAndNeedsBuilder }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })
    await strengthsAndNeedsBuilder.fresh().save()
    const healthAndWellbeingPage = await walkToHealthAndWellbeingSummary(page, handoverLink, baseURL, sanAssessmentId)
    await healthAndWellbeingPage.goToPractitionerAnalysis.click()

    await healthAndWellbeingPage.questions.health_wellbeing_practitioner_analysis_strengths_or_protective_factors
      .option(CommonOption.no)
      .check()
    await healthAndWellbeingPage.questions.health_wellbeing_practitioner_analysis_risk_of_serious_harm
      .option(CommonOption.no)
      .check()
    await healthAndWellbeingPage.questions.health_wellbeing_practitioner_analysis_risk_of_reoffending
      .option(CommonOption.no)
      .check()
    await healthAndWellbeingPage.markComplete.click()
    await expect(healthAndWellbeingPage.complete).toBeVisible()
    expect(page.url()).toContain(Step.health_wellbeing_analysis.path)
  })
})
