import { CommonOption } from '@server/forms/strengths-and-needs/versions/v2.0/constants/commonOption'
import { Option } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/health-wellbeing/constants/option'
import { Question } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/health-wellbeing/constants/question'
import { expect } from '@playwright/test'
import HealthAndWellbeingPage from 'pages/strengthsAndNeedsV2/healthAndWellbeingPage'
import { Step } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/health-wellbeing/constants/step'
import { test, TargetService } from '../../../support/fixtures'
import { buildPageTitle, sanPageTitles } from '../sanUtils'

test.describe('Questions', () => {
  test('shows physical health and mental health', async ({
    page,
    createSession,
    strengthsAndNeedsBuilder,
    baseURL,
  }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })
    await strengthsAndNeedsBuilder.fresh().save()

    await HealthAndWellbeingPage.navigateTo(page, handoverLink, baseURL, sanAssessmentId)

    const healthAndWellbeingPage = await HealthAndWellbeingPage.verifyOnPage(
      page,
      'Does Test have any physical health conditions?',
    )

    await expect(page).toHaveTitle(buildPageTitle(sanPageTitles.healthAndWellbeing))

    await expect(healthAndWellbeingPage.mainForm).toMatchAriaSnapshot(`
        - group "Does Test have any physical health conditions?":
          - text: Does Test have any physical health conditions?
          - radio "Yes"
          - text: "Yes"
          - radio "No"
          - text: "No"
          - radio "Unknown"
          - text: Unknown
        - group "Does Test have any mental health conditions?":
          - text: Does Test have any mental health conditions? Include diagnosed and self-reported mental health conditions.
          - radio "Yes"
          - text: "Yes"
          - radio "No"
          - text: "No"
          - radio "Unknown"
          - text: Unknown
        - button "Save and continue"
    `)
  })

  test('shows physical mental health questions', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })
    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId).withAnswers([
        { question: Question.health_wellbeing_physical_health_condition, value: CommonOption.yes },
        { question: Question.health_wellbeing_physical_health_condition_yes_details, value: '' },
        { question: Question.health_wellbeing_mental_health_condition, value: CommonOption.yes },
      ])
      .withUserSubmittedSteps([Step.health_wellbeing_status.code, Step.health_wellbeing_details.code])
      .save()

    await HealthAndWellbeingPage.navigateTo(
      page,
      handoverLink,
      baseURL,
      sanAssessmentId,
      Step.health_wellbeing_details.path,
    )

    const healthAndWellbeingPage = await HealthAndWellbeingPage.verifyOnPage(
      page,
      "How would you describe Test's mental health conditions?",
    )

    await expect(healthAndWellbeingPage.mainForm).toMatchAriaSnapshot(`
      - group "How would you describe Test's mental health conditions?":
        - text: How would you describe Test's mental health conditions?
        - radio "Ongoing and diagnosed, with documented evidence of significant impact"
        - text: Ongoing and diagnosed, with documented evidence of significant impact
        - radio "Ongoing and diagnosed, without documented evidence of significant impact"
        - text: Ongoing and diagnosed, without documented evidence of significant impact
        - radio "In the past and diagnosed or documented"
        - text: In the past and diagnosed or documented
        - radio "Undiagnosed, self reported or waiting for a consultation"
        - text: Undiagnosed, self reported or waiting for a consultation
      - group "Is Test currently having, or waiting for, psychiatric treatment?":
        - text: Is Test currently having, or waiting for, psychiatric treatment?
        - radio "Yes"
        - text: "Yes"
        - radio "No"
        - text: "No"
        - radio "Unknown"
        - text: Unknown
      - group "Does Test have any conditions that affect how they learn, understand or process information?":
        - text: Does Test have any conditions that affect how they learn, understand or process information? This includes learning disabilities, learning difficulties, neurodivergent conditions (such as ADHD, autism or dyslexia), acquired brain injury and other illnesses affecting the brain.
        - radio "Yes, significantly impacted"
        - text: Yes, significantly impacted
        - radio "Yes, somewhat impacted"
        - text: Yes, somewhat impacted
        - radio "No"
        - text: "No"
        - radio "Unknown"
        - text: Unknown
      - group "Is Test able to cope with day-to-day life?":
        - text: Is Test able to cope with day-to-day life?
        - radio "Yes, able to cope well"
        - text: Yes, able to cope well Their day-to-day life is not significantly affected by stress, worries or emotional difficulties.
        - radio "Has some difficulties coping"
        - text: Has some difficulties coping Their day-to-day life is sometimes affected by stress, worries or emotional difficulties.
        - radio "Not able to cope"
        - text: Not able to cope Their day-to-day life is significantly affected by stress, worries or emotional difficulties.
      - group "Is Test affected by gambling?":
        - text: Is Test affected by gambling?
        - paragraph: Consider any impact on their health, wellbeing, relationships, finances or day-to-day life.
        - paragraph: Select all that apply.
        - checkbox "Yes, their own gambling"
        - text: Yes, their own gambling
        - checkbox "Yes, someone else’s gambling"
        - text: Yes, someone else’s gambling
        - checkbox "No, not affected by gambling"
        - text: No, not affected by gambling
        - checkbox "Unknown"
        - text: Unknown
      - group "How would you describe how Test sees themselves?":
        - text: How would you describe how Test sees themselves?
        - radio "Generally positive and realistic"
        - text: Generally positive and realistic Reasonably happy with themselves and their self-image is based on normal social values.
        - radio "Some negative or unhealthy views of themselves"
        - text: Some negative or unhealthy views of themselves Dislikes or would like to change some parts of themselves or gets some self-worth from unhealthy or antisocial values.
        - radio "Negative or unrealistic"
        - text: Negative or unrealistic Has a very negative view of themselves, a view of themselves that is not based on reality or an inflated self-worth based on unhealthy or antisocial values.
      - group "Has Test ever self-harmed?":
        - text: Has Test ever self-harmed? Consider what factors or circumstances are associated and if it’s recurring.
        - radio "Yes"
        - text: "Yes"
        - radio "No"
        - text: "No"
      - group "Has Test ever attempted suicide or had suicidal thoughts?":
        - text: Has Test ever attempted suicide or had suicidal thoughts? Consider what factors or circumstances are associated and if it’s recurring.
        - radio "Yes"
        - text: "Yes"
        - radio "No"
        - text: "No"
      - button "Save and continue"
    `)
  })

  test('shows optional details only for the first three mental health condition options', async ({
    page,
    createSession,
    strengthsAndNeedsBuilder,
    baseURL,
  }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })
    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId)
      .withAnswers([
        { question: Question.health_wellbeing_physical_health_condition, value: CommonOption.no },
        { question: Question.health_wellbeing_mental_health_condition, value: CommonOption.yes },
      ])
      .withUserSubmittedSteps([Step.health_wellbeing_status.code, Step.health_wellbeing_details.code])
      .save()

    await HealthAndWellbeingPage.navigateTo(
      page,
      handoverLink,
      baseURL,
      sanAssessmentId,
      Step.health_wellbeing_details.path,
    )

    const healthAndWellbeingPage = new HealthAndWellbeingPage(page)
    const detailsByOption = [
      {
        option: Option.yes_ongoing_severe,
        detailsCode: Question.health_wellbeing_mental_health_condition_yes_ongoing_severe_details,
      },
      {
        option: Option.yes_ongoing,
        detailsCode: Question.health_wellbeing_mental_health_condition_yes_ongoing_details,
      },
      {
        option: Option.yes_in_the_past,
        detailsCode: Question.health_wellbeing_mental_health_condition_yes_in_the_past_details,
      },
    ] as const

    const verifyDetailsForOption = async ({ option, detailsCode }: (typeof detailsByOption)[number]) => {
      await healthAndWellbeingPage.questions.health_wellbeing_mental_health_condition_description.option(option).check()

      const detailsField = page.locator(`#${detailsCode}`)
      await expect(detailsField).toBeVisible()
      await expect(page.locator(`label[for="${detailsCode}"]`)).toHaveText('Give details (optional)')
      await expect(page.locator(`#${detailsCode}-hint`)).toHaveText(
        'Include details of the condition, duration and any prescribed medication or treatment.',
      )
      await expect(page.locator('[data-maxlength]').filter({ has: detailsField })).toHaveAttribute(
        'data-maxlength',
        '2000',
      )
    }

    await detailsByOption.reduce(
      (sequence, details) => sequence.then(() => verifyDetailsForOption(details)),
      Promise.resolve(),
    )

    await healthAndWellbeingPage.questions.health_wellbeing_mental_health_condition_description
      .option(Option.undiagnosed)
      .check()
    await expect(
      page.locator(`#${Question.health_wellbeing_mental_health_condition_yes_ongoing_severe_details}`),
    ).toBeHidden()
    await expect(page.locator(`#${Question.health_wellbeing_mental_health_condition_yes_ongoing_details}`)).toBeHidden()
    await expect(
      page.locator(`#${Question.health_wellbeing_mental_health_condition_yes_in_the_past_details}`),
    ).toBeHidden()

    await expect(
      healthAndWellbeingPage.questions.health_wellbeing_mental_health_condition_description.option(CommonOption.no),
    ).toHaveCount(0)
  })

  test('shows no physical mental health questions', async ({
    page,
    createSession,
    strengthsAndNeedsBuilder,
    baseURL,
  }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })
    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId).withAnswers([
        { question: Question.health_wellbeing_physical_health_condition, value: CommonOption.no },
        { question: Question.health_wellbeing_mental_health_condition, value: CommonOption.no },
      ])
      .withUserSubmittedSteps([Step.health_wellbeing_status.code, Step.health_wellbeing_details.code])
      .save()

    await HealthAndWellbeingPage.navigateTo(
      page,
      handoverLink,
      baseURL,
      sanAssessmentId,
      Step.health_wellbeing_details.path,
    )

    const healthAndWellbeingPage = await HealthAndWellbeingPage.verifyOnPage(
      page,
      'Does Test have any conditions that affect how they learn, understand or process information?',
    )

    await expect(healthAndWellbeingPage.mainForm).toMatchAriaSnapshot(`
      - group "Does Test have any conditions that affect how they learn, understand or process information?"
      - group "Is Test able to cope with day-to-day life?"
      - group "Is Test affected by gambling?"
      - group "How would you describe how Test sees themselves?"
      - group "Has Test ever self-harmed?"
      - group "Has Test ever attempted suicide or had suicidal thoughts?"
      - button "Save and continue"
    `)
  })

  test('shows want to make changes questions', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })
    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId).withAnswers([
        { question: Question.health_wellbeing_physical_health_condition, value: CommonOption.yes },
        { question: Question.health_wellbeing_physical_health_condition_yes_details, value: 'Some details' },
        { question: Question.health_wellbeing_mental_health_condition, value: CommonOption.yes },
        { question: Question.health_wellbeing_mental_health_condition_description, value: Option.yes_ongoing_severe },
        {
          question: Question.health_wellbeing_mental_health_condition_yes_ongoing_severe_details,
          value: 'Some details',
        },
        { question: Question.health_wellbeing_psychiatric_treatment, value: CommonOption.yes },
        { question: Question.health_wellbeing_learning_difficulties, value: Option.yes_significant_difficulties },
        {
          question: Question.health_wellbeing_learning_difficulties_significantly_details,
          value: 'Some details',
        },
        { question: Question.health_wellbeing_coping_day_to_day_life, value: CommonOption.yes },
        { question: Question.health_wellbeing_gambling, value: Option.yes_their_gambling },
        { question: Question.health_wellbeing_gambling_yes_their_gambling_details, value: 'Some details' },
        { question: Question.health_wellbeing_attitude_towards_self, value: Option.positive },
        { question: Question.health_wellbeing_self_harmed, value: CommonOption.yes },
        { question: Question.health_wellbeing_self_harmed_yes_details, value: 'Some details' },
        { question: Question.health_wellbeing_attempted_suicide_or_suicidal_thoughts, value: CommonOption.yes },
        {
          question: Question.health_wellbeing_attempted_suicide_or_suicidal_thoughts_yes_details,
          value: 'Some details',
        },
      ])
      .withUserSubmittedSteps([Step.health_wellbeing_status.code, Step.health_wellbeing_details.code])
      .save()

    await HealthAndWellbeingPage.navigateTo(
      page,
      handoverLink,
      baseURL,
      sanAssessmentId,
      Step.health_wellbeing_want_to_make_changes.path,
    )

    const healthAndWellbeingPage = await HealthAndWellbeingPage.verifyOnPage(
      page,
      'Does Test want to make changes to their health and wellbeing?',
    )

    await expect(healthAndWellbeingPage.mainForm).toMatchAriaSnapshot(`
      - group "Does Test want to make changes to their health and wellbeing?":
        - text: Does Test want to make changes to their health and wellbeing? Test must answer this question.
        - radio "I have already made positive changes and want to maintain them"
        - text: I have already made positive changes and want to maintain them
        - radio "I am actively making changes"
        - text: I am actively making changes
        - radio "I want to make changes and know how to"
        - text: I want to make changes and know how to
        - radio "I want to make changes but need help"
        - text: I want to make changes but need help
        - radio "I am thinking about making changes"
        - text: I am thinking about making changes
        - radio "I do not want to make changes"
        - text: I do not want to make changes
        - radio "I do not want to answer"
        - text: I do not want to answer or
        - radio "Test is not present"
        - text: Test is not present
        - radio "Not applicable"
        - text: Not applicable
      - button "Save and continue"
    `)
  })
})
