import {expect, Page} from '@playwright/test'
import {Section, SectionComplete} from '@server/forms/strengths-and-needs/versions/v2.0/constants/section'
import {
  Question as AlcoholQuestion
} from '@server/forms/strengths-and-needs/versions/v2.0/journeys/alcohol-use/constants/question'
import {
  Question as AccommodationQuestion
} from '@server/forms/strengths-and-needs/versions/v2.0/journeys/accommodation/constants/question'
import {CommonOption} from '@server/forms/strengths-and-needs/versions/v2.0/constants/commonOption'
import {
  Option as AccommodationOption
} from '@server/forms/strengths-and-needs/versions/v2.0/journeys/accommodation/constants/option'

import {v2Answers} from '@server/testutils/sanV2TestAnswers'
import {
  buildEditUrl,
  checkAccessibility,
  navigateToStrengthsAndNeeds,
  sanPageTitles,
  viewAllAnswers,
} from './sanUtils'
import {test, TargetService} from '../../support/fixtures'
import {details} from '../../testUtils'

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

const pageText = (page: Page) => page.locator('#main-content').innerText()

test.describe('View all answers', () => {
  test('shows every section, and within each every answer given', async ({
                                                                           page,
                                                                           createSession,
                                                                           strengthsAndNeedsBuilder,
                                                                           assessmentBuilder,
                                                                           baseURL,
                                                                         }) => {
    const {handoverLink, sanAssessmentId} = await createSession({targetService: TargetService.STRENGTHS_AND_NEEDS})

    await strengthsAndNeedsBuilder
      .extend(sanAssessmentId)
      .withAnswers(v2Answers)
      .save()

    const withStatuses = assessmentBuilder.extend(sanAssessmentId)
    Object.entries(statuses).forEach(([key, value]) => withStatuses.withProperty(key, value))
    await withStatuses.save()

    await navigateToStrengthsAndNeeds(page, handoverLink, '/strengths-and-needs/')
    await page.goto(buildEditUrl(baseURL, sanAssessmentId, viewAllAnswers))

    // Every section, and a status against each.
    // TODO Uncomment for each section work
    await expect(page.getByText(`${sanPageTitles.accommodation}\nComplete`, {exact: true})).toBeVisible()
    await expect(page.getByText(`${sanPageTitles.employmentAndEducation}\nComplete`, {exact: true})).toBeVisible()
    await expect(page.getByText(`${sanPageTitles.finances}\nIncomplete`, {exact: true})).toBeVisible()
    await expect(page.getByText(`${sanPageTitles.alcoholUse}\nComplete`, {exact: true})).toBeVisible()
    await expect(page.getByText(`${sanPageTitles.healthAndWellbeing}\nIncomplete`, {exact: true})).toBeVisible()
    await expect(page.getByText(`${sanPageTitles.personal}\nIncomplete`, {exact: true})).toBeVisible()
    await expect(page.getByText(`${sanPageTitles.thinking}\nComplete`, {exact: true})).toBeVisible()
    await expect(page.getByText('Offence analysis\nIncomplete', {exact: true})).toBeVisible()

    // Each selected option is followed by what it revealed

    // TODO Uncomment it during ACT-752 Finance framework
    await expect(page.getByText('Debt to others', {exact: true})).toBeVisible()
    await expect(page.getByText('debt to others — free text')).toBeVisible()
    await expect(page.getByText('Formal debt', {exact: true})).toBeVisible()

    /*
     * Each drug carries how often it is used and any details given about that,
     * as name/answer pairs so that the two are associated for a screen reader
     * rather than only sitting next to each other on screen. Compared with the
     * whitespace collapsed, since how they are laid out is not the point.
     */

    expect(page.getByText('Cannabis', {exact: true})).toBeVisible()
    expect(page.getByText('Last used').first()).toBeVisible()
    expect(page.getByText('Used in the last 6 months').first()).toBeVisible()
    expect(page.getByText('How often').first()).toBeVisible()
    expect(page.getByText('Daily').first()).toBeVisible()
    expect(page.getByText('cannabis frequency')).toBeVisible()
    expect(page.getByText('Cocaine')).toBeVisible()
    expect(page.getByText('Last used').nth(1)).toBeVisible()
    expect(page.getByText('Used in the last 6 months').nth(1)).toBeVisible()
    expect(page.getByText('How often').nth(1)).toBeVisible()
    expect(page.getByText('Occasionally').first()).toBeVisible()
    expect(page.getByText('Heroin').first()).toBeVisible()
    expect(page.getByText('Last used').nth(2)).toBeVisible()
    expect(page.getByText('Used more than 6 months ago').first()).toBeVisible()
    expect(page.getByText('How often').nth(2)).toBeVisible()
    expect(page.getByText('Monthly').first()).toBeVisible()
    expect(page.getByText('calpol').first()).toBeVisible()
    expect(page.getByText('Last used').nth(3)).toBeVisible()
    expect(page.getByText('Used in the last 6 months').nth(2)).toBeVisible()
    expect(page.getByText('How often').nth(3)).toBeVisible()
    expect(page.getByText('Weekly').first()).toBeVisible()

    expect(page.getByText('Heroin').nth(1)).toBeVisible()
    expect(page.getByText('Last injected').first()).toBeVisible()
    expect(page.getByText('More than 6 months ago').first()).toBeVisible()
    expect(page.getByText('calpol').nth(1)).toBeVisible()
    expect(page.getByText('Last injected').nth(1)).toBeVisible()
    await expect(page.getByText('In the last 6 months', {exact: true})).toBeVisible()

    // A section stopped before its practitioner analysis shows none.
    const textHealthAndWellbeing = page.locator('div:has-text("Health and wellbeing") ~ dl').first()
    await expect(textHealthAndWellbeing).not.toContainText('Practitioner analysis')
  })

  test('shows only what has been answered', async ({page, createSession, strengthsAndNeedsBuilder, baseURL}) => {
    const {handoverLink, sanAssessmentId} = await createSession({targetService: TargetService.STRENGTHS_AND_NEEDS})

    await navigateToStrengthsAndNeeds(page, handoverLink)
    await page.goto(buildEditUrl(baseURL, sanAssessmentId, viewAllAnswers))

    // Nothing answered: the sections, their statuses, and nothing else.
    expect(await pageText(page)).toContain(
      'Back\n' +
      "Test's strengths and needs\n" +
      'Accommodation\n' +
      'Incomplete\n' +
      'Employment and education\n' +
      'Incomplete\n' +
      'Finances\n' +
      'Incomplete\n' +
      'Drug use\n' +
      'Incomplete\n' +
      'Alcohol use\n' +
      'Incomplete\n' +
      'Health and wellbeing\n' +
      'Incomplete\n' +
      'Personal relationships and community\n' +
      'Incomplete\n' +
      'Thinking, behaviours and attitudes\n' +
      'Incomplete',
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
        {question: AlcoholQuestion.alcohol_current_issues, value: 'SIGNIFICANT'},
        {question: AlcoholQuestion.community_alcohol_evidence_of_excess_drinking, value: 'YES_WITH_EVIDENCE'},
        {question: AlcoholQuestion.alcohol_past_issues, value: 'YES'},
        {question: AlcoholQuestion.alcohol_past_issues_yes_details, value: details('past alcohol issues')},
        {question: AlcoholQuestion.alcohol_stopped_or_reduced_past, value: 'YES'},
        {
          question: AlcoholQuestion.alcohol_stopped_or_reduced_past_yes_details,
          value: details('has cut down before'),
        },
        {question: AlcoholQuestion.alcohol_stopped_or_reduced, value: 'YES'},
        {question: AlcoholQuestion.alcohol_stopped_or_reduced_yes_details, value: details('has cut down before')},
        {question: AlcoholQuestion.alcohol_use_changes, value: 'DOES_NOT_WANT_TO_MAKE_CHANGES'},
        {
          question: AlcoholQuestion.alcohol_changes_does_not_want_to_make_changes_details,
          value: details('does not want to change'),
        },
        {question: AlcoholQuestion.alcohol_use_practitioner_analysis_strengths_or_protective_factors, value: 'NO'},
      ])
      .save()

    await page.goto(buildEditUrl(baseURL, sanAssessmentId, viewAllAnswers))

    await expect(page.getByRole('heading', {name: 'Accommodation'})).toBeVisible()
    await expect(
      page.getByText('Does Test currently have somewhere to live?\nNo', {exact: true}).first(),
    ).toBeVisible()
    await expect(page.getByText('Drug related problems', {exact: true})).toBeVisible()
    await expect(page.getByText('Other', {exact: true})).toBeVisible()
    await expect(page.getByText('other reason for no')).toBeVisible()
    await expect(page.getByText('Alcohol use\nIncomplete\n')).toBeVisible()
    await expect(page.getByText("Is the location of Test's accommodation suitable?")).not.toBeVisible()
    await expect(page.getByText('Finances\nIncomplete\n')).toBeVisible()
    await expect(page.getByText('Alcohol use\nIncomplete\n')).toBeVisible()
    await expect(page.getByText('Health and wellbeing\nIncomplete\n')).toBeVisible()
    await expect(page.getByText('Personal relationships and community\nIncomplete\n')).toBeVisible()
    await expect(page.getByText('Thinking, behaviours and attitudes\nIncomplete\n')).toBeVisible()
    await expect(page.getByText('Offence analysis\nIncomplete\n')).toBeVisible()
  })
})

test.describe('Accessibility', () => {
  test('should be accessible', async ({baseURL, createSession, page}) => {
    const {handoverLink, sanAssessmentId} = await createSession({targetService: TargetService.STRENGTHS_AND_NEEDS})
    await navigateToStrengthsAndNeeds(page, handoverLink)
    await page.goto(buildEditUrl(baseURL, sanAssessmentId, viewAllAnswers))
    await checkAccessibility(page, {
      // https://github.com/alphagov/govuk-design-system-backlog/issues/59#issuecomment-2854891330
      disableRules: ['aria-allowed-attr'],
    })
  })

  test('print should be accessible', async ({baseURL, createSession, page, strengthsAndNeedsBuilder}) => {
    const {handoverLink, sanAssessmentId} = await createSession({targetService: TargetService.STRENGTHS_AND_NEEDS})
    await strengthsAndNeedsBuilder.fresh().save()

    await navigateToStrengthsAndNeeds(page, handoverLink)
    await page.goto(buildEditUrl(baseURL, sanAssessmentId, viewAllAnswers))

    // Unfortunately this is not reflected in the Playwright UI
    await page.emulateMedia({media: 'print'})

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
    const {handoverLink, sanAssessmentId} = await createSession({targetService: TargetService.STRENGTHS_AND_NEEDS})
    await strengthsAndNeedsBuilder.fresh().save()

    await navigateToStrengthsAndNeeds(page, handoverLink)
    await page.goto(buildEditUrl(baseURL, sanAssessmentId, viewAllAnswers))

    const coverPage = page.locator('.pdf-cover-page')
    const printHeader = page.locator('.pdf-header')

    // The additional report content must not affect the normal in-browser assessment view.
    await expect(coverPage).toBeHidden()
    await expect(printHeader).toBeHidden()

    // Unfortunately this is not reflected in the Playwright UI
    await page.emulateMedia({media: 'print'})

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
