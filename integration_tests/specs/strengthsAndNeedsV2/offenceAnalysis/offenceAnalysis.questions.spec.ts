import { CommonOption } from '@server/forms/strengths-and-needs/versions/v2.0/constants/commonOption'
import { Option } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/offence-analysis/constants/option'
import { Question } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/offence-analysis/constants/question'
import { expect } from '@playwright/test'
import OffenceAnalysisPage from 'pages/strengthsAndNeedsV2/offenceAnalysisPage'
import { Step } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/offence-analysis/constants/step'
import { test, TargetService } from '../../../support/fixtures'
import { buildPageTitle, sanPageTitles } from '../sanUtils'

test.describe('Questions', () => {
  test('shows offences committed', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })
    await strengthsAndNeedsBuilder.fresh().save()

    await OffenceAnalysisPage.navigateTo(page, handoverLink, baseURL, sanAssessmentId)

    const offenceAnalysisPage = await OffenceAnalysisPage.verifyOnPage(page, 'Enter a brief description of')

    await expect(page).toHaveTitle(buildPageTitle(sanPageTitles.offenceAnalysis))

    await expect(offenceAnalysisPage.mainForm).toMatchAriaSnapshot(`
      - text: Enter a brief description of the current index offences
      - textbox "Enter a brief description of the current index offences"
      - text: You can enter up to 4000 characters You have 4,000 characters remaining
      - group "Did the current index offences have any of the following elements?":
        - text: Did the current index offences have any of the following elements? Select all that apply.
        - checkbox "Arson"
        - text: Arson
        - checkbox "Domestic abuse"
        - text: Domestic abuse
        - checkbox "Excessive violence or sadistic violence"
        - text: Excessive violence or sadistic violence
        - checkbox "Sexual element"
        - text: Sexual element
        - checkbox "Stalking"
        - text: Stalking
        - checkbox "Victim targeted"
        - text: Victim targeted
        - checkbox "Violence, or threat of violence or coercion"
        - text: Violence, or threat of violence or coercion
        - checkbox "Weapon"
        - text: Weapon or
        - checkbox "No, none of these elements"
        - text: No, none of these elements
      - text: Why did the current index offences happen?
      - textbox "Why did the current index offences happen?"
      - text: You can enter up to 4000 characters You have 4,000 characters remaining
      - group "Did the current index offences involve any of the following motivations?":
        - text: Did the current index offences involve any of the following motivations? Select all that apply.
        - checkbox "Addictions or perceived needs"
        - text: Addictions or perceived needs
        - checkbox "Being pressurised or led into offending by others"
        - text: Being pressurised or led into offending by others
        - checkbox "Emotional state of Test"
        - text: Emotional state of Test
        - checkbox "Financial motivation"
        - text: Financial motivation
        - checkbox "Prejudice or discrimination"
        - text: Prejudice or discrimination Prejudice or discrimination towards a group, for example because of race, religion, sexual orientation or another protected characteristic.
        - checkbox "Seeking or exerting power"
        - text: Seeking or exerting power
        - checkbox "Sexual motivation"
        - text: Sexual motivation
        - checkbox "Thrill seeking"
        - text: Thrill seeking
        - checkbox "Other"
        - text: Other or
        - checkbox "Unknown"
        - text: Unknown
      - group "Who were the offences committed against?":
        - text: Who were the offences committed against? Select all that apply.
        - checkbox "Direct victim"
        - text: Direct victim An individual person or multiple people.
        - checkbox "Other"
        - text: Other A business or the wider community, for example damage to a park or supermarket asset.
      - button "Save and continue"
    `)
  })

  test('shows victim', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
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

    expect(offenceAnalysisPage.mainForm).toMatchAriaSnapshot(`
      - paragraph: You can add multiple victims.
      - group "Who is the victim?":
        - text: Who is the victim?
        - radio "A stranger"
        - text: A stranger
        - radio "Criminal justice staff"
        - text: Criminal justice staff
        - radio "Test's parent or step-parent"
        - text: Test's parent or step-parent
        - radio "Test's partner"
        - text: Test's partner
        - radio "Test's ex-partner"
        - text: Test's ex-partner
        - radio "Test's child or step-child"
        - text: Test's child or step-child
        - radio "Test's friend"
        - text: Test's friend
        - radio "Other family member"
        - text: Other family member
        - radio "Other"
        - text: Other
      - group "What is the victim's approximate age?":
        - text: What is the victim's approximate age?
        - radio "0 to 4 years"
        - text: 0 to 4 years
        - radio "5 to 11 years"
        - text: 5 to 11 years
        - radio "12 to 15 years"
        - text: 12 to 15 years
        - radio "16 to 17 years"
        - text: 16 to 17 years
        - radio "18 to 20 years"
        - text: 18 to 20 years
        - radio "21 to 25 years"
        - text: 21 to 25 years
        - radio "26 to 49 years"
        - text: 26 to 49 years
        - radio "50 to 64 years"
        - text: 50 to 64 years
        - radio "65 years and over"
        - text: 65 years and over
        - radio "Unknown"
        - text: Unknown
      - group "What is the victim's sex?":
        - text: What is the victim's sex?
        - radio "Male"
        - text: Male
        - radio "Female"
        - text: Female
        - radio "Intersex"
        - text: Intersex
        - radio "Unknown"
        - text: Unknown
      - text: What is the victim's race or ethnicity?
      - combobox "What is the victim's race or ethnicity?":
        - option "Select the victim's race or ethnicity" [disabled] [selected]
        - option "White - English, Welsh, Scottish, Northern Irish or British"
        - option "White - Irish"
        - option "White - Gypsy or Irish Traveller"
        - option "White - Roma"
        - option "White - Any other White background"
        - option "Mixed - White and Black Caribbean"
        - option "Mixed - White and Black African"
        - option "Mixed - White and Asian"
        - option "Mixed - Any other Mixed or multiple ethnic background"
        - option "Asian or Asian British - Indian"
        - option "Asian or Asian British - Pakistani"
        - option "Asian or Asian British - Bangladeshi"
        - option "Asian or Asian British - Chinese"
        - option "Asian or Asian British - Any other Asian background"
        - option "Black, Black British, Caribbean or African - Caribbean"
        - option "Black, Black British, Caribbean or African - African"
        - option "Black, Black British, Caribbean or African - Any other Black, Black British, or Caribbean background"
        - option "Arab"
        - option "Any other ethnic group"
        - option "Unknown"
      - button "Save and continue"
    `)
  })

  test('shows other people', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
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
          value: [CommonOption.other],
        },
        {
          question: Question.offence_analysis_who_was_the_victim_other_details,
          value: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
        },
      ])
      .withUserSubmittedSteps([Step.offence_analysis.code])
      .save()

    await OffenceAnalysisPage.navigateTo(
      page,
      handoverLink,
      baseURL,
      sanAssessmentId,
      'offence-analysis-involved-parties',
    )

    const offenceAnalysisPage = await OffenceAnalysisPage.verifyOnPage(page, 'How many other people')

    expect(offenceAnalysisPage.mainForm).toMatchAriaSnapshot(`
      - group "How many other people were involved with committing the current index offences?":
        - text: How many other people were involved with committing the current index offences?
        - radio "None"
        - text: None
        - radio "1"
        - text: "1"
        - radio "2"
        - text: "2"
        - radio "3"
        - text: "3"
        - radio "4"
        - text: "4"
        - radio "5"
        - text: "5"
        - radio "6 to 10"
        - text: 6 to 10
        - radio "11 to 15"
        - text: 11 to 15
        - radio "More than 15"
        - text: More than 15
      - button "Save and continue"
    `)
  })

  test('shows impact questions', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })
    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId)
      .withAnswers([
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
          value: [CommonOption.other],
        },
        {
          question: Question.offence_analysis_who_was_the_victim_other_details,
          value: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
        },
        {
          question: Question.offence_analysis_how_many_involved,
          value: Option.two,
        },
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

    const offenceAnalysisPage = await OffenceAnalysisPage.verifyOnPage(
      page,
      'Was Test the leader of the current index offences?',
    )

    await expect(offenceAnalysisPage.mainForm).toMatchAriaSnapshot(`
      - group "Was Test the leader of the current index offences?":
        - text: Was Test the leader of the current index offences?
        - radio "Yes"
        - text: "Yes"
        - radio "No"
        - text: "No"
      - group "Does Test recognise the impact on the victims or wider community?":
        - text: Does Test recognise the impact on the victims or wider community?
        - radio "Yes"
        - text: "Yes"
        - radio "No"
        - text: "No"
      - group "Does Test accept responsibility for the current index offences?":
        - text: Does Test accept responsibility for the current index offences? Consider how much responsibility they acknowledge and if they blame others or minimise the extent of their offending.
        - radio "Yes"
        - text: Yes Includes partial acceptance.
        - radio "No"
        - text: "No"
      - group "Is there an escalation in seriousness from Test's previous offending?":
        - text: Is there an escalation in seriousness from Test's previous offending? Consider convictions, recorded cautions, warnings, ancillaries and civil orders
        - radio "Yes"
        - text: "Yes"
        - radio "No"
        - text: "No"
        - radio "Not applicable"
        - text: Not applicable
      - text: What are the patterns of offending? Analyse whether the current index offences are part of a wider pattern of offending and identify any established or emerging themes. You do not need to list all previous convictions.
      - textbox "What are the patterns of offending?"
      - text: You can enter up to 4000 characters You have 4,000 characters remaining
      - group "Are the current or previous offences linked to risk of serious harm, risks to the individual or other risks?":
        - text: Are the current or previous offences linked to risk of serious harm, risks to the individual or other risks?
        - radio "Yes"
        - text: "Yes"
        - radio "No"
        - text: "No"
      - button "Save and continue"
    `)
  })

  test('navigates to involved parties', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
    })
    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId).withAnswers([
        {
          question: 'offence_analysis_index_offence_description',
          value: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
        },
        {
          question: 'offence_analysis_description_of_offence',
          value: 'test',
        },
        {
          question: 'offence_analysis_elements',
          value: ['ARSON'],
        },
        {
          question: 'offence_analysis_why_offence_happened',
          value: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
        },
        {
          question: 'offence_analysis_motivations',
          value: ['ADDICTIONS_OR_PERCEIVED_NEEDS'],
        },
        {
          question: 'offence_analysis_commited_against',
          value: ['OTHER'],
        },
        {
          question: 'offence_analysis_reason',
          value: 'test',
        },
        {
          question: 'offence_analysis_who_was_the_victim',
          value: ['ONE_OR_MORE_PERSON'],
        },
      ])
      .withCollectionItems('OFFENCE_ANALYSIS_VICTIM', [
        {
          question: 'offence_analysis_victim_relationship',
          value: 'STRANGER',
        },
        {
          question: 'offence_analysis_victim_age',
          value: 'AGE_5_TO_11_YEARS',
        },
        {
          question: 'offence_analysis_victim_sex',
          value: 'MALE',
        },
        {
          question: 'offence_analysis_victim_race',
          value: 'WHITE_ENGLISH_WELSH_SCOTTISH_NORTHERN_IRISH_OR_BRITISH',
        },
      ])
      .withUserSubmittedSteps([Step.offence_analysis.code, Step.offence_analysis_victim_summary.code])
      .save()

    await OffenceAnalysisPage.navigateTo(
      page,
      handoverLink,
      baseURL,
      sanAssessmentId,
      'offence-analysis-victim-summary',
    )

    const offenceAnalysisPage = await OffenceAnalysisPage.verifyOnPage(page, 'Add another victim')

    await offenceAnalysisPage.saveAndContinue.click()

    await expect(page.getByText('How many other people were involved')).toBeVisible()
    expect(page.url()).toContain('offence-analysis-involved-parties')
  })
})
