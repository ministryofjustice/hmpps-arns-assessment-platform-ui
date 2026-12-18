import { expect } from '@playwright/test'
import { CommonOption } from '@server/forms/strengths-and-needs/versions/v2.0/constants/commonOption'
import { Option } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/employment-and-education/constants/option'
import { Question } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/employment-and-education/constants/question'
import { Step } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/employment-and-education/constants/step'
import EmploymentAndEducationPage from 'pages/strengthsAndNeedsV2/employmentAndEducationPage'
import type { AnswerConfig } from '../../../builders/types'
import type { StrengthsAndNeedsBuilderFactory } from '../../../builders/StrengthsAndNeedsBuilder'
import { test, TargetService } from '../../../support/fixtures'
import type { CreateSessionOptions, SessionFixture } from '../../../support/fixtures'

const employmentDetailsAnswers: AnswerConfig[] = [
  { question: Question.community_employment_status, value: Option.employed_or_self_employed },
  { question: Question.community_employment_history, value: CommonOption.unknown },
  { question: Question.community_employment_other_responsibilities, value: [CommonOption.none] },
  { question: Question.education_academic_professional_vocational_qualifications, value: CommonOption.no },
  { question: Question.education_transferable_skills, value: CommonOption.no },
  { question: Question.education_difficulties, value: [CommonOption.none] },
]

const detailsAndDifficultySteps = [Step.employment_status.code, Step.employment_education_details.code]

const goToStep = async (
  page,
  createSession: (options: CreateSessionOptions) => Promise<SessionFixture>,
  strengthsAndNeedsBuilder: StrengthsAndNeedsBuilderFactory,
  baseURL: string,
  {
    stepPath,
    expectedHeading,
    answers,
    submittedSteps = [],
  }: {
    stepPath: string
    expectedHeading: string
    answers: AnswerConfig[]
    submittedSteps?: string[]
  },
): Promise<EmploymentAndEducationPage> => {
  const { handoverLink, sanAssessmentId } = await createSession({
    targetService: TargetService.STRENGTHS_AND_NEEDS,
  })

  await strengthsAndNeedsBuilder
    .extend(sanAssessmentId, 'v2.0')
    .withAnswers(answers)
    .withUserSubmittedSteps(submittedSteps)
    .save()

  await EmploymentAndEducationPage.navigateTo(page, handoverLink, baseURL, sanAssessmentId, stepPath)
  return EmploymentAndEducationPage.verifyOnPage(page, expectedHeading)
}

test.describe('Redirection', () => {
  test.describe('complete journeys', () => {
    test('employed or self-employed completes every step including education difficulties', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const employmentAndEducationPage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.employment_status.path,
        expectedHeading: 'current employment status',
        answers: [],
      })
      await employmentAndEducationPage.questions.community_employment_status
        .option(Option.employed_or_self_employed)
        .check()
      await employmentAndEducationPage.saveAndContinue.click()
      await expect(page).toHaveURL(new RegExp(Step.employment_education_details.path))

      const detailsPage = await EmploymentAndEducationPage.verifyOnPage(page, 'employment history')
      await detailsPage.questions.community_employment_history.option(Option.stable).check()
      await detailsPage
        .question(Question.community_employment_history_stable_details)
        .input.fill('Continuous work in administration.')
      await detailsPage.questions.community_employment_other_responsibilities.option(Option.carer).check()
      await detailsPage
        .question(Question.community_employment_other_responsibilities_carer_details)
        .input.fill('Caring for a family member.')
      await detailsPage.questions.education_academic_professional_vocational_qualifications
        .option(CommonOption.yes)
        .check()
      await detailsPage
        .question(Question.education_academic_professional_vocational_qualifications_details).input.fill('Level 3 qualification.')
      await detailsPage.questions.education_transferable_skills.option(CommonOption.yes).check()
      await detailsPage
        .question(Question.education_transferable_skills_yes_details).input.fill('Communication and organisation skills.')
      await detailsPage.questions.education_difficulties.option(Option.reading).check()
      await detailsPage.questions.education_difficulties.option(Option.writing).check()
      await detailsPage.saveAndContinue.click()
      await expect(page).toHaveURL(new RegExp(Step.education_difficulties.path))

      const difficultiesPage = await EmploymentAndEducationPage.verifyOnPage(page, 'How much support does')
      await difficultiesPage.questions.education_difficulties_reading_severity
        .option(Option.some_difficulties)
        .check()
      await difficultiesPage.questions.education_difficulties_writing_severity
        .option(Option.significant_difficulties)
        .check()
      await difficultiesPage.saveAndContinue.click()
      await expect(page).toHaveURL(new RegExp(Step.employment_changes.path))

      const changesPage = await EmploymentAndEducationPage.verifyOnPage(page, 'their employment and education')
      await changesPage.questions.employment_education_changes.option(CommonOption.made_changes).check()
      await changesPage
        .question(Question.employment_changes_made_changes_details)
        .input.fill('Started a new job and wants to maintain it.')
      await changesPage.saveAndContinue.click()
      await expect(page).toHaveURL(new RegExp(Step.employment_education_summary.path))

      const summaryPage = await EmploymentAndEducationPage.verifyOnPage(page, 'Summary')
      await summaryPage.goToPractitionerAnalysis.click()

      const analysisPage = await EmploymentAndEducationPage.verifyOnPage(page, 'strengths or protective factors')
      await analysisPage.questions.employment_education_practitioner_analysis_strengths_or_protective_factors
        .option(CommonOption.yes)
        .check()
      await analysisPage
        .question(Question.employment_education_practitioner_analysis_strengths_or_protective_factors_yes_details).input.fill('Strong family support and transferable skills.')
      await analysisPage.questions.employment_education_practitioner_analysis_risk_of_serious_harm
        .option(CommonOption.no)
        .check()
      await analysisPage.questions.employment_education_practitioner_analysis_risk_of_reoffending
        .option(CommonOption.no)
        .check()
      await analysisPage.markComplete.click()
      await expect(page).toHaveURL(new RegExp(Step.employment_education_analysis.path))
      await expect(analysisPage.complete).toBeVisible()
    })

    const notWorkingStatuses = [
      {
        status: Option.unemployed,
        everHadJobQuestion: Question.ever_had_a_job_unemployed,
      },
      {
        status: Option.currently_unavailable_for_work,
        everHadJobQuestion: Question.ever_had_a_job_unavailable,
      },
    ]

    for (const { status, everHadJobQuestion } of notWorkingStatuses) {
      for (const everHadJob of [CommonOption.yes, CommonOption.no]) {
        test(`${status} with ever had a job ${everHadJob} completes the journey`, async ({
          page,
          createSession,
          strengthsAndNeedsBuilder,
          baseURL,
        }) => {
          const everHadJobPage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
            stepPath: Step.community_ever_had_a_job.path,
            expectedHeading: 'ever had a job',
            answers: [
              { question: Question.community_employment_status, value: status },
              { question: everHadJobQuestion, value: everHadJob },
            ],
            submittedSteps: [Step.employment_status.code],
          })
          await everHadJobPage.question(everHadJobQuestion).option(everHadJob).check()
          await everHadJobPage.saveAndContinue.click()
          await expect(page).toHaveURL(new RegExp(Step.employment_education_details.path))

          const hasPreviousEmployment = everHadJob === CommonOption.yes
          const detailsHeading = hasPreviousEmployment ? 'employment history' : 'day-to-day commitments'
          const detailsPage = await EmploymentAndEducationPage.verifyOnPage(page, detailsHeading)

          if (hasPreviousEmployment) {
            await detailsPage.questions.community_employment_history.option(Option.periods_of_instability).check()
            await detailsPage
              .question(Question.community_employment_history_periods_of_instability_details)
              .input.fill('Regularly changes temporary jobs.')
          }

          await detailsPage.questions.community_employment_other_responsibilities.option(CommonOption.none).check()
          await detailsPage.questions.education_academic_professional_vocational_qualifications
            .option(CommonOption.no)
            .check()
          await detailsPage.questions.education_transferable_skills.option(CommonOption.no).check()
          await detailsPage.questions.education_difficulties.option(CommonOption.none).check()
          await detailsPage.saveAndContinue.click()
          await expect(page).toHaveURL(new RegExp(Step.employment_changes.path))

          const changesPage = await EmploymentAndEducationPage.verifyOnPage(page, 'their employment and education')
          await changesPage.questions.employment_education_changes
            .option(CommonOption.needs_help_to_make_changes)
            .check()
          await changesPage
            .question(Question.employment_changes_needs_help_to_make_changes_details).input.fill('Would benefit from help finding suitable work.')
          await changesPage.saveAndContinue.click()
          await expect(page).toHaveURL(new RegExp(Step.employment_education_summary.path))

          const summaryPage = await EmploymentAndEducationPage.verifyOnPage(page, 'Summary')
          await summaryPage.goToPractitionerAnalysis.click()

          const analysisPage = await EmploymentAndEducationPage.verifyOnPage(page, 'strengths or protective factors')
          await analysisPage.questions.employment_education_practitioner_analysis_strengths_or_protective_factors
            .option(CommonOption.no)
            .check()
          await analysisPage
            .question(Question.employment_education_practitioner_analysis_strengths_or_protective_factors_no_details).input.fill('No clear strengths or protective factors identified.')
          await analysisPage.questions.employment_education_practitioner_analysis_risk_of_serious_harm
            .option(CommonOption.no)
            .check()
          await analysisPage.questions.employment_education_practitioner_analysis_risk_of_reoffending
            .option(CommonOption.no)
            .check()
          await analysisPage.markComplete.click()
          await expect(page).toHaveURL(new RegExp(Step.employment_education_analysis.path))
          await expect(analysisPage.complete).toBeVisible()
        })
      }
    }
  })

  test.describe('employment-status page', () => {
    const destinations = [
      { status: Option.employed_or_self_employed, nextStep: Step.employment_education_details.path },
      { status: Option.retired, nextStep: Step.employment_education_details.path },
      { status: Option.currently_unavailable_for_work, nextStep: Step.community_ever_had_a_job.path },
      { status: Option.unemployed, nextStep: Step.community_ever_had_a_job.path },
    ]

    for (const { status, nextStep } of destinations) {
      test(`save and continue routes ${status} to ${nextStep}`, async ({
        page,
        createSession,
        strengthsAndNeedsBuilder,
        baseURL,
      }) => {
        const employmentAndEducationPage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
          stepPath: Step.employment_status.path,
          expectedHeading: 'current employment status',
          answers: [{ question: Question.community_employment_status, value: status }],
        })
        await employmentAndEducationPage.saveAndContinue.click()
        await expect(page).toHaveURL(new RegExp(nextStep))
      })
    }
  })

  test.describe('community-ever-had-a-job page', () => {
    test('save and continue routes to employment details', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const employmentAndEducationPage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.community_ever_had_a_job.path,
        expectedHeading: 'ever had a job',
        answers: [
          { question: Question.community_employment_status, value: Option.unemployed },
          { question: Question.ever_had_a_job_unemployed, value: CommonOption.yes },
        ],
        submittedSteps: [Step.employment_status.code, Step.community_ever_had_a_job.code],
      })
      await employmentAndEducationPage.saveAndContinue.click()
      await expect(page).toHaveURL(new RegExp(Step.employment_education_details.path))
    })

    test('back link returns to employment status', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const employmentAndEducationPage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.community_ever_had_a_job.path,
        expectedHeading: 'ever had a job',
        answers: [
          { question: Question.community_employment_status, value: Option.unemployed },
          { question: Question.ever_had_a_job_unemployed, value: CommonOption.yes },
        ],
        submittedSteps: [Step.employment_status.code, Step.community_ever_had_a_job.code],
      })
      await employmentAndEducationPage.backLink.click()
      await expect(page).toHaveURL(new RegExp(Step.employment_status.path))
    })
  })

  test.describe('employment-education-details page', () => {
    test('save and continue skips education difficulties when none are selected', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const employmentAndEducationPage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.employment_education_details.path,
        expectedHeading: 'employment history',
        answers: employmentDetailsAnswers,
        submittedSteps: detailsAndDifficultySteps,
      })
      await employmentAndEducationPage.saveAndContinue.click()
      await expect(page).toHaveURL(new RegExp(Step.employment_changes.path))
    })

    test('save and continue routes to education difficulties when they are selected', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const answers = employmentDetailsAnswers.map(answer =>
        answer.question === Question.education_difficulties ? { ...answer, value: [Option.reading] } : answer,
      )
      const employmentAndEducationPage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.employment_education_details.path,
        expectedHeading: 'employment history',
        answers,
        submittedSteps: detailsAndDifficultySteps,
      })
      await employmentAndEducationPage.saveAndContinue.click()
      await expect(page).toHaveURL(new RegExp(Step.education_difficulties.path))
    })

    test('back link returns to employment status', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const employmentAndEducationPage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.employment_education_details.path,
        expectedHeading: 'employment history',
        answers: employmentDetailsAnswers,
        submittedSteps: detailsAndDifficultySteps,
      })
      await employmentAndEducationPage.backLink.click()
      await expect(page).toHaveURL(new RegExp(Step.employment_status.path))
    })
  })

  test.describe('education-difficulties page', () => {
    test('save and continue routes to employment changes', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const answers: AnswerConfig[] = [
        ...employmentDetailsAnswers.filter(answer => answer.question !== Question.education_difficulties),
        { question: Question.education_difficulties, value: [Option.reading] },
        { question: Question.education_difficulties_reading_severity, value: Option.some_difficulties },
      ]
      const employmentAndEducationPage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.education_difficulties.path,
        expectedHeading: 'support does',
        answers,
        submittedSteps: [...detailsAndDifficultySteps, Step.education_difficulties.code],
      })
      await employmentAndEducationPage.saveAndContinue.click()
      await expect(page).toHaveURL(new RegExp(Step.employment_changes.path))
    })

    test('back link returns to employment details', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const answers: AnswerConfig[] = [
        ...employmentDetailsAnswers.filter(answer => answer.question !== Question.education_difficulties),
        { question: Question.education_difficulties, value: [Option.reading] },
        { question: Question.education_difficulties_reading_severity, value: Option.some_difficulties },
      ]
      const employmentAndEducationPage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.education_difficulties.path,
        expectedHeading: 'support does',
        answers,
        submittedSteps: [...detailsAndDifficultySteps, Step.education_difficulties.code],
      })
      await employmentAndEducationPage.backLink.click()
      await expect(page).toHaveURL(new RegExp(Step.employment_education_details.path))
    })
  })

  test.describe('employment-changes page', () => {
    test('save and continue routes to the section summary', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const employmentAndEducationPage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.employment_changes.path,
        expectedHeading: 'their employment and education',
        answers: [
          ...employmentDetailsAnswers,
          { question: Question.employment_education_changes, value: CommonOption.made_changes },
        ],
        submittedSteps: [...detailsAndDifficultySteps, Step.employment_changes.code],
      })
      await employmentAndEducationPage.saveAndContinue.click()
      await expect(page).toHaveURL(new RegExp(Step.employment_education_summary.path))
    })

    test('back link returns to employment details when no difficulties are selected', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const employmentAndEducationPage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.employment_changes.path,
        expectedHeading: 'their employment and education',
        answers: employmentDetailsAnswers,
        submittedSteps: [...detailsAndDifficultySteps, Step.employment_changes.code],
      })
      await employmentAndEducationPage.backLink.click()
      await expect(page).toHaveURL(new RegExp(Step.employment_education_details.path))
    })

    test('back link returns to education difficulties when selected', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const answers = employmentDetailsAnswers.map(answer =>
        answer.question === Question.education_difficulties ? { ...answer, value: [Option.reading] } : answer,
      )
      const employmentAndEducationPage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.employment_changes.path,
        expectedHeading: 'their employment and education',
        answers,
        submittedSteps: [...detailsAndDifficultySteps, Step.employment_changes.code],
      })
      await employmentAndEducationPage.backLink.click()
      await expect(page).toHaveURL(new RegExp(Step.education_difficulties.path))
    })
  })
})
