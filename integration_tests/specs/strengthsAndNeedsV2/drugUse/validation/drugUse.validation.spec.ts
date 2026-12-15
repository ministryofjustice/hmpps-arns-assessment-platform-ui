import { CommonOption } from '@server/forms/strengths-and-needs/versions/v2.0/constants/commonOption'
import { Option } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/drug-use/constants/option'
import { Question } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/drug-use/constants/question'
import { expect } from '@playwright/test'
import DrugUsePage from 'pages/strengthsAndNeedsV2/drugUsePage'
import { Step } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/drug-use/constants/step'
import { forDrug } from '@server/testutils/sanV2TestAnswers'
import { test, TargetService } from '../../../../support/fixtures'

test.describe('Validation', () => {
  test('validation drug-use-status', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
    const { handoverLink, sanAssessmentId } = await createSession({ targetService: TargetService.STRENGTHS_AND_NEEDS })
    await strengthsAndNeedsBuilder.extend(sanAssessmentId, 'v2.0').save()

    await DrugUsePage.navigateTo(page, handoverLink, baseURL, sanAssessmentId)
    const drugUsePage = await DrugUsePage.verifyOnPage(page, 'Has Test ever used illegal drugs or misused medication?')
    const { questions } = drugUsePage

    await drugUsePage.saveAndContinue.click()
    await expect(drugUsePage.alert).toMatchAriaSnapshot(`
      - alert:
        - heading "There is a problem" [level=2]
        - list:
          - listitem:
            - link "Select if they’ve ever used illegal drugs or misused medication":
              - /url: "#drug_use"
      `)
    await questions.drug_use.errorLink.click()
    await expect(questions.drug_use.input).toBeFocused()
  })

  test('validation drug-use-types', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })

    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId, 'v2.0')
      .withAnswers([{ question: Question.drug_use, value: CommonOption.yes }])
      .withUserSubmittedSteps([Step.drug_use_status.code])
      .save()

    await DrugUsePage.navigateTo(page, handoverLink, baseURL, sanAssessmentId, Step.drug_use_types.path)
    const drugUsePage = await DrugUsePage.verifyOnPage(page, 'Which drugs has')
    const { questions } = drugUsePage

    await drugUsePage.saveAndContinue.click()
    await expect(drugUsePage.alert).toMatchAriaSnapshot(`
      - alert:
        - heading "There is a problem" [level=2]
        - list:
          - listitem:
            - link "Select which drugs they’ve misused":
              - /url: "#select_misused_drugs"
      `)
    await questions.select_misused_drugs.errorLink.click()
    await expect(questions.select_misused_drugs.input).toBeFocused()
  })

  test('validation drug-use-last-used', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })

    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId, 'v2.0')
      .withAnswers([
        { question: Question.drug_use, value: CommonOption.yes },
        { question: Question.select_misused_drugs, value: [Option.cannabis] },
      ])
      .withUserSubmittedSteps([Step.drug_use_status.code, Step.drug_use_types.code])
      .save()

    await DrugUsePage.navigateTo(page, handoverLink, baseURL, sanAssessmentId, Step.drug_use_last_used.path)
    const drugUsePage = await DrugUsePage.verifyOnPage(page, 'last use these drugs')

    await drugUsePage.saveAndContinue.click()
    await expect(drugUsePage.alert).toMatchAriaSnapshot(`
      - alert:
        - heading "There is a problem" [level=2]
        - list:
          - listitem:
            - link "Select when they last used this drug":
              - /url: "#drug_last_used_cannabis"
      `)
    const lastUsed = drugUsePage.question(forDrug(Question.drug_last_used_value, Option.cannabis))
    await lastUsed.errorLink.click()
    await expect(lastUsed.input).toBeFocused()
  })

  test('validation drug-use-details', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })

    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId, 'v2.0')
      .withAnswers([
        { question: Question.drug_use, value: CommonOption.yes },
        { question: Question.select_misused_drugs, value: [Option.amphetamines] },
        { question: forDrug(Question.drug_last_used_value, Option.amphetamines), value: Option.last_six },
      ])
      .withUserSubmittedSteps([Step.drug_use_status.code, Step.drug_use_types.code, Step.drug_use_last_used.code])
      .save()

    await DrugUsePage.navigateTo(page, handoverLink, baseURL, sanAssessmentId, Step.drug_use_details.path)
    const drugUsePage = await DrugUsePage.verifyOnPage(page, 'How often was Test using this drug?')
    const { questions } = drugUsePage

    await drugUsePage.saveAndContinue.click()
    await expect(drugUsePage.alert).toMatchAriaSnapshot(`
    - alert:
      - heading "There is a problem" [level=2]
      - list:
        - listitem:
          - link "Select which drugs they’ve injected, or select 'None'":
            - /url: "#drugs_injected"
        - listitem:
          - link "Select how often they’re using this drug":
            - /url: "#how_often_used_last_six_months_amphetamines"
    `)

    await questions.drugs_injected.errorLink.click()
    await expect(questions.drugs_injected.input).toBeFocused()
    const howOftenUsed = drugUsePage.question(
      forDrug(Question.how_often_used_last_six_months_value, Option.amphetamines),
    )
    await howOftenUsed.errorLink.click()
    await expect(howOftenUsed.input).toBeFocused()
  })

  test('validation drug-use-last-injected', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })

    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId, 'v2.0')
      .withAnswers([
        { question: Question.drug_use, value: CommonOption.yes },
        { question: Question.select_misused_drugs, value: [Option.amphetamines] },
        { question: forDrug(Question.drug_last_used_value, Option.amphetamines), value: Option.last_six },
        { question: forDrug(Question.how_often_used_last_six_months_value, Option.amphetamines), value: Option.daily },
        {
          question: forDrug(Question.how_often_used_last_six_months_details, Option.amphetamines),
          value: 'amphetamines usage details',
        },
        { question: Question.drugs_injected, value: [Option.amphetamines] },
      ])
      .withUserSubmittedSteps([
        Step.drug_use_status.code,
        Step.drug_use_types.code,
        Step.drug_use_last_used.code,
        Step.drug_use_details.code,
      ])
      .save()

    await DrugUsePage.navigateTo(page, handoverLink, baseURL, sanAssessmentId, Step.drug_use_last_injected.path)
    const drugUsePage = await DrugUsePage.verifyOnPage(page, 'injected drugs')

    await drugUsePage.saveAndContinue.click()
    await expect(drugUsePage.alert).toMatchAriaSnapshot(`
    - alert:
      - heading "There is a problem" [level=2]
      - list:
        - listitem:
          - link "Select when they injected this drug":
            - /url: "#drugs_injected_amphetamines"
      `)
    const lastInjected = drugUsePage.question(forDrug(Question.drugs_injected_value, Option.amphetamines))
    await lastInjected.errorLink.click()
    await expect(lastInjected.input).toBeFocused()
  })

  test('validation drug-use-last-injected - INVALID - Injected drug used over 6 months ago, but last injected in last 6 months', async ({
    page,
    createSession,
    strengthsAndNeedsBuilder,
    baseURL,
  }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })

    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId, 'v2.0')
      .withAnswers([
        { question: Question.drug_use, value: CommonOption.yes },
        { question: Question.select_misused_drugs, value: [Option.amphetamines] },
        { question: forDrug(Question.drug_last_used_value, Option.amphetamines), value: Option.more_than_six },
        {
          question: forDrug(Question.how_often_not_used_last_six_months_value, Option.amphetamines),
          value: Option.daily,
        },
        {
          question: forDrug(Question.not_used_in_the_last_six_months_details, Option.amphetamines),
          value: 'amphetamines usage details',
        },
        { question: Question.drugs_injected, value: [Option.amphetamines] },
      ])
      .withUserSubmittedSteps([
        Step.drug_use_status.code,
        Step.drug_use_types.code,
        Step.drug_use_last_used.code,
        Step.drug_use_details.code,
      ])
      .save()

    await DrugUsePage.navigateTo(page, handoverLink, baseURL, sanAssessmentId, Step.drug_use_last_injected.path)
    const drugUsePage = await DrugUsePage.verifyOnPage(page, 'injected drugs')

    const lastInjected = drugUsePage.question(forDrug(Question.drugs_injected_value, Option.amphetamines))
    await lastInjected.option(Option.last_six).check()

    await drugUsePage.saveAndContinue.click()
    await expect(drugUsePage.alert).toMatchAriaSnapshot(`
      - alert:
        - heading "There is a problem" [level=2]
        - list:
          - listitem:
            - link "When Test last injected amphetamines must be more than 6 months ago, based on when you said they last used amphetamines.":
              - /url: "#drugs_injected_amphetamines"
      `)
    await lastInjected.errorLink.click()
    await expect(lastInjected.input).toBeFocused()
  })

  test('validation drug-use-last-injected - VALID - No injected drugs used over 6 months ago, but last injected in last 6 months', async ({
    page,
    createSession,
    strengthsAndNeedsBuilder,
    baseURL,
  }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })

    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId, 'v2.0')
      .withAnswers([
        { question: Question.drug_use, value: CommonOption.yes },
        { question: Question.select_misused_drugs, value: [Option.amphetamines, Option.heroin] },
        { question: forDrug(Question.drug_last_used_value, Option.amphetamines), value: Option.more_than_six },
        {
          question: forDrug(Question.how_often_not_used_last_six_months_value, Option.amphetamines),
          value: Option.daily,
        },
        {
          question: forDrug(Question.not_used_in_the_last_six_months_details, Option.amphetamines),
          value: 'amphetamines usage details',
        },
        { question: forDrug(Question.drug_last_used_value, Option.heroin), value: Option.last_six },
        { question: forDrug(Question.how_often_used_last_six_months_value, Option.heroin), value: Option.daily },
        {
          question: forDrug(Question.how_often_used_last_six_months_details, Option.heroin),
          value: 'heroin usage details',
        },
        { question: Question.drugs_injected, value: [Option.amphetamines, Option.heroin] },
      ])
      .withUserSubmittedSteps([
        Step.drug_use_status.code,
        Step.drug_use_types.code,
        Step.drug_use_last_used.code,
        Step.drug_use_details.code,
      ])
      .save()

    await DrugUsePage.navigateTo(page, handoverLink, baseURL, sanAssessmentId, Step.drug_use_last_injected.path)
    const drugUsePage = await DrugUsePage.verifyOnPage(page, 'injected drugs')

    const lastInjectedAmphetamines = drugUsePage.question(forDrug(Question.drugs_injected_value, Option.amphetamines))
    await lastInjectedAmphetamines.option(Option.more_than_six).check()

    const lastInjectedHeroin = drugUsePage.question(forDrug(Question.drugs_injected_value, Option.heroin))
    await lastInjectedHeroin.option(Option.last_six).check()
    await lastInjectedHeroin.option(Option.more_than_six).check()

    await drugUsePage.saveAndContinue.click()
    await DrugUsePage.verifyOnPage(page, 'stop or reduce their drug use')
  })

  test('validation drug-use-reduce-use', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })

    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId, 'v2.0')
      .withAnswers([
        { question: Question.drug_use, value: CommonOption.yes },
        { question: Question.select_misused_drugs, value: [Option.amphetamines] },
        { question: forDrug(Question.drug_last_used_value, Option.amphetamines), value: Option.last_six },
        { question: forDrug(Question.how_often_used_last_six_months_value, Option.amphetamines), value: Option.daily },
        {
          question: forDrug(Question.how_often_used_last_six_months_details, Option.amphetamines),
          value: 'amphetamines usage details',
        },
        { question: Question.drugs_injected, value: [Option.amphetamines] },
        { question: forDrug(Question.drugs_injected_value, Option.amphetamines), value: [Option.last_six] },
      ])
      .withUserSubmittedSteps([
        Step.drug_use_status.code,
        Step.drug_use_types.code,
        Step.drug_use_last_used.code,
        Step.drug_use_details.code,
        Step.drug_use_last_injected.code,
      ])
      .save()

    await DrugUsePage.navigateTo(page, handoverLink, baseURL, sanAssessmentId, Step.drug_use_reduce_use.path)
    const drugUsePage = await DrugUsePage.verifyOnPage(page, 'stop or reduce their drug use')
    const { questions } = drugUsePage

    await drugUsePage.saveAndContinue.click()
    await expect(drugUsePage.alert).toMatchAriaSnapshot(`
    - alert:
      - heading "There is a problem" [level=2]
      - list:
        - listitem:
          - link "Select if anything has helped them stop or reduce their drug use":
            - /url: "#drugs_anything_helped_stop_or_reduce_use"
        - listitem:
          - link "Select if they seem motivated to stop or reduce their drug use":
            - /url: "#drugs_practitioner_analysis_motivated_to_stop"
    `)

    await questions.drugs_anything_helped_stop_or_reduce_use.errorLink.click()
    await expect(questions.drugs_anything_helped_stop_or_reduce_use.input).toBeFocused()
    await questions.drugs_practitioner_analysis_motivated_to_stop.errorLink.click()
    await expect(questions.drugs_practitioner_analysis_motivated_to_stop.input).toBeFocused()

    await questions.drugs_anything_helped_stop_or_reduce_use.option(CommonOption.yes).check()
    await drugUsePage.saveAndContinue.click()
    await expect(drugUsePage.alert).toMatchAriaSnapshot(`
    - alert:
      - heading "There is a problem" [level=2]
      - list:
        - listitem:
          - link "Enter details on what has helped stop or reduce their drug use":
            - /url: "#drugs_anything_helped_stop_or_reduce_use_yes_details"
        - listitem:
          - link "Select if they seem motivated to stop or reduce their drug use":
            - /url: "#drugs_practitioner_analysis_motivated_to_stop"
    `)
    await questions.drugs_anything_helped_stop_or_reduce_use_yes_details.errorLink.click()
    await expect(questions.drugs_anything_helped_stop_or_reduce_use_yes_details.input).toBeFocused()
  })

  test('validation drug-use-change-use', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })

    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId, 'v2.0')
      .withAnswers([
        { question: Question.drug_use, value: CommonOption.yes },
        { question: Question.select_misused_drugs, value: [Option.amphetamines] },
        { question: forDrug(Question.drug_last_used_value, Option.amphetamines), value: Option.last_six },
        { question: forDrug(Question.how_often_used_last_six_months_value, Option.amphetamines), value: Option.daily },
        {
          question: forDrug(Question.how_often_used_last_six_months_details, Option.amphetamines),
          value: 'amphetamines usage details',
        },
        { question: Question.drugs_injected, value: [Option.amphetamines] },
        { question: forDrug(Question.drugs_injected_value, Option.amphetamines), value: [Option.last_six] },
        { question: Question.drugs_anything_helped_stop_or_reduce_use, value: CommonOption.yes },
        {
          question: Question.drugs_anything_helped_stop_or_reduce_use_yes_details,
          value: 'stop or reduce usage details',
        },
        { question: Question.drugs_practitioner_analysis_motivated_to_stop, value: Option.no_motivation },
      ])
      .withUserSubmittedSteps([
        Step.drug_use_status.code,
        Step.drug_use_types.code,
        Step.drug_use_last_used.code,
        Step.drug_use_details.code,
        Step.drug_use_last_injected.code,
        Step.drug_use_reduce_use.code,
      ])
      .save()

    await DrugUsePage.navigateTo(page, handoverLink, baseURL, sanAssessmentId, Step.drug_use_change_use.path)
    const drugUsePage = await DrugUsePage.verifyOnPage(page, 'want to make changes to their drug use')
    const { questions } = drugUsePage

    await drugUsePage.saveAndContinue.click()
    await expect(drugUsePage.alert).toMatchAriaSnapshot(`
      - alert:
        - heading "There is a problem" [level=2]
        - list:
          - listitem:
            - link "Select if they want to make changes to their drug use":
              - /url: "#drug_use_changes"
      `)
    await questions.drug_use_changes.errorLink.click()
    await expect(questions.drug_use_changes.input).toBeFocused()
  })
})
