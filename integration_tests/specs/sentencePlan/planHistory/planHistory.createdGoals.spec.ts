import { expect } from '@playwright/test'
import { test, TargetService } from '../../../support/fixtures'
import PlanHistoryPage from '../../../pages/sentencePlan/planHistoryPage'
import { handlePrivacyScreenIfPresent, oneDayAgoMs } from '../sentencePlanUtils'
import UpdateGoalAndStepsPage from '../../../pages/sentencePlan/updateGoalAndStepsPage'
import PlanOverviewPage from '../../../pages/sentencePlan/planOverviewPage'

test.describe('Plan History - Created Goals', () => {
  test('displays created goal entry with action, date, creator, goal title and view goal link', async ({
    page,
    createSession,
    sentencePlanBuilder,
  }) => {
    const { sentencePlanId, handoverLink } = await createSession({ targetService: TargetService.SENTENCE_PLAN })
    await sentencePlanBuilder
      .extend(sentencePlanId)
      .withGoal({
        title: 'Find stable accommodation',
        areaOfNeed: 'accommodation',
        status: 'ACTIVE',
        createdBy: 'Jane Smith',
        steps: [{ actor: 'probation_practitioner', description: 'Contact housing services' }],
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
      - heading /Goal created.*Jane Smith.*Find stable accommodation/
      - heading /Plan agreed.*Test Practitioner.*Test agreed to this plan/
    `)

    await planHistoryPage.clickShowAllSectionsButton()
    await planHistoryPage.clickViewGoalLink()
    await UpdateGoalAndStepsPage.verifyOnPage(page)
  })

  test('displays created goal in correct chronological order with other events', async ({
    page,
    createSession,
    sentencePlanBuilder,
  }) => {
    const { sentencePlanId, handoverLink } = await createSession({ targetService: TargetService.SENTENCE_PLAN })
    await sentencePlanBuilder
      .extend(sentencePlanId)
      .withGoal({
        title: 'Active goal',
        areaOfNeed: 'accommodation',
        status: 'ACTIVE',
        createdBy: 'Goal Creator',
        steps: [{ actor: 'probation_practitioner', description: 'Test step' }],
      })
      .withGoal({
        title: 'Achieved goal',
        areaOfNeed: 'alcohol-use',
        status: 'ACHIEVED',
        achievedBy: 'Achievement Practitioner',
        createdBy: 'Goal Creator',
      })
      .withPlanAgreements([
        {
          status: 'AGREED',
          createdBy: 'Initial Practitioner',
          dateOffset: -172800000, // 2 days ago (oldest)
        },
      ])
      .save()

    await page.goto(handoverLink)
    await handlePrivacyScreenIfPresent(page)
    const planOverview = await PlanOverviewPage.verifyOnPage(page)
    await planOverview.clickPrimaryNavPlanHistory()

    const planHistoryPage = await PlanHistoryPage.verifyOnPage(page)
    await expect(planHistoryPage.mainContent).toMatchAriaSnapshot(`
      - heading /Goal marked as achieved/
      - heading /Goal created/
      - heading /Plan agreed/
    `)
  })
})
