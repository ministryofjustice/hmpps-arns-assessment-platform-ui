import { expect } from '@playwright/test'
import { Section, SectionComplete } from '@server/forms/strengths-and-needs/versions/v2.0/constants/section'
import { v1AnswersShort } from '@server/testutils/sanV2TestAnswers'
import { buildEditUrl, navigateToStrengthsAndNeeds, viewAllAnswers } from './sanUtils'
import { test, TargetService } from '../../support/fixtures'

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

test.describe('Migration', () => {
  test('shows every section, and within each every answer migrated', async ({
    page,
    createSession,
    strengthsAndNeedsBuilder,
    assessmentBuilder,
    baseURL,
  }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
      maxUpliftVersion: 'v2.0',
    })

    // Create a v1 assessment
    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId, 'v1.0')
      .withAnswers(v1AnswersShort)
      .save()

    const assessmentBuilderInstance = assessmentBuilder
      .extend(sanAssessmentId)
      .withProperty('OASYS_LINKED', '2028-12-11T09:30:45.951Z')

    Object.entries(statuses).forEach(([key, value]) => assessmentBuilderInstance.withProperty(key, value))
    await assessmentBuilderInstance.save()

    await navigateToStrengthsAndNeeds(page, handoverLink, '/strengths-and-needs/')
    await page.goto(buildEditUrl(baseURL, sanAssessmentId, viewAllAnswers))

    await expect(page.locator('main')).toMatchAriaSnapshot(`
    - main:
      - /children: deep-equal
      - link "Back":
        - /url: /strengths-and-needs/v2.0/edit/${sanAssessmentId}/current/accommodation/accommodation-community-current-accommodation?resume=true
      - heading "Test's strengths and needs" [level=1]
      - heading "Accommodation" [level=2]
      - strong: Incomplete
      - heading "Summary" [level=3]
      - term: Does Test currently have somewhere to live?
      - definition:
        - paragraph: "Yes"
      - term: Is Test's accommodation settled?
      - definition:
        - paragraph: "No"
      - term: Is the location of Test's accommodation suitable?
      - definition:
        - paragraph: "No"
      - term: Why is the location of Test's accommodation not suitable? (Optional)
      - definition:
        - paragraph: Safety of the area
        - paragraph: Other
        - paragraph: Housing location concerns — free text answer.
      - term: Is Test's accommodation suitable?
      - definition:
        - paragraph: Yes, with concerns
      - term: What are your concerns about the suitability of Test's accommodation? (Optional)
      - definition:
        - paragraph: Issues with the property
        - paragraph: Overcrowding
        - paragraph: Other
        - paragraph: Housing concerns — free text answer.
      - term: Why is Test's accommodation not suitable? (Optional)
      - definition:
        - paragraph: Issues with the property
        - paragraph: Unsuitable housing concerns — free text answer.
      - term: Why does Test have no accommodation?
      - definition:
        - paragraph: Alcohol related problems
        - paragraph: No accommodation reason — free text answer.
      - heading "Employment and education" [level=2]
      - strong: Incomplete
      - heading "Summary" [level=3]
      - term: What is Test's current employment status?
      - definition:
        - paragraph: Employed or Self-employed
      - term: What is Test's employment history?
      - definition:
        - paragraph: Employment history — free text answer.
        - paragraph: Generally in employment but changes jobs often
        - paragraph: Employment periods of instability — free text answer.
        - paragraph: Employment unstable — free text answer.
        - paragraph: Employment unknown — free text answer.
      - term: Does Test have any additional day-to-day commitments?
      - definition:
        - paragraph: Caring responsibilities
        - paragraph: Employment carer — free text answer.
        - paragraph: Employment child — free text answer.
        - paragraph: Employment volunteer — free text answer.
        - paragraph: Employment other — free text answer.
      - term: Does Test want to make changes to their employment and education?
      - definition:
        - paragraph: Made changes details — free text answer.
        - paragraph: Making changes details — free text answer.
        - paragraph: Want to make changes details — free text answer.
        - paragraph: Needs help making changes details — free text answer.
        - paragraph: Thinking about making changes details — free text answer.
        - paragraph: Does not want to make changes details — free text answer.
        - paragraph: Does not want to answer details — free text answer.
      - heading "Finances" [level=2]
      - strong: Incomplete
      - heading "Summary" [level=3]
      - term: Where does Test currently get their money from?
      - definition:
        - paragraph: Employment
        - paragraph: Family or friends
        - paragraph: Other
        - paragraph: other income — free text answer.
        - paragraph: Finance no money — free text answer.
      - term: Is Test over-reliant on family or friends for money?
      - definition:
        - paragraph: Family or friends details — free text answer.
      - term: How good is Test at managing their money?
      - definition:
        - paragraph: Unable to manage their money well
      - term: What type of debt does Test have?
      - definition:
        - paragraph: Debt to others
        - paragraph: Debt to others details — free text answer.
        - paragraph: Formal debt details — free text answer.
      - term: What type of debt does the other person have?
      - definition:
        - paragraph: Someone else debt to others details — free text answer.
        - paragraph: Formal debt
        - paragraph: Someone else formal debt details — free text answer.
      - heading "Drug use" [level=2]
      - strong: Incomplete
      - heading "Summary" [level=3]
      - term: Has Test ever used illegal drugs or misused medication?
      - definition:
        - paragraph: "Yes"
      - term: Has anything helped Test to stop or reduce their drug use?
      - definition:
        - paragraph: "Yes"
        - paragraph: Is receiving treatment details — free text answer.
      - heading "Alcohol use" [level=2]
      - strong: Incomplete
      - heading "Summary" [level=3]
      - term: Has Test shown evidence of binge drinking or excessive alcohol use in the last 6 months?
      - definition:
        - paragraph: Yes, significant evidence
      - term: Does Test have any past issues with alcohol?
      - definition:
        - paragraph: "Yes"
      - term: Does Test want to make changes to their alcohol use?
      - definition:
        - paragraph: Made changes details — free text answer.
        - paragraph: Making changes details — free text answer.
        - paragraph: Want to make changes details — free text answer.
        - paragraph: Needs help to make changes details — free text answer.
        - paragraph: Thinking about making changes details — free text answer.
        - paragraph: Does not want to make changes details — free text answer.
        - paragraph: Does not want to answer details — free text answer.
      - heading "Health and wellbeing" [level=2]
      - strong: Incomplete
      - heading "Summary" [level=3]
      - term: Does Test have any conditions that affect how they learn, understand or process information?
      - definition:
        - paragraph: Significant learning difficulties details — free text answer.
        - paragraph: Some learning difficulties details — free text answer.
      - term: Is Test affected by gambling?
      - definition:
        - paragraph: Yes, their own gambling
        - paragraph: Their gambling details — free text answer.
        - paragraph: Someone else gambling details — free text answer.
        - paragraph: Gambling unknown details — free text answer.
      - heading "Personal relationships and community" [level=2]
      - strong: Incomplete
      - heading "Summary" [level=3]
      - term: Are there any children in Test's life?
      - definition:
        - paragraph: Living with pop details — free text answer.
        - paragraph: Not living with pop details — free text answer.
      - term: Is Test able to manage their parenting responsibilities?
      - definition:
        - paragraph: Personal parental responsibilities yes — free text answer.
        - paragraph: Sometimes manages parenting responsibilities well
        - paragraph: sometimes parental — free text answer.
        - paragraph: Personal parental responsibilities no — free text answer.
      - term: What was Test's experience of their childhood?
      - definition:
        - paragraph: Positive childhood details — free text answer.
        - paragraph: Mixed childhood details — free text answer.
        - paragraph: Negative childhood details — free text answer.
      - term: How would you describe Test's history of intimate relationships?
      - definition:
        - paragraph: Stable intimate relationships details — free text answer.
        - paragraph: Positive and negative intimate relationships details — free text answer.
        - paragraph: Unstable intimate relationship details — free text answer.
      - term: Who did Test commit domestic abuse against?
      - definition:
        - paragraph: Perpetrator abuse type family member details — free text answer.
        - paragraph: Perpetrator abuse type details — free text answer.
      - term: Who committed the abuse against Test?
      - definition:
        - paragraph: Family member
        - paragraph: Victim abuse type family member details — free text answer.
        - paragraph: Victim abuse type intimate partner details — free text answer.
      - heading "Thinking, behaviours and attitudes" [level=2]
      - strong: Incomplete
      - heading "Summary" [level=3]
      - term: Is Test aware of the consequences of their actions?
      - definition:
        - paragraph: Sometimes is aware of the consequences of their actions
      - term: Is Test influenced by others in relation to their offending?
      - definition:
        - paragraph: Significant influence details — free text answer.
        - paragraph: No significant influence details — free text answer.
      - heading "Offence analysis" [level=2]
      - strong: Incomplete
  `)
  })
})
