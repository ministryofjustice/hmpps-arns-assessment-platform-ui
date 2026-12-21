import { expect } from '@playwright/test'
import { test, TargetService } from '../../../support/fixtures'
import PlanHistoryPage from '../../../pages/sentencePlan/planHistoryPage'
import { handlePrivacyScreenIfPresent, oneDayAgoMs } from '../sentencePlanUtils'
import ViewInactiveGoalPage from '../../../pages/sentencePlan/viewInactiveGoalPage'
import PlanOverviewPage from '../../../pages/sentencePlan/planOverviewPage'

test.describe('Plan History - Removed Goals', () => {
  test('displays removed goal entry with action, date, remover, goal title, reason and view goal link', async ({
    page,
    createSession,
    sentencePlanBuilder,
  }) => {
    const { sentencePlanId, handoverLink } = await createSession({ targetService: TargetService.SENTENCE_PLAN })
    await sentencePlanBuilder
      .extend(sentencePlanId)
      .withGoal({
        title: 'Reduce alcohol use',
        areaOfNeed: 'alcohol-use',
        status: 'REMOVED',
        notes: [
          {
            type: 'REMOVED',
            note: 'Goal no longer relevant due to change in circumstances.',
            createdBy: 'Jane Smith',
          },
        ],
      })
      .withPlanAgreements([
        {
          status: 'AGREED',
          createdBy: 'Test Practitioner',
          dateOffset: oneDayAgoMs,
        },
      ])
      .save()

    await page.goto(handoverLink)
    await handlePrivacyScreenIfPresent(page)
    const planOverview = await PlanOverviewPage.verifyOnPage(page)
    await planOverview.clickPrimaryNavPlanHistory()

    const planHistoryPage = await PlanHistoryPage.verifyOnPage(page)
    await expect(planHistoryPage.mainContent).toMatchAriaSnapshot(`
      - paragraph: View all updates to this plan.
      - button "Show all sections"
      - heading /Goal removed.*Jane Smith.*Reduce alcohol use.*Goal no longer relevant due to change in circumstances/
    `)

    await planHistoryPage.clickShowAllSectionsButton()
    await planHistoryPage.clickViewGoalLink()
    await ViewInactiveGoalPage.verifyOnPage(page)
  })

  test('displays removed goal in correct chronological order with other events', async ({
    page,
    createSession,
    sentencePlanBuilder,
  }) => {
    const { sentencePlanId, handoverLink } = await createSession({ targetService: TargetService.SENTENCE_PLAN })
    await sentencePlanBuilder
      .extend(sentencePlanId)
      .withGoal({
        title: 'Removed goal',
        areaOfNeed: 'alcohol-use',
        status: 'REMOVED',
        notes: [
          {
            type: 'REMOVED',
            note: 'No longer needed',
            createdBy: 'Removal Practitioner',
          },
        ],
      })
      .withPlanAgreements([
        {
          status: 'COULD_NOT_ANSWER',
          createdBy: 'Initial Practitioner',
          detailsCouldNotAnswer: 'Person unavailable',
          dateOffset: -172800000, // 2 days ago (oldest)
        },
        {
          status: 'UPDATED_AGREED',
          createdBy: 'Follow-up Practitioner',
          dateOffset: -43200000, // 12 hours ago (middle)
        },
      ])
      .save()

    await page.goto(handoverLink)
    await handlePrivacyScreenIfPresent(page)
    const planOverview = await PlanOverviewPage.verifyOnPage(page)
    await planOverview.clickPrimaryNavPlanHistory()

    const planHistoryPage = await PlanHistoryPage.verifyOnPage(page)
    await expect(planHistoryPage.mainContent).toMatchAriaSnapshot(`
      - heading /Goal removed/
      - heading /Agreement updated/
      - heading /Plan created/
    `)
  })
})
