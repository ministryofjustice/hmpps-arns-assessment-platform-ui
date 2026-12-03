import { expect } from '@playwright/test'
import { test } from '../../../support/fixtures'
import AddStepsPage from '../../../pages/sentencePlan/addStepsPage'
import ReorderStepsPage from '../../../pages/sentencePlan/reorderStepsPage'
import UpdateGoalAndStepsPage from '../../../pages/sentencePlan/updateGoalAndStepsPage'
import { currentGoals, futureGoals } from '../../../builders/sentencePlanFactories'
import {
  getDatePlusDaysAsISO,
  stepStatusOptions,
  sentencePlanV1UrlBuilders,
  buildPageTitle,
  checkAccessibility,
  sentencePlanPageTitles,
} from '../sentencePlanUtils'
import { expectPlanAgreementUpdates } from '../../../support/featureFlags'

test.describe('Update goal and steps page', () => {
  test.describe('page content - ACTIVE goal', () => {
    test('displays page heading, goal context inset, target date message and update goal details link correctly', async ({
      page,
      openSentencePlan,
    }) => {
      const { plan } = await openSentencePlan({
        plan: builder =>
          builder
            .withGoals([
              {
                title: 'Test Goal Title',
                areaOfNeed: 'accommodation',
                status: 'ACTIVE',
                targetDate: getDatePlusDaysAsISO(90),
                steps: [{ actor: 'probation_practitioner', description: 'Test step', status: 'NOT_STARTED' }],
              },
            ])
            .withAgreementStatus('AGREED'),
      })
      const goalUuid = plan.goals[0].uuid

      await page.goto(sentencePlanV1UrlBuilders.goalUpdateSteps(goalUuid))

      const updatePage = await UpdateGoalAndStepsPage.verifyOnPage(page)

      // ensure page title is correct; no validation on this page so no error title to check
      await expect(page).toHaveTitle(buildPageTitle(sentencePlanPageTitles.updateGoalAndSteps))

      // check heading and goal context inset
      await expect(updatePage.pageHeading).toContainText('Update goal and steps')
      const insetText = await updatePage.getGoalContextInsetText()
      expect(insetText).toContain('Area of need: accommodation')
      const goalTitle = await updatePage.getGoalTitleText()
      expect(goalTitle).toContain('Test Goal Title')

      // should show target date message
      await expect(updatePage.targetDateMessage).toBeVisible()
      const message = await updatePage.getTargetDateMessage()
      expect(message).toContain('Aim to achieve this by')

      // should NOT show future goal message
      await expect(updatePage.futureGoalMessage).toBeHidden()

      // check update goal details link is visible
      await expect(updatePage.changeGoalDetailsLink).toBeVisible()

      if (expectPlanAgreementUpdates) {
        const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
        await expect(updatePage.updatedOnMessage).toHaveText(`Updated on ${today}.`)
      } else {
        await expect(updatePage.updatedOnMessage).toBeHidden()
      }

      // Accessibility
      await checkAccessibility(page)
    })

    test('displays related areas of need in goal context inset when goal has related areas', async ({
      page,
      openSentencePlan,
    }) => {
      const { plan } = await openSentencePlan({
        plan: builder =>
          builder
            .withGoals([
              {
                title: 'Test Goal With Related Areas',
                areaOfNeed: 'accommodation',
                relatedAreasOfNeed: ['finances', 'employment-and-education'],
                status: 'ACTIVE',
                targetDate: getDatePlusDaysAsISO(90),
                steps: [{ actor: 'probation_practitioner', description: 'Test step', status: 'NOT_STARTED' }],
              },
            ])
            .withAgreementStatus('AGREED'),
      })
      const goalUuid = plan.goals[0].uuid

      await page.goto(sentencePlanV1UrlBuilders.goalUpdateSteps(goalUuid))

      const updatePage = await UpdateGoalAndStepsPage.verifyOnPage(page)

      // goal context inset shows area of need and related areas (lower case)
      const insetText = await updatePage.getGoalContextInsetText()
      expect(insetText).toContain('Area of need: accommodation')
      // related areas shown on the "Also relates to" line, alphabetical, joined with "; "
      expect(insetText).toContain('Also relates to: employment and education; finances')
    })
  })

  test.describe('page content - FUTURE goal', () => {
    test('displays future goal message instead of target date', async ({ page, openSentencePlan }) => {
      const { plan } = await openSentencePlan({
        plan: builder =>
          builder.withGoals(futureGoals(1))
            .withAgreementStatus('AGREED'),
      })
      const goalUuid = plan.goals[0].uuid

      await page.goto(sentencePlanV1UrlBuilders.goalUpdateSteps(goalUuid))

      const updatePage = await UpdateGoalAndStepsPage.verifyOnPage(page)

      // should show future goal message
      await expect(updatePage.futureGoalMessage).toBeVisible()
      const message = await updatePage.getFutureGoalMessage()
      expect(message).toContain('This is a future goal')

      // should NOT show target date message
      await expect(updatePage.targetDateMessage).toBeHidden()
    })
  })

  test.describe('steps table', () => {
    test('displays table and its headers as well as add or change steps link correctly for goal with steps', async ({
      page,
      openSentencePlan,
    }) => {
      const { plan } = await openSentencePlan({
        plan: builder =>
          builder
            .withGoals([
              {
                title: 'Goal With Steps',
                areaOfNeed: 'accommodation',
                status: 'ACTIVE',
                targetDate: getDatePlusDaysAsISO(90),
                steps: [
                  { actor: 'probation_practitioner', description: 'First step description', status: 'NOT_STARTED' },
                  { actor: 'person_on_probation', description: 'Second step description', status: 'IN_PROGRESS' },
                ],
              },
            ])
            .withAgreementStatus('AGREED'),
      })
      const goalUuid = plan.goals[0].uuid

      await page.goto(sentencePlanV1UrlBuilders.goalUpdateSteps(goalUuid))

      const updatePage = await UpdateGoalAndStepsPage.verifyOnPage(page)

      // should display steps table
      expect(await updatePage.hasStepsTable()).toBe(true)
      expect(await updatePage.hasNoStepsMessage()).toBe(false)

      // check table headers
      const table = page.locator('table.goal-summary-card__steps')
      await expect(table.locator('th').filter({ hasText: 'Who will do this' })).toBeVisible()
      await expect(table.locator('th').filter({ hasText: 'Steps' })).toBeVisible()
      await expect(table.locator('th').filter({ hasText: 'Status' })).toBeVisible()

      // should have correct number of steps
      const stepCount = await updatePage.getStepCount()
      expect(stepCount).toBe(2)

      // should display step details correctly
      expect(await updatePage.getStepDescriptionByIndex(0)).toContain('First step description')
      expect(await updatePage.getStepDescriptionByIndex(1)).toContain('Second step description')

      // check that add or update steps button is visible
      await expect(updatePage.addOrUpdateStepsButton).toBeVisible()
    })

    test('should display reorder steps button when goal has more than one step and hide it after removing a step', async ({
      page,
      openSentencePlan,
    }) => {
      const { plan } = await openSentencePlan({
        plan: builder =>
          builder
            .withGoals([
              {
                title: 'Goal With Two Steps',
                areaOfNeed: 'accommodation',
                status: 'ACTIVE',
                targetDate: getDatePlusDaysAsISO(90),
                steps: [
                  { actor: 'probation_practitioner', description: 'First step', status: 'NOT_STARTED' },
                  { actor: 'person_on_probation', description: 'Second step', status: 'NOT_STARTED' },
                ],
              },
            ])
            .withAgreementStatus('AGREED'),
      })
      const goalUuid = plan.goals[0].uuid
      await page.goto(sentencePlanV1UrlBuilders.goalUpdateSteps(goalUuid))
      const updatePage = await UpdateGoalAndStepsPage.verifyOnPage(page)

      await expect(updatePage.reorderStepsButton).toBeVisible()

      // go to add or update steps and remove a step
      await updatePage.clickAddOrChangeSteps()
      const addStepsPage = await AddStepsPage.verifyOnPage(page)
      await addStepsPage.clickRemoveStep(1)
      await addStepsPage.clickSaveAndContinue()

      // should redirect back to update goal and steps
      const updatedPage = await UpdateGoalAndStepsPage.verifyOnPage(page)

      await expect(updatedPage.reorderStepsButton).toBeHidden()
    })

    test('should save step status changes when clicking reorder steps', async ({ page, openSentencePlan }) => {
      const { plan } = await openSentencePlan({
        plan: builder =>
          builder
            .withGoals([
              {
                title: 'Goal With Two Steps',
                areaOfNeed: 'accommodation',
                status: 'ACTIVE',
                targetDate: getDatePlusDaysAsISO(90),
                steps: [
                  { actor: 'probation_practitioner', description: 'First step', status: 'NOT_STARTED' },
                  { actor: 'person_on_probation', description: 'Second step', status: 'NOT_STARTED' },
                ],
              },
            ])
            .withAgreementStatus('AGREED'),
      })
      const goalUuid = plan.goals[0].uuid
      await page.goto(sentencePlanV1UrlBuilders.goalUpdateSteps(goalUuid))
      const updatePage = await UpdateGoalAndStepsPage.verifyOnPage(page)

      // change both step statuses
      await updatePage.setStepStatusByIndex(0, 'IN_PROGRESS')
      await updatePage.setStepStatusByIndex(1, 'COMPLETED')

      // click reorder steps (which should save changes)
      await updatePage.clickReorderSteps()
      const reorderPage = await ReorderStepsPage.verifyOnPage(page)

      // verify statuses are preserved on reorder page
      expect(await reorderPage.getStepStatus(0)).toBe('In progress')
      expect(await reorderPage.getStepStatus(1)).toBe('Completed')
    })

    test('should save progress notes when clicking add or update steps', async ({ page, openSentencePlan }) => {
      const { plan } = await openSentencePlan({
        plan: builder =>
          builder
            .withGoals([
              {
                title: 'Goal With Steps',
                areaOfNeed: 'accommodation',
                status: 'ACTIVE',
                targetDate: getDatePlusDaysAsISO(90),
                steps: [{ actor: 'probation_practitioner', description: 'Existing step', status: 'NOT_STARTED' }],
              },
            ])
            .withAgreementStatus('AGREED'),
      })
      const goalUuid = plan.goals[0].uuid

      await page.goto(sentencePlanV1UrlBuilders.goalUpdateSteps(goalUuid))
      const updatePage = await UpdateGoalAndStepsPage.verifyOnPage(page)

      await updatePage.enterProgressNotes('Notes saved via add or update steps')
      await updatePage.clickAddOrChangeSteps()

      const addStepsPage = await AddStepsPage.verifyOnPage(page)
      await addStepsPage.clickBack()

      await UpdateGoalAndStepsPage.verifyOnPage(page)
      await updatePage.expandViewAllNotes()

      const notesContent = await updatePage.getNotesContent()
      expect(notesContent).toContain('Notes saved via add or update steps')
    })

    test('should save progress notes when clicking add steps', async ({ page, openSentencePlan }) => {
      const { plan } = await openSentencePlan({
        plan: builder =>
          builder
            .withGoals([
              {
                title: 'Goal Without Steps',
                areaOfNeed: 'accommodation',
                status: 'ACTIVE',
                targetDate: getDatePlusDaysAsISO(90),
              },
            ])
            .withAgreementStatus('AGREED'),
      })
      const goalUuid = plan.goals[0].uuid

      await page.goto(sentencePlanV1UrlBuilders.goalUpdateSteps(goalUuid))
      const updatePage = await UpdateGoalAndStepsPage.verifyOnPage(page)

      await updatePage.enterProgressNotes('Notes saved via add steps')
      await updatePage.clickAddSteps()

      const addStepsPage = await AddStepsPage.verifyOnPage(page)
      await addStepsPage.clickBack()

      await UpdateGoalAndStepsPage.verifyOnPage(page)
      await updatePage.expandViewAllNotes()

      const notesContent = await updatePage.getNotesContent()
      expect(notesContent).toContain('Notes saved via add steps')
    })

    test('displays no steps message when goal has no steps', async ({ page, openSentencePlan }) => {
      const { plan } = await openSentencePlan({
        plan: builder =>
          builder
            .withGoals([
              {
                title: 'Goal Without Steps',
                areaOfNeed: 'accommodation',
                status: 'ACTIVE',
                targetDate: getDatePlusDaysAsISO(90),
              },
            ])
            .withAgreementStatus('AGREED'),
      })
      const goalUuid = plan.goals[0].uuid

      await page.goto(sentencePlanV1UrlBuilders.goalUpdateSteps(goalUuid))

      const updatePage = await UpdateGoalAndStepsPage.verifyOnPage(page)

      // Should display no steps message
      expect(await updatePage.hasNoStepsMessage()).toBe(true)
      expect(await updatePage.hasStepsTable()).toBe(false)

      // Should have add steps button
      await expect(updatePage.addStepsButton).toBeVisible()
    })
  })

  test.describe('step status dropdown', () => {
    test('displays current step status as selected', async ({ page, openSentencePlan }) => {
      const { plan } = await openSentencePlan({
        plan: builder =>
          builder
            .withGoals([
              {
                title: 'Goal With Step',
                areaOfNeed: 'accommodation',
                status: 'ACTIVE',
                targetDate: getDatePlusDaysAsISO(90),
                steps: [{ actor: 'probation_practitioner', description: 'Step', status: 'IN_PROGRESS' }],
              },
            ])
            .withAgreementStatus('AGREED'),
      })
      const goalUuid = plan.goals[0].uuid

      await page.goto(sentencePlanV1UrlBuilders.goalUpdateSteps(goalUuid))

      const updatePage = await UpdateGoalAndStepsPage.verifyOnPage(page)

      const currentStatus = await updatePage.getStepStatusByIndex(0)
      expect(currentStatus).toBe(stepStatusOptions[1])
    })

    test('defaults a new step to Not started without resetting an existing status', async ({
      page,
      openSentencePlan,
    }) => {
      const { plan } = await openSentencePlan({
        plan: builder =>
          builder
            .withGoals([
              {
                title: 'Goal with an in-progress step',
                areaOfNeed: 'accommodation',
                status: 'ACTIVE',
                targetDate: getDatePlusDaysAsISO(90),
                steps: [{ actor: 'probation_practitioner', description: 'Existing step', status: 'IN_PROGRESS' }],
              },
            ])
            .withAgreementStatus('AGREED'),
      })
      const goalUuid = plan.goals[0].uuid

      await page.goto(sentencePlanV1UrlBuilders.goalUpdateSteps(goalUuid))
      const updatePage = await UpdateGoalAndStepsPage.verifyOnPage(page)
      await updatePage.clickAddOrChangeSteps()

      const addStepsPage = await AddStepsPage.verifyOnPage(page)
      await addStepsPage.clickAddStep()

      await expect(await addStepsPage.getStepStatusSelect(0)).toHaveValue('IN_PROGRESS')
      await expect(await addStepsPage.getStepStatusSelect(1)).toHaveValue('NOT_STARTED')
      await expect(page.locator('#step_status_1')).toHaveText('Not started')
      await expect(page.locator('#step_status_1-error')).toHaveCount(0)
    })

    for (const targetStatus of stepStatusOptions) {
      test(`can change step status to ${targetStatus}`, async ({ page, openSentencePlan }) => {
        const { plan } = await openSentencePlan({
          plan: builder =>
            builder
              .withGoals([
                {
                  title: 'Goal With Step',
                  areaOfNeed: 'accommodation',
                  status: 'ACTIVE',
                  targetDate: getDatePlusDaysAsISO(90),
                  steps: [{ actor: 'probation_practitioner', description: 'Step', status: 'NOT_STARTED' }],
                },
              ])
              .withAgreementStatus('AGREED'),
        })
        const goalUuid = plan.goals[0].uuid

        await page.goto(sentencePlanV1UrlBuilders.goalUpdateSteps(goalUuid))

        const updatePage = await UpdateGoalAndStepsPage.verifyOnPage(page)

        await updatePage.setStepStatusByIndex(0, targetStatus)

        const newStatus = await updatePage.getStepStatusByIndex(0)
        expect(newStatus).toBe(targetStatus)
      })
    }
  })

  test.describe('progress notes', () => {
    test('displays progress notes section with textarea, label, and hint text', async ({ page, openSentencePlan }) => {
      const { plan } = await openSentencePlan({
        plan: builder =>
          builder.withGoals(currentGoals(1))
            .withAgreementStatus('AGREED'),
      })
      const goalUuid = plan.goals[0].uuid

      await page.goto(sentencePlanV1UrlBuilders.goalUpdateSteps(goalUuid))

      const updatePage = await UpdateGoalAndStepsPage.verifyOnPage(page)

      // check textarea is visible
      await expect(updatePage.progressNotesTextarea).toBeVisible()

      // check label with optional indicator
      const labelText = await updatePage.getProgressNotesLabelText()
      expect(labelText).toContain('Add notes about progress')
      expect(labelText).toContain('(optional)')

      // check hint text
      const hintText = await updatePage.getProgressNotesHintText()
      expect(hintText).toContain('how')
      expect(hintText).toContain('feels about their progress')
    })

    test('can enter progress notes', async ({ page, openSentencePlan }) => {
      const { plan } = await openSentencePlan({
        plan: builder =>
          builder.withGoals(currentGoals(1))
            .withAgreementStatus('AGREED'),
      })
      const goalUuid = plan.goals[0].uuid

      await page.goto(sentencePlanV1UrlBuilders.goalUpdateSteps(goalUuid))

      const updatePage = await UpdateGoalAndStepsPage.verifyOnPage(page)

      const testNotes = 'This person is making good progress towards their goal'
      await updatePage.enterProgressNotes(testNotes)

      const enteredNotes = await updatePage.getProgressNotesValue()
      expect(enteredNotes).toBe(testNotes)
    })
  })

  test.describe('view all notes', () => {
    test('displays view and expand all notes details component and see no notes message when goal has no notes', async ({
      page,
      openSentencePlan,
    }) => {
      const { plan } = await openSentencePlan({
        plan: builder =>
          builder.withGoals(currentGoals(1))
            .withAgreementStatus('AGREED'),
      })
      const goalUuid = plan.goals[0].uuid

      await page.goto(sentencePlanV1UrlBuilders.goalUpdateSteps(goalUuid))

      const updatePage = await UpdateGoalAndStepsPage.verifyOnPage(page)

      await expect(updatePage.viewAllNotesDetails).toBeVisible()
      await expect(updatePage.viewAllNotesSummary).toContainText('View all notes')

      // initially collapsed
      expect(await updatePage.isViewAllNotesExpanded()).toBe(false)

      await updatePage.expandViewAllNotes()

      // should be expanded
      expect(await updatePage.isViewAllNotesExpanded()).toBe(true)

      // displays no notes message when goal has no notes
      await expect(updatePage.noNotesMessage).toBeVisible()
    })

    test('displays notes when goal has notes history', async ({ page, openSentencePlan }) => {
      const { plan } = await openSentencePlan({
        plan: builder =>
          builder
            .withGoals([
              {
                title: 'Goal With Notes',
                areaOfNeed: 'accommodation',
                status: 'ACTIVE',
                targetDate: getDatePlusDaysAsISO(90),
                steps: [{ actor: 'probation_practitioner', description: 'Step', status: 'NOT_STARTED' }],
                notes: [{ type: 'PROGRESS', note: 'Progress update: Making good headway on accommodation' }],
              },
            ])
            .withAgreementStatus('AGREED'),
      })
      const goalUuid = plan.goals[0].uuid

      await page.goto(sentencePlanV1UrlBuilders.goalUpdateSteps(goalUuid))

      const updatePage = await UpdateGoalAndStepsPage.verifyOnPage(page)

      await updatePage.expandViewAllNotes()

      const notesContent = await updatePage.getNotesContent()
      expect(notesContent).toContain('Making good headway on accommodation')
    })
  })

  test.describe('action buttons', () => {
    test('displays "save goal and steps", "mark as achieved" ("remove goal from plan" if confirm plan flag on) buttons as well as "remove goal from plan" link', async ({
      page,
      openSentencePlan,
    }) => {
      const { plan } = await openSentencePlan({
        plan: builder =>
          builder.withGoals(currentGoals(1))
            .withAgreementStatus('AGREED'),
      })
      const goalUuid = plan.goals[0].uuid

      await page.goto(sentencePlanV1UrlBuilders.goalUpdateSteps(goalUuid))

      const updatePage = await UpdateGoalAndStepsPage.verifyOnPage(page)

      await expect(updatePage.saveGoalAndStepsButton).toBeVisible()
      await expect(updatePage.markAsAchievedButton).toBeVisible()

      if (expectPlanAgreementUpdates) {
        await expect(updatePage.removeGoalButton).toBeVisible()
        await expect(updatePage.removeGoalButton).toHaveClass(/govuk-button--secondary/)
        await expect(updatePage.removeGoalLink).toHaveCount(0)
      } else {
        await expect(updatePage.removeGoalLink).toBeVisible()
        await expect(updatePage.removeGoalButton).toHaveCount(0)
      }
    })
  })
})
