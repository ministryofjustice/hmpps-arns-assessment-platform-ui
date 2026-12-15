import { asSystem } from '@ministryofjustice/hmpps-rest-client'
import { expect } from '@playwright/test'
import type { QueriesResponse } from '@server/interfaces/aap-api/response'
import { test, TargetService } from '../../support/fixtures'
import { expectPlanAgreementUpdates } from '../../support/featureFlags'
import AgreePlanPage from '../../pages/sentencePlan/agreePlanPage'
import PlanOverviewPage from '../../pages/sentencePlan/planOverviewPage'
import PlanHistoryPage from '../../pages/sentencePlan/planHistoryPage'
import { currentGoals, currentGoalsWithCompletedSteps } from '../../builders/sentencePlanFactories'
import {
  buildErrorPageTitle,
  buildPageTitle,
  checkAccessibility,
  navigateToSentencePlan,
  oneDayAgoMs,
  postAgreementProcessStatuses,
  sentencePlanPageTitles,
  sentencePlanV1URLs,
} from './sentencePlanUtils'
import UpdateAgreePlanPage from '../../pages/sentencePlan/updateAgreePlanPage'

const agreementPageTitle = expectPlanAgreementUpdates ? 'Confirm plan' : sentencePlanPageTitles.agreePlan
const noGoalsError = expectPlanAgreementUpdates
  ? 'To confirm the plan, create a goal to work on now'
  : 'To agree the plan, create a goal to work on now'
const formErrors = expectPlanAgreementUpdates
  ? {
      question: 'Select whether you have discussed the plan',
      detailsNo: 'Explain why Test does not agree with the plan',
      detailsCouldNotAnswer: 'Explain why you are confirming without Test',
    }
  : {
      question: 'Select if they agree to the plan, or that they could not answer this question',
      detailsNo: 'Enter details about why they do not agree',
      detailsCouldNotAnswer: 'Enter details about why they could not answer',
    }
const formContent = expectPlanAgreementUpdates
  ? {
      yesLabel: 'Yes, and Test agrees with the plan',
      noLabel: 'Yes, but Test does not agree with the plan',
      couldNotAnswerLabel: 'Plan confirmed without Test',
      detailsNoLabel: 'Explain why Test does not agree with the plan',
      detailsCouldNotAnswerLabel: 'Explain why you are confirming without Test',
    }
  : {
      yesLabel: 'Yes, I agree',
      noLabel: 'No, I do not agree',
      couldNotAnswerLabel: 'Test could not answer this question',
      detailsNoLabel: 'Enter details',
      detailsCouldNotAnswerLabel: 'Enter details',
    }

const oneDay = 24 * 60 * 60 * 1000

test.describe('Plan agreement journey', () => {
  test.describe('access validation - plan overview errors', () => {
    test('shows an error when submitting a plan with no goals', async ({ page, createSession }) => {
      // Setup: create assessment with NO goals
      const { handoverLink } = await createSession({ targetService: TargetService.SENTENCE_PLAN })
      await navigateToSentencePlan(page, handoverLink)

      // Verify we're on plan overview and Agree plan button is visible
      const planOverviewPage = await PlanOverviewPage.verifyOnPage(page)

      // Click the Agree plan button
      await planOverviewPage.agreePlanButton.click()

      // Should stay on overview with validation errors (no redirect)
      await expect(page).toHaveURL(/\/overview/)

      // ensure error page title is correct:
      await expect(page).toHaveTitle(buildErrorPageTitle(sentencePlanPageTitles.planOverview))

      // Should show error summary
      const errorSummary = page.locator('.govuk-error-summary')
      await expect(errorSummary).toBeVisible()
      await expect(errorSummary).toContainText('There is a problem')
      await expect(errorSummary).toContainText(noGoalsError)

      // Should also show inline error on the blank content section
      const inlineError = page.locator('#blank-plan-content .govuk-error-message')
      await expect(inlineError).toContainText(noGoalsError)
    })

    test('shows an error when submitting a plan with goals but no steps', async ({ page, openSentencePlan }) => {
      // Setup: create assessment with goal but NO steps
      await openSentencePlan({
        plan: builder => builder.withGoals(currentGoals(1)),
      })

      // Click the Agree plan button
      const planOverviewPage = await PlanOverviewPage.verifyOnPage(page)
      await planOverviewPage.agreePlanButton.click()

      // Should stay on overview with validation errors (no redirect)
      await expect(page).toHaveURL(/\/overview/)

      // ensure error page title is correct:
      await expect(page).toHaveTitle(buildErrorPageTitle(sentencePlanPageTitles.planOverview))

      // Should show error summary with goal-specific error
      const errorSummary = page.locator('.govuk-error-summary')
      await expect(errorSummary).toBeVisible()
      await expect(errorSummary).toContainText('There is a problem')
      await expect(errorSummary).toContainText("Add steps to 'Current Goal 1'")

      // Should show inline error on the goal card
      const inlineError = page.locator('.goal-list__item .govuk-error-message')
      await expect(inlineError).toContainText("Add steps to 'Current Goal 1'")
    })

    test('shows multiple errors when multiple goals have no steps', async ({ page, openSentencePlan }) => {
      // Setup: create assessment with 2 goals but NO steps
      await openSentencePlan({
        plan: builder => builder.withGoals(currentGoals(2)),
      })

      // Click the Agree plan button
      const planOverviewPage = await PlanOverviewPage.verifyOnPage(page)
      await planOverviewPage.agreePlanButton.click()

      // Should stay on overview with validation errors (no redirect)
      await expect(page).toHaveURL(/\/overview/)

      // ensure error page title is correct:
      await expect(page).toHaveTitle(buildErrorPageTitle(sentencePlanPageTitles.planOverview))

      // Should show error summary with both goals
      const errorSummary = page.locator('.govuk-error-summary')
      await expect(errorSummary).toBeVisible()
      await expect(errorSummary).toContainText("Add steps to 'Current Goal 1'")
      await expect(errorSummary).toContainText("Add steps to 'Current Goal 2'")
    })
  })

  test.describe('access validation - direct navigation via url', () => {
    test('should redirect to plan overview when plan has no steps on active goal', async ({
      page,
      openSentencePlan,
    }) => {
      await openSentencePlan({
        plan: builder => builder.withGoals(currentGoals(1)),
      })

      await page.goto(sentencePlanV1URLs.PLAN_AGREE)

      await expect(page).toHaveURL(/\/overview/)
      await PlanOverviewPage.verifyOnPage(page)
    })

    test('should redirect to plan overview when one active goal has steps but another does not', async ({
      page,
      openSentencePlan,
    }) => {
      await openSentencePlan({
        plan: builder =>
          builder
            .withGoal({
              title: 'Goal with steps',
              areaOfNeed: 'finances',
              status: 'ACTIVE',
              steps: [{ actor: 'probation_practitioner', description: 'A step' }],
            })
            .withGoal({
              title: 'Goal without steps',
              areaOfNeed: 'health-and-wellbeing',
              status: 'ACTIVE',
            }),
      })

      await page.goto(sentencePlanV1URLs.PLAN_AGREE)

      await expect(page).toHaveURL(/\/overview/)
      await PlanOverviewPage.verifyOnPage(page)
    })

    test('should redirect to plan overview when plan only has future goals with steps', async ({
      page,
      openSentencePlan,
    }) => {
      await openSentencePlan({
        plan: builder =>
          builder.withGoal({
            title: 'Future goal with steps',
            areaOfNeed: 'finances',
            status: 'FUTURE',
            steps: [{ actor: 'probation_practitioner', description: 'A step' }],
          }),
      })

      await page.goto(sentencePlanV1URLs.PLAN_AGREE)

      await expect(page).toHaveURL(/\/overview/)
      await PlanOverviewPage.verifyOnPage(page)
    })

    postAgreementProcessStatuses.forEach(status => {
      test(`should redirect to plan overview when plan has ${status} status`, async ({ page, openSentencePlan }) => {
        await openSentencePlan({
          plan: builder => builder.withGoals(currentGoalsWithCompletedSteps(1)).withAgreementStatus(status),
        })

        await page.goto(sentencePlanV1URLs.PLAN_AGREE)

        await expect(page).toHaveURL(/\/overview/)
        await PlanOverviewPage.verifyOnPage(page)
      })
    })
    ;(['UPDATED_AGREED', 'UPDATED_DO_NOT_AGREE'] as const).forEach(status => {
      test(`should redirect to plan overview when plan has ${status} status`, async ({ page, openSentencePlan }) => {
        await openSentencePlan({
          plan: builder =>
            builder.withGoals(currentGoalsWithCompletedSteps(1)).withPlanAgreements([
              { status: 'COULD_NOT_ANSWER', dateOffset: oneDayAgoMs },
              { status, dateOffset: 0 },
            ]),
        })

        await page.goto(sentencePlanV1URLs.PLAN_AGREE)

        await expect(page).toHaveURL(/\/overview/)
        await PlanOverviewPage.verifyOnPage(page)
      })
    })
  })

  test.describe('agree plan form content', () => {
    test('shows the agreement options and reveals the details fields', async ({ page, openSentencePlan }) => {
      await openSentencePlan({
        plan: builder => builder.withGoals(currentGoalsWithCompletedSteps(1)),
      })

      await page.goto(sentencePlanV1URLs.PLAN_AGREE)
      const agreePlanPage = await AgreePlanPage.verifyOnPage(page)

      await expect(agreePlanPage.agreeYesRadio).toHaveAccessibleName(formContent.yesLabel)
      await expect(agreePlanPage.agreeNoRadio).toHaveAccessibleName(formContent.noLabel)
      await expect(agreePlanPage.couldNotAnswerRadio).toHaveAccessibleName(formContent.couldNotAnswerLabel)
      await expect(page.locator('.govuk-radios__divider')).toHaveText('or')

      const questionHint = page.locator('#plan_agreement_question-hint')
      const couldNotAnswerHint = page.locator('.govuk-radios__hint')

      if (expectPlanAgreementUpdates) {
        await expect(questionHint).toHaveCount(0)
        await expect(couldNotAnswerHint).toHaveCount(0)

        await agreePlanPage.selectAgreeYes()
        await expect(agreePlanPage.notesForYesTextarea).toBeVisible()
        await expect(agreePlanPage.notesForYesTextarea).toHaveAccessibleName('Add notes (optional)')
      } else {
        await expect(questionHint).toHaveText('Test must answer this question, or you must record why Test could not.')
        await expect(couldNotAnswerHint).toHaveText('Share this plan with Test next time you see them.')

        await agreePlanPage.selectAgreeYes()
        await expect(agreePlanPage.notesForYesTextarea).toHaveCount(0)
      }

      await agreePlanPage.selectAgreeNo()
      await expect(agreePlanPage.detailsForNoTextarea).toBeVisible()
      await expect(agreePlanPage.detailsForNoTextarea).toHaveAccessibleName(formContent.detailsNoLabel)

      await agreePlanPage.selectCouldNotAnswer()
      await expect(agreePlanPage.detailsForCouldNotAnswerTextarea).toBeVisible()
      await expect(agreePlanPage.detailsForCouldNotAnswerTextarea).toHaveAccessibleName(
        formContent.detailsCouldNotAnswerLabel,
      )

      await checkAccessibility(page, {
        // https://github.com/alphagov/govuk-design-system-backlog/issues/59#issuecomment-2854891330
        disableRules: ['aria-allowed-attr'],
      })
    })
  })

  test.describe('agree plan form validation', () => {
    test('shows error when saving without selecting an option', async ({ page, openSentencePlan }) => {
      await openSentencePlan({
        plan: builder => builder.withGoals(currentGoalsWithCompletedSteps(1)),
      })

      // Navigate to agree plan page
      await page.goto(sentencePlanV1URLs.PLAN_AGREE)
      const agreePlanPage = await AgreePlanPage.verifyOnPage(page)

      // Click save without selecting an option
      await agreePlanPage.clickSave()

      // ensure error page title is correct:
      await expect(page).toHaveTitle(buildErrorPageTitle(agreementPageTitle))

      // Should show inline validation error on the field
      const hasFieldError = await agreePlanPage.hasValidationError('plan_agreement_question')
      expect(hasFieldError).toBe(true)

      // Verify error message text
      const errorMessage = await agreePlanPage.getValidationErrorMessage('plan_agreement_question')
      expect(errorMessage).toContain(formErrors.question)
      await expect(agreePlanPage.errorSummary.getByRole('link', { name: formErrors.question })).toBeVisible()
    })

    test('shows error when selecting No without entering details', async ({ page, openSentencePlan }) => {
      await openSentencePlan({
        plan: builder => builder.withGoals(currentGoalsWithCompletedSteps(1)),
      })

      // Navigate to agree plan page
      await page.goto(sentencePlanV1URLs.PLAN_AGREE)
      const agreePlanPage = await AgreePlanPage.verifyOnPage(page)

      // Select No option
      await agreePlanPage.selectAgreeNo()

      // Verify details field is visible
      const isDetailsVisible = await agreePlanPage.isDetailsForNoVisible()
      expect(isDetailsVisible).toBe(true)

      // Click save without entering details
      await agreePlanPage.clickSave()

      // ensure error page title is correct:
      await expect(page).toHaveTitle(buildErrorPageTitle(agreementPageTitle))

      // Should show validation error for details field
      const hasFieldError = await agreePlanPage.hasValidationError('plan_agreement_details_no')
      expect(hasFieldError).toBe(true)
      expect(await agreePlanPage.getValidationErrorMessage('plan_agreement_details_no')).toContain(formErrors.detailsNo)
      await expect(agreePlanPage.errorSummary.getByRole('link', { name: formErrors.detailsNo })).toBeVisible()
    })

    test('shows error when selecting Could not answer without entering details', async ({ page, openSentencePlan }) => {
      await openSentencePlan({
        plan: builder => builder.withGoals(currentGoalsWithCompletedSteps(1)),
      })

      // Navigate to agree plan page
      await page.goto(sentencePlanV1URLs.PLAN_AGREE)
      const agreePlanPage = await AgreePlanPage.verifyOnPage(page)

      // Select Could not answer option
      await agreePlanPage.selectCouldNotAnswer()

      // Verify details field is visible
      const isDetailsVisible = await agreePlanPage.isDetailsForCouldNotAnswerVisible()
      expect(isDetailsVisible).toBe(true)

      // Click save without entering details
      await agreePlanPage.clickSave()

      // ensure error page title is correct:
      await expect(page).toHaveTitle(buildErrorPageTitle(agreementPageTitle))

      // Should show validation error for details field
      const hasFieldError = await agreePlanPage.hasValidationError('plan_agreement_details_could_not_answer')
      expect(hasFieldError).toBe(true)
      expect(await agreePlanPage.getValidationErrorMessage('plan_agreement_details_could_not_answer')).toContain(
        formErrors.detailsCouldNotAnswer,
      )
      await expect(
        agreePlanPage.errorSummary.getByRole('link', { name: formErrors.detailsCouldNotAnswer }),
      ).toBeVisible()
    })
  })

  test.describe('agree plan happy paths', () => {
    test('submits a draft plan from the overview with the Yes option', async ({ page, openSentencePlan }) => {
      await openSentencePlan({
        plan: builder => builder.withGoals(currentGoalsWithCompletedSteps(1)),
      })

      const overview = await PlanOverviewPage.verifyOnPage(page)
      await overview.agreePlanButton.click()

      await expect(page).toHaveURL(/\/agree-plan/)
      await expect(page).toHaveTitle(buildPageTitle(agreementPageTitle))
      const agreePlanPage = await AgreePlanPage.verifyOnPage(page)
      const header = page.getByTestId('plan-header')
      const previousVersionsLink = header.getByRole('link', { name: 'View previous versions' })

      const agreementNotes = 'Plan discussed and agreed during supervision session.'

      if (expectPlanAgreementUpdates) {
        await expect(agreePlanPage.agreementQuestionLegend).toHaveText('Have you discussed this plan with Test?')
        await expect(agreePlanPage.saveButton).toContainClass('govuk-button')
        await expect(agreePlanPage.saveButton).not.toHaveClass(/govuk-button--(?:secondary|warning|inverse)/)
        await expect(header.getByRole('link', { name: 'Return to OASys' })).toHaveCount(0)
        await expect(previousVersionsLink).toHaveCount(0)
        await expect(agreePlanPage.notesTextarea).toHaveCount(0)

        await agreePlanPage.selectAgreeYes()
        await agreePlanPage.enterNotesForYes(agreementNotes)
      } else {
        await expect(previousVersionsLink).toBeVisible()
        await expect(agreePlanPage.notesTextarea).toBeVisible()
        await agreePlanPage.enterNotes(agreementNotes)
        await agreePlanPage.selectAgreeYes()
      }

      // Save
      await agreePlanPage.clickSave()

      // Verify we're on plan overview
      await PlanOverviewPage.verifyOnPage(page)

      if (expectPlanAgreementUpdates) {
        const confirmedMessage = page.locator('.govuk-body', { hasText: 'Last confirmed on' })
        await expect(confirmedMessage).toBeVisible()
        await expect(confirmedMessage).toContainText('and Test.')
        await expect(overview.reconfirmPlanButton).toBeVisible()
        await expect(overview.notificationBanners).toContainText('You confirmed the plan with Test.')
        await expect(overview.reconfirmPlanAlertLink).toHaveCount(0)
      } else {
        const agreedMessage = page.locator('.govuk-body', { hasText: 'agreed to their plan on' })
        await expect(agreedMessage).toBeVisible()
        await expect(agreedMessage).toContainText('View plan history')
      }

      await expect(overview.agreePlanButton).toHaveCount(0)

      // Notes are saved against the agreement
      await agreedMessage.getByRole('link', { name: 'View plan history' }).click()
      await PlanHistoryPage.verifyOnPage(page)
      await page.locator('.govuk-accordion__section-button', { hasText: /Plan agreed/ }).click()
      await expect(page.locator('.govuk-accordion__section-content', { hasText: agreementNotes })).toBeVisible()
    })

    test('can agree to plan with No option and details', async ({ page, openSentencePlan }) => {
      await openSentencePlan({
        plan: builder => builder.withGoals(currentGoalsWithCompletedSteps(1)),
      })

      // Navigate to agree plan page
      await page.goto(sentencePlanV1URLs.PLAN_AGREE)
      const agreePlanPage = await AgreePlanPage.verifyOnPage(page)

      await agreePlanPage.selectAgreeNo()

      // Enter required details
      await agreePlanPage.enterDetailsForNo('They want to focus on different priorities first.')

      // Save
      await agreePlanPage.clickSave()

      // Verify we're on plan overview
      await PlanOverviewPage.verifyOnPage(page)

      if (expectPlanAgreementUpdates) {
        const confirmedMessage = page.locator('.govuk-body', { hasText: 'Last confirmed on' })
        await expect(confirmedMessage).toBeVisible()
        await expect(confirmedMessage).toContainText('and Test.')
        await expect(page.getByTestId('notification-banners')).toContainText('You confirmed the plan with Test.')
      } else {
        // Should show "Plan created on [date]" message for non-agreement plans
        const planCreatedMessage = page.locator('.govuk-body', { hasText: 'Plan created on' })
        await expect(planCreatedMessage).toBeVisible()
        await expect(planCreatedMessage).toContainText('View plan history')
      }
    })

    test('does not save optional Yes notes after switching to No', async ({ page, openSentencePlan, aapClient }) => {
      test.skip(!expectPlanAgreementUpdates, 'Requires the plan agreement updates flag')

      const { plan } = await openSentencePlan({
        plan: builder => builder.withGoals(currentGoalsWithCompletedSteps(1)),
      })

      await page.goto(sentencePlanV1URLs.PLAN_AGREE)
      const agreePlanPage = await AgreePlanPage.verifyOnPage(page)
      const noReason = 'They want to focus on different priorities first.'

      await agreePlanPage.selectAgreeYes()
      await agreePlanPage.enterNotesForYes('Notes entered before changing the answer.')
      await agreePlanPage.selectAgreeNo()
      await agreePlanPage.enterDetailsForNo(noReason)
      await agreePlanPage.clickSave()

      const response: QueriesResponse = await aapClient.post(
        {
          path: '/query',
          data: {
            queries: [
              {
                type: 'AssessmentVersionQuery',
                assessmentIdentifier: { type: 'UUID', uuid: plan.uuid },
                user: { id: 'e2e-test', name: 'E2E Test', authSource: 'HMPPS_AUTH' },
              },
            ],
          },
        },
        asSystem(),
      )
      const assessment = response.queries[0].result
      if (assessment.type !== 'AssessmentVersionQueryResult') {
        throw new Error(`Expected assessment version, received ${assessment.type}`)
      }

      const agreements = assessment.collections.find(collection => collection.name === 'PLAN_AGREEMENTS')
      const savedAgreement = agreements?.items[0]
      if (!savedAgreement) {
        throw new Error('Expected a saved plan agreement')
      }

      expect(savedAgreement.answers.details_no).toEqual({ type: 'Single', value: noReason })
      expect(savedAgreement.answers).not.toHaveProperty('notes')
    })

    test('can agree to plan with Could not answer option and details', async ({
      page,

      openSentencePlan,
    }) => {
      await openSentencePlan({
        plan: builder => builder.withGoals(currentGoalsWithCompletedSteps(1)),
      })

      // Navigate to agree plan page
      await page.goto(sentencePlanV1URLs.PLAN_AGREE)
      const agreePlanPage = await AgreePlanPage.verifyOnPage(page)

      // Select Could not answer
      await agreePlanPage.selectCouldNotAnswer()

      // Enter required details
      await agreePlanPage.enterDetailsForCouldNotAnswer('Unable to contact - will discuss at next appointment.')

      // Accessibility
      await checkAccessibility(page, {
        // https://github.com/alphagov/govuk-design-system-backlog/issues/59#issuecomment-2854891330
        disableRules: ['aria-allowed-attr'],
      })

      // Save
      await agreePlanPage.clickSave()

      // Verify we're on plan overview
      await PlanOverviewPage.verifyOnPage(page)

      if (expectPlanAgreementUpdates) {
        const confirmedMessage = page.locator('.govuk-body', { hasText: 'Last confirmed on' })
        await expect(confirmedMessage).toBeVisible()
        await expect(confirmedMessage).not.toContainText('and Test.')
      } else {
        // Should show "Update [name]'s agreement" message for could not answer
        const updateAgreementMessage = page.locator('.govuk-body', { hasText: 'agreement' })
        await expect(updateAgreementMessage).toBeVisible()
        await expect(updateAgreementMessage).toContainText("when you've shared the plan with them")
      }
    })
  })

  test.describe('plan overview with updated agreement flag on', () => {
    test.skip(!expectPlanAgreementUpdates, 'Requires the plan agreement updates flag')

    test('(draft) displays a secondary Confirm plan button', async ({ page, openSentencePlan }) => {
      await openSentencePlan()
      const overview = await PlanOverviewPage.verifyOnPage(page)
      await expect(overview.header.getByRole('link', { name: 'Return to OASys' })).toBeVisible()
      await expect(overview.header.getByRole('link', { name: 'View previous versions' })).toBeVisible()
      await expect(overview.header.getByRole('button', { name: 'Return to OASys' })).toHaveCount(0)
      await expect(overview.agreePlanButton).toBeVisible()
      await expect(overview.agreePlanButton).toHaveClass(/govuk-button--secondary/)
    })

    test('(post agreement) displays a secondary Reconfirm plan button which navigates to update agree plan', async ({
      page,
      openSentencePlan,
    }) => {
      await openSentencePlan({
        plan: builder =>
          builder.withGoals(currentGoalsWithCompletedSteps(1))
            .withAgreementStatus('AGREED'),
      })
      const planOverviewPage = await PlanOverviewPage.verifyOnPage(page)

      await expect(planOverviewPage.reconfirmPlanButton).toBeVisible()

      await planOverviewPage.reconfirmPlanButton.click()

      await UpdateAgreePlanPage.verifyOnPage(page)
    })

    test('has no accessibility violations in the main content', async ({ page, openSentencePlan }) => {
      await openSentencePlan({
        plan: builder => builder.withGoals(currentGoalsWithCompletedSteps(1)),
      })
      const overview = await PlanOverviewPage.verifyOnPage(page)
      await expect(overview.planLastUpdatedMessage).toBeVisible()
      await checkAccessibility(page, { include: '#main-content' })
    })

    test('(draft) shows the "last updated on" message without a plan history link', async ({
      page,
      openSentencePlan,
    }) => {
      await openSentencePlan({
        plan: builder =>
          builder
            .withGoal({
              title: 'Find stable housing',
              areaOfNeed: 'accommodation',
              status: 'ACTIVE',
              createdBy: 'Jane Smith',
            })
            .withEventsBackdated(new Date('2024-06-18T10:00:00Z'), new Date('2024-06-18T11:00:00Z')),
      })
      const overview = await PlanOverviewPage.verifyOnPage(page)
      await expect(overview.planLastUpdatedMessage).toBeVisible()
      await expect(overview.planLastUpdatedMessage).toHaveText('Last updated on 18 June 2024 by Jane Smith.')
      await expect(overview.planLastUpdatedMessage.getByRole('link')).toHaveCount(0)
    })

    test('(post agreement) shows the "last updated on" message without a plan history link', async ({
      page,
      openSentencePlan,
    }) => {
      await openSentencePlan({
        plan: builder =>
          builder
            .withPlanAgreements([
              {
                status: 'AGREED',
                createdBy: 'Jane Smith',
                dateOffset: -oneDay,
              },
            ])
            .withGoal({
              title: 'Find stable housing',
              areaOfNeed: 'accommodation',
              status: 'ACTIVE',
              createdBy: 'Someone',
            }),
      })
      const overview = await PlanOverviewPage.verifyOnPage(page)
      await expect(overview.planLastUpdatedMessage).toBeVisible()
      await expect(overview.planLastUpdatedMessage).toContainText('by Someone.')
      await expect(overview.planLastUpdatedMessage.getByRole('link')).toHaveCount(0)
    })

    test('(could not answer) shows success banner once and keeps the reconfirm alert', async ({
      page,
      openSentencePlan,
    }) => {
      await openSentencePlan({
        plan: builder => builder.withGoals(currentGoalsWithCompletedSteps(1)),
      })

      await page.goto(sentencePlanV1URLs.PLAN_AGREE)
      const agreePlanPage = await AgreePlanPage.verifyOnPage(page)
      await agreePlanPage.selectCouldNotAnswer()
      await agreePlanPage.enterDetailsForCouldNotAnswer('Unable to contact - will discuss at next appointment.')
      await agreePlanPage.clickSave()

      const overview = await PlanOverviewPage.verifyOnPage(page)
      await expect(overview.notificationBanners).toContainText('You confirmed the plan without Test.')
      await expect(overview.notificationBanners).toContainText('Reconfirm the plan when you’ve discussed it with Test.')

      await page.reload()

      await expect(overview.notificationBanners).not.toContainText('You confirmed the plan without Test.')
      await expect(overview.reconfirmPlanAlertLink).toBeVisible()
    })

    test('(could not answer) reconfirm alert link navigates to update agree plan', async ({
      page,
      openSentencePlan,
    }) => {
      await openSentencePlan({
        plan: builder => builder.withGoals(currentGoalsWithCompletedSteps(1)).withAgreementStatus('COULD_NOT_ANSWER'),
      })
      const overview = await PlanOverviewPage.verifyOnPage(page)

      await overview.reconfirmPlanAlertLink.click()

      await UpdateAgreePlanPage.verifyOnPage(page)
    })

    test('(could not answer) hides the reconfirm alert for read only access', async ({ page, openSentencePlan }) => {
      await openSentencePlan({
        session: { planAccessMode: 'READ_ONLY' },
        plan: builder => builder.withGoals(currentGoalsWithCompletedSteps(1)).withAgreementStatus('COULD_NOT_ANSWER'),
      })
      const overview = await PlanOverviewPage.verifyOnPage(page)

      await expect(overview.reconfirmPlanAlertLink).toHaveCount(0)
    })
  })
})
