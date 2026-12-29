import { expect } from '@playwright/test'
import { Section, SectionComplete } from '@server/forms/strengths-and-needs/versions/v2.0/constants/section'
import { Question as AlcoholQuestion } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/alcohol-use/constants/question'
import { Question as AccommodationQuestion } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/accommodation/constants/question'
import { CommonOption } from '@server/forms/strengths-and-needs/versions/v2.0/constants/commonOption'
import { Option as AccommodationOption } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/accommodation/constants/option'

import { v2CommunityAnswers, v2CustodyAnswers } from '@server/testutils/sanV2TestAnswers'
import {
  buildEditUrl,
  checkAccessibility,
  navigateToStrengthsAndNeeds,
  sanPageTitles,
  viewAllAnswers,
} from './sanUtils'
import { test, TargetService } from '../../support/fixtures'
import { details } from '../../testUtils'

const statuses: Record<string, string> = {
  [Section.accommodation.statusKey]: SectionComplete.yes,
  [Section.employment_and_education.statusKey]: SectionComplete.yes,
  [Section.finance.statusKey]: SectionComplete.no,
  [Section.drug_use.statusKey]: SectionComplete.yes,
  [Section.alcohol_use.statusKey]: SectionComplete.yes,
  [Section.health_and_wellbeing.statusKey]: SectionComplete.no,
  [Section.personal_relationships_and_community.statusKey]: SectionComplete.no,
  [Section.thinking_behaviours_and_attitudes.statusKey]: SectionComplete.yes,
  [Section.offence_analysis.statusKey]: SectionComplete.no,
}

const summarySnapshot = ({ sanAssessmentId, custody }: { sanAssessmentId?: string; custody?: boolean }) => `
    - /children: deep-equal
    - main:
      - link "Back":
        - /url: /strengths-and-needs/v2.0/edit/${sanAssessmentId}/current/accommodation/accommodation-community-current-accommodation?resume=true
      - heading "Test's strengths and needs" [level=1]
      - heading "Accommodation" [level=2]
      - strong: Complete
      - heading "Summary" [level=3]
      - term: Does Test currently have somewhere to live?
      - definition:
        - paragraph: "Yes"
      - term: Is Test's accommodation settled?
      - definition:
        - paragraph: "Yes"
      - term: Is the location of Test's accommodation suitable?
      - definition:
        - paragraph: "No"
      - term: Why is the location of Test's accommodation not suitable? (Optional)
      - definition:
        - paragraph: Close to criminal associates
        - paragraph: Close to someone who has victimised them
        - paragraph: Other
        - paragraph: location concerns other — free text answer.
      - term: Is Test's accommodation suitable?
      - definition:
        - paragraph: "No"
      - term: What are your concerns about the suitability of Test's accommodation? (Optional)
      - definition:
        - paragraph: Issues with the property
        - paragraph: Overcrowding
        - paragraph: Other
        - paragraph: housing concerns other — free text answer.
      - term: Does Test want to make changes to their accommodation?
      - definition:
        - paragraph: I am actively making changes
        - paragraph: actively making changings — free text answer.
      - heading "Practitioner analysis" [level=3]
      - term: Are there any strengths or protective factors related to Test's accommodation?
      - definition:
        - paragraph: "Yes"
        - paragraph: accommodation strengths — free text answer.
      - term: Is Test's accommodation linked to risk of serious harm?
      - definition:
        - paragraph: "No"
        - paragraph: no serious harm — free text answer.
      - term: Is Test's accommodation linked to risk of reoffending?
      - definition:
        - paragraph: "Yes"
        - paragraph: reoffending risk — free text answer.
      - heading "Employment and education" [level=2]
      - strong: Complete
      - heading "Summary" [level=3]
      - term: What is Test's current employment status?
      - definition:
        - paragraph: Employed or Self-employed
      - term: What is Test's employment history?
      - definition:
        - paragraph: Continuous employment history
        - paragraph: Stable employment details — free text answer.
      - term: Does Test have any additional day-to-day commitments?
      - definition:
        - paragraph: Caring responsibilities
        - paragraph: Carer responsibilities details — free text answer.
        - paragraph: Child responsibilities
        - paragraph: Child responsibilities details — free text answer.
        - paragraph: Other
        - paragraph: Other responsibilities details — free text answer.
      - term: Does Test have any completed academic, professional or vocational qualifications?
      - definition:
        - paragraph: "Yes"
      - term: How would you describe Test skills for work?
      - definition:
        - paragraph: Strong work-related skills
        - paragraph: Transferable skills details — free text answer.
      - term: Does Test need support with reading, writing or numeracy?
      - definition:
        - paragraph: Yes, with reading
      - term: How much support does Test need with reading?
      - definition:
        - paragraph: Significant support needed
      - term: Does Test want to make changes to their employment and education?
      - definition:
        - paragraph: I have already made positive changes and want to maintain them
        - paragraph: Made changes details — free text answer.
      - heading "Practitioner analysis" [level=3]
      - term: Are there any strengths or protective factors related to Test's employment and education?
      - definition:
        - paragraph: "No"
        - paragraph: no education strengths — free text answer.
      - term: Is Test's employment and education linked to risk of serious harm?
      - definition:
        - paragraph: "Yes"
        - paragraph: employment serious harm — free text answer.
      - term: Is Test's employment and education linked to risk of reoffending?
      - definition:
        - paragraph: "Yes"
        - paragraph: education reoffending — free text answer.
      - heading "Finances" [level=2]
      - strong: Incomplete
      - heading "Summary" [level=3]
      - term: Where does Test currently get their money from?
      - definition:
        - paragraph: Employment
        - paragraph: Family or friends
        - paragraph: Other
        - paragraph: other income — free text answer.
      - term: Is Test over-reliant on family or friends for money?
      - definition:
        - paragraph: "YES"
      - term: How good is Test at managing their money?
      - definition:
        - paragraph: Unable to manage their money well
        - paragraph: fairly bad with money — free text answer.
      - term: Is Test affected by debt?
      - definition:
        - paragraph: Yes, their own debt
      - term: What type of debt does Test have?
      - definition:
        - paragraph: Debt to others
        - paragraph: debt to others — free text answer.
        - paragraph: Formal debt
        - paragraph: formal debt — free text answer.
      - term: What type of debt does the other person have?
      - definition:
        - paragraph: Debt to others
        - paragraph: someone else debt to others — free text answer.
        - paragraph: Formal debt
        - paragraph: someone else formal debt — free text answer.
      - term: Does Test want to make changes to their finances?
      - definition:
        - paragraph: I am thinking about making changes
        - paragraph: thinking about it — free text answer.
      - heading "Practitioner analysis" [level=3]
      - term: Are there any strengths or protective factors related to Test's finances?
      - definition:
        - paragraph: "No"
        - paragraph: no finance strengths — free text answer.
      - heading "Drug use" [level=2]
      - strong: Complete
      - heading "Summary" [level=3]
      - term: Has Test ever used illegal drugs or misused medication?
      - definition:
        - paragraph: "Yes"
      - term: Which drugs has Test used?
      - definition:
        - paragraph: Cannabis
        - term: Last used
        - definition:
          - paragraph: Used in the last 6 months
        - term: How often
        - definition:
          - paragraph: Daily
        - term: Details
        - definition:
          - paragraph: cannabis frequency — free text answer.
        - paragraph: Cocaine
        - term: Last used
        - definition:
          - paragraph: Used in the last 6 months
        - term: How often
        - definition:
          - paragraph: Occasionally
        - paragraph: Heroin
        - term: Last used
        - definition:
          - paragraph: Used more than 6 months ago
        - term: How often
        - definition:
          - paragraph: Monthly
        - term: Details
        - definition:
          - paragraph: heroin frequency — free text answer.
        - paragraph: Calpol
        - term: Last used
        - definition:
          - paragraph: Used in the last 6 months
        - term: How often
        - definition:
          - paragraph: Weekly
      - term: Which drugs has Test injected?
      - definition:
        - paragraph: Heroin
        - term: Last injected
        - definition:
          - paragraph: More than 6 months ago
        - paragraph: Calpol
        - term: Last injected
        - definition:
          - paragraph: In the last 6 months
      - term: Does anything help Test to stop or reduce their drug use?
      - definition:
        - paragraph: "Yes"
        - paragraph: in treatment — free text answer.
      - term: Does Test seem motivated to stop or reduce their drug use?
      - definition:
        - paragraph: Shows some motivation to stop or reduce
      - term: Does Test want to make changes to their drug use?
      - definition:
        - paragraph: I am actively making changes
        - paragraph: making changes — free text answer.
      - heading "Practitioner analysis" [level=3]
      - term: Are there any strengths or protective factors related to Test's drug use?
      - definition:
        - paragraph: "Yes"
        - paragraph: drug strengths — free text answer.
      - term: Is Test's drug use linked to risk of serious harm?
      - definition:
        - paragraph: "Yes"
        - paragraph: drug serious harm — free text answer.
      - term: Is Test's drug use linked to risk of reoffending?
      - definition:
        - paragraph: "Yes"
        - paragraph: drug reoffending — free text answer.
      - heading "Alcohol use" [level=2]
      - strong: Complete
      - heading "Summary" [level=3]
      - term: Is there evidence that Test has had any issues with alcohol in the last 6 months?
      - definition:
        - paragraph: Yes, significant issues
      ${
        custody
          ? `
      - term: Did Test show evidence of binge drinking or excessive alcohol use in the 6 months before custody?
      - definition:
        - paragraph: Yes, significant evidence`
          : `
      - term: Has Test shown evidence of binge drinking or excessive alcohol use in the last 6 months?
      - definition:
        - paragraph: Yes, significant evidence`
      }
      - term: Does Test have any past issues with alcohol?
      - definition:
        - paragraph: "Yes"
        - paragraph: past alcohol issues — free text answer.
      - term: Has anything helped Test to stop or reduce drinking alcohol in the past?
      - definition:
        - paragraph: "Yes"
        - paragraph: has cut down before — free text answer.
      - term: Does anything help Test to stop or reduce drinking alcohol?
      - definition:
        - paragraph: "Yes"
        - paragraph: has cut down before — free text answer.
      - term: Does Test want to make changes to their alcohol use?
      - definition:
        - paragraph: I do not want to make changes
        - paragraph: does not want to change — free text answer.
      - heading "Practitioner analysis" [level=3]
      - term: Are there any strengths or protective factors related to Test's alcohol use?
      - definition:
        - paragraph: "No"
        - paragraph: no alcohol strengths — free text answer.
      - term: Is Test's alcohol use linked to risk of serious harm?
      - definition:
        - paragraph: "Yes"
        - paragraph: alcohol serious harm — free text answer.
      - term: Is Test's alcohol use linked to risk of reoffending?
      - definition:
        - paragraph: "Yes"
        - paragraph: alcohol reoffending — free text answer.
      - heading "Health and wellbeing" [level=2]
      - strong: Incomplete
      - heading "Summary" [level=3]
      - term: Does Test have any physical health conditions?
      - definition:
        - paragraph: "Yes"
        - paragraph: health conditions
      - term: Does Test have any mental health conditions?
      - definition:
        - paragraph: "Yes"
      - term: How would you describe Test's mental health conditions?
      - definition:
        - paragraph: Ongoing and diagnosed, with documented evidence of significant impact
        - paragraph: severe mental health
      - term: Is Test currently having, or waiting for, psychiatric treatment?
      - definition:
        - paragraph: "Yes"
      - term: Does Test have any conditions that affect how they learn, understand or process information?
      - definition:
        - paragraph: Yes, somewhat impacted
        - paragraph: slight learning impact
      - term: Is Test able to cope with day-to-day life?
      - definition:
        - paragraph: Has some difficulties coping
      - term: Is Test affected by gambling?
      - definition:
        - paragraph: Yes, their own gambling
        - paragraph: their gambling
      - term: How would you describe how Test sees themselves?
      - definition:
        - paragraph: Some negative or unhealthy views of themselves
      - term: Has Test ever self-harmed?
      - definition:
        - paragraph: "Yes"
        - paragraph: self harm
      - term: Has Test ever attempted suicide or had suicidal thoughts?
      - definition:
        - paragraph: "Yes"
        - paragraph: suicidal thoughts
      - term: Does Test want to make changes to their health and wellbeing?
      - definition:
        - paragraph: I have already made positive changes and want to maintain them
        - paragraph: made changes
      - heading "Personal relationships and community" [level=2]
      - strong: Incomplete
      - heading "Summary" [level=3]
      - term: Are there any children in Test's life?
      - definition:
        - paragraph: Yes, children they have regular contact with, but do not live with
        - paragraph: children not living with them — free text answer.
      - term: Does Test have any parenting responsibilities?
      - definition:
        - paragraph: "Yes"
      - term: Is Test able to manage their parenting responsibilities?
      - definition:
        - paragraph: Sometimes manages parenting responsibilities well
        - paragraph: sometimes parental — free text answer.
      - term: What is Test's current relationship like with their family?
      - definition:
        - paragraph: Both positive and negative relationship
        - paragraph: mixed family — free text answer.
      - term: What was Test's experience of their childhood?
      - definition:
        - paragraph: Significant challenges or instability
        - paragraph: childhood — free text answer.
      - term: Is there evidence Test had any childhood behavioural issues or challenges?
      - definition:
        - paragraph: "Yes"
        - paragraph: childhood behaviour — free text answer.
      - term: Are there any people, groups or communities that give Test a sense of belonging?
      - definition
      - term: Does Test currently have a partner?
      - definition:
        - paragraph: Yes, living together
      - term: How would you describe Test's current relationship situation?
      - definition:
        - paragraph: Has some difficulties but remains supportive
        - paragraph: happy but concerns — free text answer.
      - term: How would you describe Test's history of intimate relationships?
      - definition:
        - paragraph: Unstable, unsupportive and destructive
        - paragraph: unstable relationships — free text answer.
      - term: Is there evidence that Test has been a perpetrator of domestic abuse?
      - definition:
        - paragraph: "Yes"
      - term: Who did Test commit domestic abuse against?
      - definition:
        - paragraph: Intimate partner
        - paragraph: against intimate partner — free text answer.
      - term: Is there evidence that Test has perpetrated controlling or coercive behaviour?
      - definition:
        - paragraph: "Yes"
        - paragraph: coercive behaviour — free text answer.
      - term: Is there evidence that Test has perpetrated strangulation or suffocation?
      - definition:
        - paragraph: "Yes"
        - paragraph: strangulation evidence — free text answer.
      - term: Is there evidence that Test has been a victim of domestic abuse?
      - definition:
        - paragraph: "Yes"
      - term: Who committed the abuse against Test?
      - definition:
        - paragraph: Intimate partner
        - paragraph: by intimate partner — free text answer.
      - term: Does Test want to make changes to their personal relationships?
      - definition:
        - paragraph: I do not want to answer
        - paragraph: declined to answer — free text answer.
      - heading "Practitioner analysis" [level=3]
      - term: Are there any strengths or protective factors related to Test's personal relationships and community?
      - definition:
        - paragraph: "Yes"
        - paragraph: relationship strengths — free text answer.
      - term: Is Test's personal relationships and community linked to risk of serious harm?
      - definition:
        - paragraph: "No"
        - paragraph: no relationship serious harm — free text answer.
      - term: Is Test's personal relationships and community linked to risk of reoffending?
      - definition:
        - paragraph: "No"
        - paragraph: no relationship reoffending — free text answer.
      - heading "Thinking, behaviours and attitudes" [level=2]
      - strong: Complete
      - heading "Summary" [level=3]
      - term: Is Test aware of the consequences of their actions?
      - definition:
        - paragraph: Sometimes is aware of the consequences of their actions
      - term: Does Test show stable behaviour?
      - definition:
        - paragraph: No, shows reckless or risk taking behaviours
      - term: Does Test engage in activities that could link to offending?
      - definition:
        - paragraph: Yes, regularly
      - term: Is Test influenced by others in relation to their offending?
      - definition:
        - paragraph: Yes, sometimes
        - paragraph: some peer pressure — free text answer.
      ${
        custody
          ? `
      - term: Who are Test's important contacts in custody? (optional)
      - definition:
        - paragraph: Known associates details — free text answer.`
          : ''
      }
      - term: Is Test able to solve problems in a positive way?
      - definition:
        - paragraph: Has limited problem solving skills
      - term: Does Test understand other people’s views?
      - definition:
        - paragraph: Assumes all views are the same as theirs at first but does consider other people’s views to an extent
      - term: Are there any indications that Test manipulates or exploits other people for personal gain?
      - definition:
        - paragraph: Some indications
      - term: Is Test able to manage their temper?
      - definition:
        - paragraph: No, is not able to manage it
      - term: Does Test use violence, aggressive or controlling behaviour to get their own way?
      - definition:
        - paragraph: Some evidence of using violence, aggressive or controlling behaviour to get their own way
      - term: Does Test act on impulse?
      - definition:
        - paragraph: Acts on impulse which causes significant problems
      - term: Does Test show hostility towards other people, rules or authority?
      - definition:
        - paragraph: Yes, sometimes
      - term: Are there indications Test is willing to engage positively with their sentence?
      - definition:
        - paragraph: Some indications
      - term: Does Test support or excuse criminal behaviour?
      - definition:
        - paragraph: Sometimes supports or excuses criminal behaviour
      - term: Does Test want to make changes to their thinking, behaviours and attitudes?
      - definition:
        - paragraph: Not applicable
      - term: Are there any concerns that Test poses a risk of sexual harm to others?
      - definition:
        - paragraph: "Yes"
      - term: Is there evidence Test shows sexual preoccupation?
      - definition:
        - paragraph: Some evidence
      - term: Is there evidence Test has offence-related sexual interests?
      - definition:
        - paragraph: Yes, some evidence
      - term: Is there evidence Test finds it easier to seek emotional intimacy with children over adults?
      - definition:
        - paragraph: Unknown
      - heading "Practitioner analysis" [level=3]
      - term: Are there any strengths or protective factors related to Test's thinking, behaviours and attitudes?
      - definition:
        - paragraph: "Yes"
        - paragraph: thinking strengths — free text answer.
      - term: Is Test's thinking, behaviours and attitudes linked to risk of serious harm?
      - definition:
        - paragraph: "Yes"
        - paragraph: thinking serious harm — free text answer.
      - term: Is Test's thinking, behaviours and attitudes linked to risk of reoffending?
      - definition:
        - paragraph: "Yes"
        - paragraph: thinking reoffending — free text answer.
      - heading "Offence analysis" [level=2]
      - strong: Incomplete
    `

test.describe('View all answers', () => {
  test('shows every section, and within each every answer given - community', async ({
    page,
    createSession,
    strengthsAndNeedsBuilder,
    assessmentBuilder,
    baseURL,
  }) => {
    const { handoverLink, sanAssessmentId } = await createSession({ targetService: TargetService.STRENGTHS_AND_NEEDS })

    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId)
      .withAnswers(v2CommunityAnswers)
      .save()

    const withStatuses = assessmentBuilder.extend(sanAssessmentId)
    Object.entries(statuses).forEach(([key, value]) => withStatuses.withProperty(key, value))
    await withStatuses.save()

    await navigateToStrengthsAndNeeds(page, handoverLink, '/strengths-and-needs/')
    await page.goto(buildEditUrl(baseURL, sanAssessmentId, viewAllAnswers))

    // Every section, and a status against each.
    // TODO Uncomment for each section work
    await expect(page.getByText(`${sanPageTitles.accommodation}\nComplete`, { exact: true })).toBeVisible()
    await expect(page.getByText(`${sanPageTitles.employmentAndEducation}\nComplete`, { exact: true })).toBeVisible()
    await expect(page.getByText(`${sanPageTitles.finances}\nIncomplete`, { exact: true })).toBeVisible()
    await expect(page.getByText(`${sanPageTitles.alcoholUse}\nComplete`, { exact: true })).toBeVisible()
    await expect(page.getByText(`${sanPageTitles.healthAndWellbeing}\nIncomplete`, { exact: true })).toBeVisible()
    await expect(page.getByText(`${sanPageTitles.personal}\nIncomplete`, { exact: true })).toBeVisible()
    await expect(page.getByText(`${sanPageTitles.thinking}\nComplete`, { exact: true })).toBeVisible()
    await expect(page.getByText('Offence analysis\nIncomplete', { exact: true })).toBeVisible()

    await expect(page.locator('main')).toMatchAriaSnapshot(summarySnapshot({ sanAssessmentId }))

    // A section stopped before its practitioner analysis shows none.
    const textHealthAndWellbeing = page.locator('div:has-text("Health and wellbeing") ~ dl').first()
    await expect(textHealthAndWellbeing).not.toContainText('Practitioner analysis')
  })

  test('shows every section, and within each every answer given - custody', async ({
    page,
    createSession,
    strengthsAndNeedsBuilder,
    assessmentBuilder,
    baseURL,
  }) => {
    const { handoverLink, sanAssessmentId } = await createSession({ targetService: TargetService.STRENGTHS_AND_NEEDS })

    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId)
      .withAnswers(v2CustodyAnswers)
      .save()

    await assessmentBuilder
      .extend(sanAssessmentId)
      .withProperty('SAN_ASSESSMENT_TYPE', 'CUSTODY')
      .save()

    const withStatuses = assessmentBuilder.extend(sanAssessmentId)
    Object.entries(statuses).forEach(([key, value]) => withStatuses.withProperty(key, value))
    await withStatuses.save()

    await navigateToStrengthsAndNeeds(page, handoverLink, '/strengths-and-needs/')
    await page.goto(buildEditUrl(baseURL, sanAssessmentId, viewAllAnswers))

    // Every section, and a status against each.
    // TODO Uncomment for each section work
    await expect(page.getByText(`${sanPageTitles.accommodation}\nComplete`, { exact: true })).toBeVisible()
    await expect(page.getByText(`${sanPageTitles.employmentAndEducation}\nComplete`, { exact: true })).toBeVisible()
    await expect(page.getByText(`${sanPageTitles.finances}\nIncomplete`, { exact: true })).toBeVisible()
    await expect(page.getByText(`${sanPageTitles.alcoholUse}\nComplete`, { exact: true })).toBeVisible()
    await expect(page.getByText(`${sanPageTitles.healthAndWellbeing}\nIncomplete`, { exact: true })).toBeVisible()
    await expect(page.getByText(`${sanPageTitles.personal}\nIncomplete`, { exact: true })).toBeVisible()
    await expect(page.getByText(`${sanPageTitles.thinking}\nComplete`, { exact: true })).toBeVisible()
    await expect(page.getByText(`${sanPageTitles.offenceAnalysis}\nIncomplete`, { exact: true })).toBeVisible()

    await expect(page.locator('main')).toMatchAriaSnapshot(summarySnapshot({ sanAssessmentId, custody: true }))

    // A section stopped before its practitioner analysis shows none.
    const textHealthAndWellbeing = page.locator('div:has-text("Health and wellbeing") ~ dl').first()
    await expect(textHealthAndWellbeing).not.toContainText('Practitioner analysis')
  })

  test('shows only what has been answered', async ({ page, createSession, strengthsAndNeedsBuilder, baseURL }) => {
    const { handoverLink, sanAssessmentId } = await createSession({ targetService: TargetService.STRENGTHS_AND_NEEDS })

    await navigateToStrengthsAndNeeds(page, handoverLink)
    await page.goto(buildEditUrl(baseURL, sanAssessmentId, viewAllAnswers))

    // Nothing answered: the sections, their statuses, and nothing else.
    await expect(page.getByRole('heading', { name: "Test's strengths and needs", level: 1 })).toBeVisible()
    await Promise.all(
      [
        ['Accommodation', 'Incomplete'],
        ['Employment and education', 'Incomplete'],
        ['Finances', 'Incomplete'],
        ['Drug use', 'Incomplete'],
        ['Alcohol use', 'Incomplete'],
        ['Health and wellbeing', 'Incomplete'],
        ['Personal relationships and community', 'Incomplete'],
        ['Thinking, behaviours and attitudes', 'Incomplete'],
        ['Offence analysis', 'Incomplete'],
      ].map(([section, status]) => expect(page.getByText(`${section}\n${status}`, { exact: true })).toBeVisible()),
    )

    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId)
      .withAnswers([
        {
          question: AccommodationQuestion.community_current_accommodation,
          value: CommonOption.no,
        },
        {
          question: AccommodationQuestion.community_no_accommodation_reason,
          value: [AccommodationOption.drug_problems, CommonOption.other],
        },
        {
          question: AccommodationQuestion.community_no_accommodation_reason_other_details,
          value: details('other reason for no'),
        },
        { question: AlcoholQuestion.alcohol_current_issues, value: 'SIGNIFICANT' },
        { question: AlcoholQuestion.community_alcohol_evidence_of_excess_drinking, value: 'YES_WITH_EVIDENCE' },
        { question: AlcoholQuestion.alcohol_past_issues, value: 'YES' },
        { question: AlcoholQuestion.alcohol_past_issues_yes_details, value: details('past alcohol issues') },
        { question: AlcoholQuestion.alcohol_stopped_or_reduced_past, value: 'YES' },
        {
          question: AlcoholQuestion.alcohol_stopped_or_reduced_past_yes_details,
          value: details('has cut down before'),
        },
        { question: AlcoholQuestion.alcohol_stopped_or_reduced, value: 'YES' },
        { question: AlcoholQuestion.alcohol_stopped_or_reduced_yes_details, value: details('has cut down before') },
        { question: AlcoholQuestion.alcohol_use_changes, value: 'DOES_NOT_WANT_TO_MAKE_CHANGES' },
        {
          question: AlcoholQuestion.alcohol_changes_does_not_want_to_make_changes_details,
          value: details('does not want to change'),
        },
        { question: AlcoholQuestion.alcohol_use_practitioner_analysis_strengths_or_protective_factors, value: 'NO' },
      ])
      .save()

    await page.goto(buildEditUrl(baseURL, sanAssessmentId, viewAllAnswers))

    await expect(page.getByRole('heading', { name: 'Accommodation' })).toBeVisible()
    await expect(
      page.getByText('Does Test currently have somewhere to live?\nNo', { exact: true }).first(),
    ).toBeVisible()
    await expect(page.getByText('Drug related problems', { exact: true })).toBeVisible()
    await expect(page.getByText('Other', { exact: true })).toBeVisible()
    await expect(page.getByText('other reason for no')).toBeVisible()
    await expect(page.getByText('Alcohol use\nIncomplete\n')).toBeVisible()
    await expect(page.getByText("Is the location of Test's accommodation suitable?")).not.toBeVisible()
    await expect(page.getByText('Finances\nIncomplete\n')).toBeVisible()
    await expect(page.getByText('Health and wellbeing\nIncomplete\n')).toBeVisible()
    await expect(page.getByText('Personal relationships and community\nIncomplete\n')).toBeVisible()
    await expect(page.getByText('Thinking, behaviours and attitudes\nIncomplete\n')).toBeVisible()
    await expect(page.getByText('Offence analysis\nIncomplete\n')).toBeVisible()
  })
})

test.describe('Accessibility', () => {
  test('should be accessible', async ({ baseURL, createSession, page }) => {
    const { handoverLink, sanAssessmentId } = await createSession({ targetService: TargetService.STRENGTHS_AND_NEEDS })
    await navigateToStrengthsAndNeeds(page, handoverLink)
    await page.goto(buildEditUrl(baseURL, sanAssessmentId, viewAllAnswers))
    await checkAccessibility(page, {
      // https://github.com/alphagov/govuk-design-system-backlog/issues/59#issuecomment-2854891330
      disableRules: ['aria-allowed-attr'],
    })
  })

  test('print should be accessible', async ({ baseURL, createSession, page, strengthsAndNeedsBuilder }) => {
    const { handoverLink, sanAssessmentId } = await createSession({ targetService: TargetService.STRENGTHS_AND_NEEDS })
    await strengthsAndNeedsBuilder.fresh().save()

    await navigateToStrengthsAndNeeds(page, handoverLink)
    await page.goto(buildEditUrl(baseURL, sanAssessmentId, viewAllAnswers))

    // Unfortunately this is not reflected in the Playwright UI
    await page.emulateMedia({ media: 'print' })

    await checkAccessibility(page, {
      // https://github.com/alphagov/govuk-design-system-backlog/issues/59#issuecomment-2854891330
      disableRules: ['aria-allowed-attr'],
    })
  })
})

test.describe('View all answers print view', () => {
  test('shows the print cover page and header only when printing', async ({
    baseURL,
    page,
    createSession,
    strengthsAndNeedsBuilder,
  }) => {
    const { handoverLink, sanAssessmentId } = await createSession({ targetService: TargetService.STRENGTHS_AND_NEEDS })
    await strengthsAndNeedsBuilder.fresh().save()

    await navigateToStrengthsAndNeeds(page, handoverLink)
    await page.goto(buildEditUrl(baseURL, sanAssessmentId, viewAllAnswers))

    const coverPage = page.locator('.pdf-cover-page')
    const printHeader = page.locator('.pdf-header')

    // The additional report content must not affect the normal in-browser assessment view.
    await expect(coverPage).toBeHidden()
    await expect(printHeader).toBeHidden()

    // Unfortunately this is not reflected in the Playwright UI
    await page.emulateMedia({ media: 'print' })

    // Printing produces a report cover containing the practitioner attribution and
    // classification header, while retaining the assessment content after the cover.
    const today = new Date()
    const formattedDate = today.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
    await expect(coverPage).toBeVisible()
    await expect(coverPage).toMatchAriaSnapshot(`
      - img
      - paragraph: His Majesty's Prison & Probation Service
      - paragraph: Strengths and needs
      - paragraph: "Prepared by:"
      - paragraph:
        - strong: Test User ${formattedDate}
    `)

    // Navigation controls are deliberately excluded from the printed report.
    await expect(page.locator('.govuk-back-link')).toBeHidden()

    const firstSection = page.locator('.pdf-avoid-break').first()
    await expect(firstSection).toHaveCSS('break-inside', 'avoid')
    await expect(firstSection).toHaveCSS('page-break-inside', 'avoid')
  })
})
