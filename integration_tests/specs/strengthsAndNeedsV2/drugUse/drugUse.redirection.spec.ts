import { CommonOption } from '@server/forms/strengths-and-needs/versions/v2.0/constants/commonOption'
import { Option } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/drug-use/constants/option'
import { Question } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/drug-use/constants/question'
import DrugUsePage from 'pages/strengthsAndNeedsV2/drugUsePage'
import { Step } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/drug-use/constants/step'
import { forDrug } from '@server/testutils/sanV2TestAnswers'
import { test, TargetService } from '../../../support/fixtures'

test.describe('Redirection', () => {

  const allAnswersHasInjectedDrug = [
    { question: Question.drug_use, value: CommonOption.yes },
    { question: Question.select_misused_drugs, value: [Option.amphetamines, Option.other_drug] },
    { question: Question.other_drug_name, value: 'Calpol' },
    { question: forDrug(Question.drug_last_used_value, Option.amphetamines), value: Option.last_six },
    { question: forDrug(Question.drug_last_used_value, Option.other_drug), value: Option.last_six },
    { question: forDrug(Question.how_often_used_last_six_months_value, Option.amphetamines), value: Option.daily },
    {
      question: forDrug(Question.how_often_used_last_six_months_details, Option.amphetamines),
      value: 'amphetamines usage details',
    },
    { question: forDrug(Question.how_often_used_last_six_months_value, Option.other_drug), value: Option.daily },
    {
      question: forDrug(Question.how_often_used_last_six_months_details, Option.other_drug),
      value: 'other drug usage details',
    },
    { question: Question.drugs_injected, value: [Option.amphetamines] },
    { question: forDrug(Question.drugs_injected_value, Option.amphetamines), value: Option.last_six },
    { question: Question.drugs_anything_helped_stop_or_reduce_use, value: CommonOption.yes },
    { question: Question.drugs_anything_helped_stop_or_reduce_use_yes_details, value: 'stop or reduce usage details' },
    { question: Question.drugs_practitioner_analysis_motivated_to_stop, value: Option.no_motivation },
    { question: Question.drug_use_changes, value: CommonOption.made_changes },
    { question: Question.drug_use_changes_made_changes_details, value: 'made changes details' },
  ]

  const allSubmittedStepsHasInjectedDrug = [
    Step.drug_use_status.code,
    Step.drug_use_types.code,
    Step.drug_use_last_used.code,
    Step.drug_use_details.code,
    Step.drug_use_last_injected.code,
    Step.drug_use_reduce_use.code,
  ]

  const allAnswersHasNotInjectedDrug = [
    { question: Question.drug_use, value: CommonOption.yes },
    { question: Question.select_misused_drugs, value: [Option.amphetamines, Option.other_drug] },
    { question: Question.other_drug_name, value: 'Calpol' },
    { question: forDrug(Question.drug_last_used_value, Option.amphetamines), value: Option.last_six },
    { question: forDrug(Question.drug_last_used_value, Option.other_drug), value: Option.last_six },
    { question: forDrug(Question.how_often_used_last_six_months_value, Option.amphetamines), value: Option.daily },
    {
      question: forDrug(Question.how_often_used_last_six_months_details, Option.amphetamines),
      value: 'amphetamines usage details',
    },
    { question: forDrug(Question.how_often_used_last_six_months_value, Option.other_drug), value: Option.daily },
    {
      question: forDrug(Question.how_often_used_last_six_months_details, Option.other_drug),
      value: 'other drug usage details',
    },
    { question: Question.drugs_injected, value: [CommonOption.none] },
    { question: Question.drugs_anything_helped_stop_or_reduce_use, value: CommonOption.yes },
    { question: Question.drugs_anything_helped_stop_or_reduce_use_yes_details, value: 'stop or reduce usage details' },
    { question: Question.drugs_practitioner_analysis_motivated_to_stop, value: Option.no_motivation },
    { question: Question.drug_use_changes, value: CommonOption.made_changes },
    { question: Question.drug_use_changes_made_changes_details, value: 'made changes details' },
  ]

  const allSubmittedStepsHasNotInjectedDrug = [
    Step.drug_use_status.code,
    Step.drug_use_types.code,
    Step.drug_use_last_used.code,
    Step.drug_use_details.code,
    Step.drug_use_reduce_use.code,
  ]

  const goToStep = async (
    page,
    createSession,
    strengthsAndNeedsBuilder,
    baseURL,
    {
      stepPath,
      expectedHeading,
      answers = allAnswersHasInjectedDrug,
      submittedSteps = allSubmittedStepsHasInjectedDrug,
    }: {
      stepPath?: string
      expectedHeading: string
      answers?: any
      submittedSteps?: string[]
    },
  ) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })

    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId, 'v2.0')
      .withAnswers(answers)
      .withUserSubmittedSteps(submittedSteps)
      .save()

    await DrugUsePage.navigateTo(page, handoverLink, baseURL, sanAssessmentId, stepPath)
    return DrugUsePage.verifyOnPage(page, expectedHeading)
  }

  test.describe('drug-use-status page-1', () => {
    test('save & continue - Yes, misused drugs - goto drug-use-types page-2', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const drugUsePage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.drug_use_status.path,
        expectedHeading: 'Has Test ever used illegal drugs or misused medication?',
      })
      await drugUsePage.saveAndContinue.click()
      await DrugUsePage.verifyOnPage(page, 'Which drugs has')
    })

    test('save & continue - No, never misused drugs - goto summary', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const drugUsePage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.drug_use_status.path,
        expectedHeading: 'Has Test ever used illegal drugs or misused medication?',
        answers: [{ question: Question.drug_use, value: CommonOption.no }],
        submittedSteps: [],
      })
      await drugUsePage.saveAndContinue.click()
      await DrugUsePage.verifyOnPage(page, 'Summary')
    })
  })

  test.describe('drug-use-types page-2', () => {
    test('save & continue - goto drug-use-last-used page-3', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const drugUsePage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.drug_use_types.path,
        expectedHeading: 'Which drugs has',
      })
      await drugUsePage.saveAndContinue.click()
      await DrugUsePage.verifyOnPage(page, 'last use these drugs')
    })

    test('back link - goto drug-use-status page-1', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const drugUsePage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.drug_use_types.path,
        expectedHeading: 'Which drugs has',
      })
      await drugUsePage.backLink.click()
      await DrugUsePage.verifyOnPage(page, 'Has Test ever used illegal drugs or misused medication?')
    })
  })

  test.describe('drug-use-last-used page-3', () => {
    test('save & continue - goto drug-use-details page-4', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const drugUsePage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.drug_use_last_used.path,
        expectedHeading: 'last use these drugs',
      })
      await drugUsePage.saveAndContinue.click()
      await DrugUsePage.verifyOnPage(page, 'Drug use background')
    })

    test('back link - goto drug-use-types page-2', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const drugUsePage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.drug_use_last_used.path,
        expectedHeading: 'last use these drugs',
      })
      await drugUsePage.backLink.click()
      await DrugUsePage.verifyOnPage(page, 'Which drugs has')
    })
  })

  test.describe('drug-use-details page-4', () => {
    test('save & continue - Has injected - goto drug-use-last-injected page-5', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const drugUsePage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.drug_use_details.path,
        expectedHeading: 'Drug use background',
      })
      await drugUsePage.saveAndContinue.click()
      await DrugUsePage.verifyOnPage(page, 'injected drugs')
    })

    test('save & continue - Has not injected - goto drug-use-reduce-use page-6', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const drugUsePage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.drug_use_details.path,
        expectedHeading: 'Drug use background',
        answers: allAnswersHasNotInjectedDrug,
        submittedSteps: allSubmittedStepsHasNotInjectedDrug,
      })
      await drugUsePage.saveAndContinue.click()
      await DrugUsePage.verifyOnPage(page, 'stop or reduce their drug use')
    })

    test('back link - goto drug-use-last-used page-3', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const drugUsePage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.drug_use_details.path,
        expectedHeading: 'Drug use background',
      })
      await drugUsePage.backLink.click()
      await DrugUsePage.verifyOnPage(page, 'last use these drugs')
    })
  })

  test.describe('drug-use-last-injected page-5', () => {
    test('save & continue - goto drug-use-reduce-use page-6', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const drugUsePage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.drug_use_last_injected.path,
        expectedHeading: 'injected drugs',
      })
      await drugUsePage.saveAndContinue.click()
      await DrugUsePage.verifyOnPage(page, 'stop or reduce their drug use')
    })

    test('back link - goto drug-use-details page-4', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const drugUsePage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.drug_use_last_injected.path,
        expectedHeading: 'injected drugs',
      })
      await drugUsePage.backLink.click()
      await DrugUsePage.verifyOnPage(page, 'Drug use background')
    })
  })

  test.describe('drug-use-reduce-use page-6', () => {
    test('save & continue - goto drug-use-change-use page-7', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const drugUsePage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.drug_use_reduce_use.path,
        expectedHeading: 'stop or reduce their drug use',
      })
      await drugUsePage.saveAndContinue.click()
      await DrugUsePage.verifyOnPage(page, 'want to make changes to their drug use')
    })

    test('back link - Has injected - goto drug-use-last-injected page-5', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const drugUsePage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.drug_use_reduce_use.path,
        expectedHeading: 'stop or reduce their drug use',
      })
      await drugUsePage.backLink.click()
      await DrugUsePage.verifyOnPage(page, 'injected drugs')
    })

    test('back link - Has not injected - goto drug-use-details page-4', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const drugUsePage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.drug_use_reduce_use.path,
        expectedHeading: 'stop or reduce their drug use',
        answers: allAnswersHasNotInjectedDrug,
        submittedSteps: allSubmittedStepsHasNotInjectedDrug,
      })
      await drugUsePage.backLink.click()
      await DrugUsePage.verifyOnPage(page, 'Drug use background')
    })
  })

  test.describe('drug-use-change-use page-7', () => {
    test('save & continue - goto summary', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
      const drugUsePage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.drug_use_change_use.path,
        expectedHeading: 'want to make changes to their drug use',
      })
      await drugUsePage.saveAndContinue.click()
      await DrugUsePage.verifyOnPage(page, 'Summary')
    })

    test('back link - goto drug-use-reduce-use page-6', async ({
      page,
      createSession,
      strengthsAndNeedsBuilder,
      baseURL,
    }) => {
      const drugUsePage = await goToStep(page, createSession, strengthsAndNeedsBuilder, baseURL, {
        stepPath: Step.drug_use_change_use.path,
        expectedHeading: 'want to make changes to their drug use',
      })
      await drugUsePage.backLink.click()
      await DrugUsePage.verifyOnPage(page, 'stop or reduce their drug use')
    })
  })
})
