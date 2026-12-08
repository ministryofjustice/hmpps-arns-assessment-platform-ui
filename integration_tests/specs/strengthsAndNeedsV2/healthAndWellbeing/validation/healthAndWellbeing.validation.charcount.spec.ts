import { Step } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/health-wellbeing/constants/step'
import { CommonOption } from '@server/forms/strengths-and-needs/versions/v2.0/constants/commonOption'
import { Option } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/health-wellbeing/constants/option'
import { Question } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/health-wellbeing/constants/question'
import HealthAndWellbeingPage from 'pages/strengthsAndNeedsV2/healthAndWellbeingPage'
import { expect } from '@playwright/test'
import { expectTheLimitsOnThePage } from '../../characterCounts'
import { test } from '../../fixtures'
import { changeOptions, health } from '../../sanUtils'

/**
 * Some health and wellbeing fields have character limits. These tests exercise the page to reveal the character
 * count fields, then check each one holds to its limit: one character over fails validation, exactly the limit
 * passes.
 */

const answers = [
  { question: Question.health_wellbeing_physical_health_condition, value: CommonOption.yes },
  { question: Question.health_wellbeing_physical_health_condition_yes_details, value: 'Some details' },
  { question: Question.health_wellbeing_any_mental_health_conditions, value: CommonOption.yes },
  { question: Question.health_wellbeing_mental_health_condition, value: Option.yes_ongoing_severe },
  { question: Question.health_wellbeing_mental_health_condition_yes_ongoing_severe_details, value: 'Some details' },
  { question: Question.health_wellbeing_psychiatric_treatment, value: CommonOption.yes },
  { question: Question.health_wellbeing_learning_difficulties, value: Option.yes_significant_difficulties },
  {
    question: Question.health_wellbeing_learning_difficulties_yes_significant_difficulties_details,
    value: 'Some details',
  },
  { question: Question.health_wellbeing_coping_day_to_day_life, value: CommonOption.yes },
  { question: Question.health_wellbeing_gambling, value: Option.yes_their_gambling },
  { question: Question.health_wellbeing_gambling_yes_their_gambling_details, value: 'Some details' },
  { question: Question.health_wellbeing_attitude_towards_self, value: Option.positive },
  { question: Question.health_wellbeing_self_harmed, value: CommonOption.yes },
  { question: Question.health_wellbeing_self_harmed_yes_details, value: 'Some details' },
  { question: Question.health_wellbeing_attempted_suicide_or_suicidal_thoughts, value: CommonOption.yes },
  { question: Question.health_wellbeing_attempted_suicide_or_suicidal_thoughts_yes_details, value: 'Some details' },
  { question: Question.health_wellbeing_changes, value: CommonOption.made_changes },
  { question: Question.health_wellbeing_changes_made_changes_details, value: 'Some details' },
  {
    question: Question.health_wellbeing_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.yes,
  },
  {
    question: Question.health_wellbeing_practitioner_analysis_strengths_or_protective_factors_yes_details,
    value: 'Some details',
  },
  { question: Question.health_wellbeing_practitioner_analysis_risk_of_serious_harm, value: CommonOption.yes },
  { question: Question.health_wellbeing_practitioner_analysis_risk_of_serious_harm_yes_details, value: 'Some details' },
  { question: Question.health_wellbeing_practitioner_analysis_risk_of_reoffending, value: CommonOption.yes },
  { question: Question.health_wellbeing_practitioner_analysis_risk_of_reoffending_yes_details, value: 'Some details' },
]

const userSubmittedSteps = [
  Step.health_wellbeing_status.code,
  Step.health_wellbeing_details.code,
  Step.health_wellbeing_want_to_make_changes.code,
]

const mentalHealthConditionOptions = [Option.yes_ongoing_severe, Option.yes_ongoing, Option.yes_in_the_past]

const learningDifficultiesOptions = [Option.yes_significant_difficulties, Option.yes_some_difficulties]

const gamblingOptions = [Option.yes_their_gambling, Option.yes_someone_elses_gambling, CommonOption.unknown]

const expectDetailsLimit = async (page: HealthAndWellbeingPage['page'], code: string, limit: number) => {
  await expect(page.locator('[data-maxlength]').filter({ has: page.locator(`#${code}`) })).toHaveAttribute(
    'data-maxlength',
    String(limit),
  )
}

const expectDetailsLimitOf2000 = (page: HealthAndWellbeingPage['page'], code: string) =>
  expectDetailsLimit(page, code, 2000)

test.describe('Health and wellbeing character counts', () => {
  // a test per option, because each one reveals its own details field
  for (const option of [Option.yes_ongoing_severe, Option.yes_ongoing, Option.yes_in_the_past]) {
    test(`health-wellbeing: physical health condition, and mental health condition ${option}`, async ({
      page,
      openSection,
    }) => {
      const section = await openSection(health, answers, userSubmittedSteps)
      const healthPage = new HealthAndWellbeingPage(page)
      const { questions } = healthPage
      await page.goto(`${section}/${Step.health_wellbeing_status.path}`)

      await questions.health_wellbeing_physical_health_condition.option(CommonOption.yes).check()

      await expectDetailsLimitOf2000(page, Question.health_wellbeing_physical_health_condition_yes_details)
      await expectTheLimitsOnThePage(healthPage)
    })
  }

  // prescribed medication for physical and mental conditions is always shown on this page
  test('health-wellbeing-details: neurodiverse conditions, self harm, suicidal thoughts and positive factors', async ({
    page,
    openSection,
  }) => {
    const section = await openSection(health, answers, userSubmittedSteps)
    const healthPage = new HealthAndWellbeingPage(page)
    const { questions } = healthPage
    await page.goto(`${section}/${Step.health_wellbeing_details.path}`)

    await questions.health_wellbeing_self_harmed.option(CommonOption.yes).check()
    await questions.health_wellbeing_attempted_suicide_or_suicidal_thoughts.option(CommonOption.yes).check()

    await expect(page.locator(`label[for="${Question.health_wellbeing_self_harmed_yes_details}"]`)).toHaveText(
      'Give details (optional)',
    )
    await expect(
      page.locator(`label[for="${Question.health_wellbeing_attempted_suicide_or_suicidal_thoughts_yes_details}"]`),
    ).toHaveText('Give details (optional)')
    await expectDetailsLimitOf2000(
      page,
      Question.health_wellbeing_learning_difficulties_yes_significant_difficulties_details,
    )
    await expectDetailsLimitOf2000(page, Question.health_wellbeing_coping_day_to_day_life_no_details)
    await expectDetailsLimitOf2000(page, Question.health_wellbeing_gambling_yes_their_gambling_details)
    await expectDetailsLimitOf2000(page, Question.health_wellbeing_self_harmed_yes_details)
    await expectDetailsLimitOf2000(page, Question.health_wellbeing_attempted_suicide_or_suicidal_thoughts_yes_details)
    await expectTheLimitsOnThePage(healthPage)
  })

  for (const option of mentalHealthConditionOptions) {
    test(`health-wellbeing-details: describe mental health conditions ${option}`, async ({ page, openSection }) => {
      const section = await openSection(health, answers, userSubmittedSteps)
      const healthPage = new HealthAndWellbeingPage(page)
      const { questions } = healthPage
      await page.goto(`${section}/${Step.health_wellbeing_details.path}`)

      await questions.health_wellbeing_mental_health_condition.option(option).check()

      const detailsCode = {
        [Option.yes_ongoing_severe]: Question.health_wellbeing_mental_health_condition_yes_ongoing_severe_details,
        [Option.yes_ongoing]: Question.health_wellbeing_mental_health_condition_yes_ongoing_details,
        [Option.yes_in_the_past]: Question.health_wellbeing_mental_health_condition_yes_in_the_past_details,
      }[option]
      await expectDetailsLimitOf2000(page, detailsCode)
      await expectTheLimitsOnThePage(healthPage)
    })
  }

  for (const option of learningDifficultiesOptions) {
    test(`health-wellbeing-details: learning difficulties ${option}`, async ({ page, openSection }) => {
      const section = await openSection(health, answers, userSubmittedSteps)
      const healthPage = new HealthAndWellbeingPage(page)
      const { questions } = healthPage
      await page.goto(`${section}/${Step.health_wellbeing_details.path}`)

      await questions.health_wellbeing_learning_difficulties.option(option).check()

      const detailsCode = {
        [Option.yes_significant_difficulties]:
          Question.health_wellbeing_learning_difficulties_yes_significant_difficulties_details,
        [Option.yes_some_difficulties]: Question.health_wellbeing_learning_difficulties_yes_some_difficulties_details,
      }[option]
      await expectDetailsLimitOf2000(page, detailsCode)
      await expectTheLimitsOnThePage(healthPage)
    })
  }

  for (const option of gamblingOptions) {
    test(`health-wellbeing-details: gambling ${option}`, async ({ page, openSection }) => {
      const section = await openSection(health, answers, userSubmittedSteps)
      const healthPage = new HealthAndWellbeingPage(page)
      const { questions } = healthPage
      await page.goto(`${section}/${Step.health_wellbeing_details.path}`)

      await questions.health_wellbeing_gambling.option(option).check()

      const detailsCode = {
        [Option.yes_their_gambling]: Question.health_wellbeing_gambling_yes_their_gambling_details,
        [Option.yes_someone_elses_gambling]: Question.health_wellbeing_gambling_yes_someone_elses_gambling_details,
        [CommonOption.unknown]: Question.health_wellbeing_gambling_unknown_details,
      }[option]
      await expectDetailsLimitOf2000(page, detailsCode)
      await expectTheLimitsOnThePage(healthPage)
    })
  }

  for (const [option, detailsCode] of [
    [Option.yes_some_difficulties, Question.health_wellbeing_coping_day_to_day_life_some_difficulties_details],
    [CommonOption.no, Question.health_wellbeing_coping_day_to_day_life_no_details],
  ] as const) {
    test(`health-wellbeing-details: coping day-to-day ${option}`, async ({ page, openSection }) => {
      const section = await openSection(health, answers, userSubmittedSteps)
      const healthPage = new HealthAndWellbeingPage(page)
      await page.goto(`${section}/${Step.health_wellbeing_details.path}`)

      await healthPage.questions.health_wellbeing_coping_day_to_day_life.option(option).check()

      await expectDetailsLimitOf2000(page, detailsCode)
      await expectTheLimitsOnThePage(healthPage)
    })
  }

  for (const option of changeOptions) {
    test(`health-wellbeing-details: wants to make changes ${option}`, async ({ page, openSection }) => {
      const section = await openSection(health, answers, userSubmittedSteps)
      const healthPage = new HealthAndWellbeingPage(page)
      const { questions } = healthPage
      await page.goto(`${section}/${Step.health_wellbeing_want_to_make_changes.path}`)

      await questions.health_wellbeing_changes.option(option).check()

      await expectTheLimitsOnThePage(healthPage)
    })
  }

  for (const answer of [CommonOption.yes, CommonOption.no]) {
    test(`health-wellbeing-summary: practitioner analysis ${answer}`, async ({ page, openSection }) => {
      const section = await openSection(health, answers, userSubmittedSteps)
      const healthPage = new HealthAndWellbeingPage(page)
      const { questions } = healthPage
      await page.goto(`${section}/${Step.health_wellbeing_summary.path}#practitioner-analysis`)

      await questions.health_wellbeing_practitioner_analysis_strengths_or_protective_factors.option(answer).check()
      await questions.health_wellbeing_practitioner_analysis_risk_of_serious_harm.option(answer).check()
      await questions.health_wellbeing_practitioner_analysis_risk_of_reoffending.option(answer).check()

      await expectDetailsLimit(
        page,
        answer === CommonOption.yes
          ? Question.health_wellbeing_practitioner_analysis_risk_of_reoffending_yes_details
          : Question.health_wellbeing_practitioner_analysis_risk_of_reoffending_no_details,
        1425,
      )
      await expectTheLimitsOnThePage(healthPage, { save: healthPage.markComplete })
    })
  }
})
