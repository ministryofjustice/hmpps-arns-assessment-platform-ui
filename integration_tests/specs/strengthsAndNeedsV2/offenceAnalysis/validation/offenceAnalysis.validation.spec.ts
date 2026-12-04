import { CommonOption } from '@server/forms/strengths-and-needs/versions/v2.0/constants/commonOption'
import { Option } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/offence-analysis/constants/option'
import { Question } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/offence-analysis/constants/question'
import { expect } from '@playwright/test'
import OffenceAnalysisPage from 'pages/strengthsAndNeedsV2/offenceAnalysisPage'
import { Step } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/offence-analysis/constants/step'
import { test, TargetService } from '../../../../support/fixtures'

test.describe('Validation', () => {
  test('validation offences committed', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })
    await strengthsAndNeedsBuilder.fresh().save()

    await OffenceAnalysisPage.navigateTo(page, handoverLink, baseURL, sanAssessmentId)

    const offenceAnalysisPage = await OffenceAnalysisPage.verifyOnPage(page, 'Enter a brief description of')

    const { questions } = offenceAnalysisPage

    await offenceAnalysisPage.saveAndContinue.click()

    await expect(offenceAnalysisPage.alert).toMatchAriaSnapshot(`
      - alert:
        - heading "There is a problem" [level=2]
        - list:
          - /children: equal
          - listitem:
            - link "Enter details":
              - /url: "#offence_analysis_description_of_offence"
          - listitem:
            - link "Select if the offences had any of the elements":
              - /url: "#offence_analysis_elements"
          - listitem:
            - link "Enter details":
              - /url: "#offence_analysis_reason"
          - listitem:
            - link "Select if the offences involved any of the following motivations":
              - /url: "#offence_analysis_motivations"
          - listitem:
            - link "Select who the offences were committed against":
              - /url: "#offence_analysis_who_was_the_victim"
    `)

    // Two error links both read "Enter details", so each is found by the field it links to
    await questions.offence_analysis_description_of_offence.errorLink.click()
    await expect(questions.offence_analysis_description_of_offence.input).toBeFocused()
    await questions.offence_analysis_reason.errorLink.click()
    await expect(questions.offence_analysis_reason.input).toBeFocused()
    await questions.offence_analysis_elements.errorLink.click()
    await expect(questions.offence_analysis_elements.input).toBeFocused()
    await questions.offence_analysis_motivations.errorLink.click()
    await expect(questions.offence_analysis_motivations.input).toBeFocused()
    await questions.offence_analysis_who_was_the_victim.errorLink.click()
    await expect(questions.offence_analysis_who_was_the_victim.input).toBeFocused()
  })

  test('validation other options', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })
    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId).withAnswers([
        {
          question: Question.offence_analysis_description_of_offence,
          value: 'some details',
        },
        {
          question: Question.offence_analysis_elements,
          value: [CommonOption.none],
        },
        {
          question: Question.offence_analysis_reason,
          value: 'some details',
        },
        {
          question: Question.offence_analysis_who_was_the_victim,
          value: [CommonOption.other],
        },
        {
          question: Question.offence_analysis_motivations,
          value: [CommonOption.other],
        },
      ]).save()

    await OffenceAnalysisPage.navigateTo(page, handoverLink, baseURL, sanAssessmentId)

    const offenceAnalysisPage = await OffenceAnalysisPage.verifyOnPage(page, 'Enter a brief description of')

    const { questions } = offenceAnalysisPage

    await offenceAnalysisPage.saveAndContinue.click()

    await expect(offenceAnalysisPage.alert).toMatchAriaSnapshot(`
      - alert:
        - heading "There is a problem" [level=2]
        - list:
          - /children: equal
          - listitem:
            - link "Enter details":
              - /url: "#offence_analysis_motivations_other_details"
          - listitem:
            - link "Enter details":
              - /url: "#offence_analysis_who_was_the_victim_other_details"
    `)

    await questions.offence_analysis_motivations_other_details.errorLink.click()
    await expect(questions.offence_analysis_motivations_other_details.input).toBeFocused()
    await questions.offence_analysis_who_was_the_victim_other_details.errorLink.click()
    await expect(questions.offence_analysis_who_was_the_victim_other_details.input).toBeFocused()
  })

  test('validation victim', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })
    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId).withAnswers([
        {
          question: Question.offence_analysis_description_of_offence,
          value: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
        },
        {
          question: Question.offence_analysis_elements,
          value: [Option.arson],
        },
        {
          question: Question.offence_analysis_reason,
          value: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
        },
        {
          question: Question.offence_analysis_motivations,
          value: [Option.addictions_or_perceived_needs],
        },
        {
          question: Question.offence_analysis_who_was_the_victim,
          value: [Option.one_or_more_person],
        },
      ])
      .withUserSubmittedSteps([Step.offence_analysis.code])
      .save()

    await OffenceAnalysisPage.navigateTo(page, handoverLink, baseURL, sanAssessmentId, 'offence-analysis-victim/create')

    const offenceAnalysisPage = await OffenceAnalysisPage.verifyOnPage(page, 'Who is the victim')

    const { questions } = offenceAnalysisPage

    await offenceAnalysisPage.saveAndContinue.click()

    await expect(offenceAnalysisPage.alert).toMatchAriaSnapshot(`
      - alert:
        - heading "There is a problem" [level=2]
        - list:
          - /children: equal
          - listitem:
            - link "Select who the victim is":
              - /url: "#offence_analysis_victim_relationship"
          - listitem:
            - link "Select approximate age":
              - /url: "#offence_analysis_victim_age"
          - listitem:
            - link "Select sex":
              - /url: "#offence_analysis_victim_sex"
          - listitem:
            - link "Select the victim's race or ethnicity":
              - /url: "#offence_analysis_victim_race"
    `)

    await questions.offence_analysis_victim_relationship.errorLink.click()
    await expect(questions.offence_analysis_victim_relationship.input).toBeFocused()
    await questions.offence_analysis_victim_sex.errorLink.click()
    await expect(questions.offence_analysis_victim_sex.input).toBeFocused()
    await questions.offence_analysis_victim_age.errorLink.click()
    await expect(questions.offence_analysis_victim_age.input).toBeFocused()
    await questions.offence_analysis_victim_race.errorLink.click()
    await expect(questions.offence_analysis_victim_race.input).toBeFocused()
  })

  test('validation involved parties', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })
    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId)
      .withAnswers([
        { question: Question.offence_analysis_description_of_offence, value: 'Some details' },
        { question: Question.offence_analysis_elements, value: [Option.arson] },
        { question: Question.offence_analysis_reason, value: 'Some details' },
        { question: Question.offence_analysis_motivations, value: [Option.addictions_or_perceived_needs] },
        { question: Question.offence_analysis_who_was_the_victim, value: [CommonOption.other] },
        { question: Question.offence_analysis_who_was_the_victim_other_details, value: 'Some details' },
      ])
      .withUserSubmittedSteps([Step.offence_analysis.code])
      .save()

    await OffenceAnalysisPage.navigateTo(
      page,
      handoverLink,
      baseURL,
      sanAssessmentId,
      Step.offence_analysis_involved_parties.path,
    )
    const offenceAnalysisPage = await OffenceAnalysisPage.verifyOnPage(page, 'How many other people')
    const { questions } = offenceAnalysisPage

    await offenceAnalysisPage.saveAndContinue.click()
    await expect(offenceAnalysisPage.alert).toMatchAriaSnapshot(`
      - alert:
        - heading "There is a problem" [level=2]
        - list:
          - listitem:
            - link "Select how many other people were involved in the offence":
              - /url: "#offence_analysis_how_many_involved"
    `)

    await questions.offence_analysis_how_many_involved.errorLink.click()
    await expect(questions.offence_analysis_how_many_involved.input).toBeFocused()
  })

  test('validation impact', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })
    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId)
      .withAnswers([
        { question: Question.offence_analysis_description_of_offence, value: 'Some details' },
        { question: Question.offence_analysis_elements, value: [Option.arson] },
        { question: Question.offence_analysis_reason, value: 'Some details' },
        { question: Question.offence_analysis_motivations, value: [Option.addictions_or_perceived_needs] },
        { question: Question.offence_analysis_who_was_the_victim, value: [CommonOption.other] },
        { question: Question.offence_analysis_who_was_the_victim_other_details, value: 'Some details' },
        { question: Question.offence_analysis_how_many_involved, value: Option.two },
      ])
      .withUserSubmittedSteps([Step.offence_analysis.code, Step.offence_analysis_involved_parties.code])
      .save()

    await OffenceAnalysisPage.navigateTo(
      page,
      handoverLink,
      baseURL,
      sanAssessmentId,
      Step.offence_analysis_impact.path,
    )
    const offenceAnalysisPage = await OffenceAnalysisPage.verifyOnPage(page, 'Was Test the leader')
    const { questions } = offenceAnalysisPage

    await offenceAnalysisPage.saveAndContinue.click()
    await expect(offenceAnalysisPage.alert).toMatchAriaSnapshot(`
      - alert:
        - heading "There is a problem" [level=2]
        - list:
          - listitem:
            - link "Select if they were the leader":
              - /url: "#offence_analysis_leader"
          - listitem:
            - link "Select if they recognise the impact on the victim or consequences for others and the wider community":
              - /url: "#offence_analysis_impact_on_victims"
          - listitem:
            - link "Select if they accept responsibility for the current offences":
              - /url: "#offence_analysis_accept_responsibility"
          - listitem:
            - link "Select if the current offences are an escalation in seriousness from their previous offending":
              - /url: "#offence_analysis_escalation"
          - listitem:
            - link "Enter details":
              - /url: "#offence_analysis_patterns_of_offending"
          - listitem:
            - link "Select if the offence is linked to risk of serious harm, risks to the individual or other risks":
              - /url: "#offence_analysis_risk"
    `)

    await questions.offence_analysis_leader.errorLink.click()
    await expect(questions.offence_analysis_leader.input).toBeFocused()
    await questions.offence_analysis_impact_on_victims.errorLink.click()
    await expect(questions.offence_analysis_impact_on_victims.input).toBeFocused()
    await questions.offence_analysis_accept_responsibility.errorLink.click()
    await expect(questions.offence_analysis_accept_responsibility.input).toBeFocused()
    await questions.offence_analysis_escalation.errorLink.click()
    await expect(questions.offence_analysis_escalation.input).toBeFocused()
    await questions.offence_analysis_patterns_of_offending.errorLink.click()
    await expect(questions.offence_analysis_patterns_of_offending.input).toBeFocused()
    await questions.offence_analysis_risk.errorLink.click()
    await expect(questions.offence_analysis_risk.input).toBeFocused()
  })

  test('validation offence-analysis-impact yes details', async ({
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
        { question: Question.offence_analysis_description_of_offence, value: 'Some details' },
        { question: Question.offence_analysis_elements, value: [Option.arson] },
        { question: Question.offence_analysis_reason, value: 'Some details' },
        { question: Question.offence_analysis_motivations, value: [Option.addictions_or_perceived_needs] },
        { question: Question.offence_analysis_who_was_the_victim, value: [CommonOption.other] },
        { question: Question.offence_analysis_who_was_the_victim_other_details, value: 'Some details' },
        { question: Question.offence_analysis_how_many_involved, value: Option.two },
        { question: Question.offence_analysis_leader, value: CommonOption.yes },
        { question: Question.offence_analysis_impact_on_victims, value: CommonOption.yes },
        { question: Question.offence_analysis_accept_responsibility, value: CommonOption.yes },
        { question: Question.offence_analysis_escalation, value: CommonOption.yes },
        { question: Question.offence_analysis_patterns_of_offending, value: 'Some details' },
        { question: Question.offence_analysis_risk, value: CommonOption.yes },
      ])
      .withUserSubmittedSteps([Step.offence_analysis.code, Step.offence_analysis_involved_parties.code])
      .save()

    await OffenceAnalysisPage.navigateTo(
      page,
      handoverLink,
      baseURL,
      sanAssessmentId,
      Step.offence_analysis_impact.path,
    )
    const offenceAnalysisPage = await OffenceAnalysisPage.verifyOnPage(page, 'Was Test the leader')
    const { questions } = offenceAnalysisPage

    await offenceAnalysisPage.saveAndContinue.click()
    await expect(offenceAnalysisPage.alert).toMatchAriaSnapshot(`
      - alert:
        - heading "There is a problem" [level=2]
        - list:
          - /children: equal
          - listitem:
            - link "Enter details":
              - /url: "#offence_analysis_leader_yes_details"
          - listitem:
            - link "Enter details":
              - /url: "#offence_analysis_risk_yes_details"
    `)

    await questions.offence_analysis_leader_yes_details.errorLink.click()
    await expect(questions.offence_analysis_leader_yes_details.input).toBeFocused()
    await questions.offence_analysis_risk_yes_details.errorLink.click()
    await expect(questions.offence_analysis_risk_yes_details.input).toBeFocused()
  })
})
