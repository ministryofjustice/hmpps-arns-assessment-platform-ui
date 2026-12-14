import { expect } from '@playwright/test'
import { test } from '../../../support/fixtures'
import UpdateAgreePlanPage from '../../../pages/sentencePlan/updateAgreePlanPage'
import PlanOverviewPage from '../../../pages/sentencePlan/planOverviewPage'
import { currentGoalsWithCompletedSteps } from '../../../builders/sentencePlanFactories'
import { sentencePlanV1URLs } from '../sentencePlanUtils'
import { expectPlanAgreementUpdates } from '../../../support/featureFlags'

test.describe('Update agree plan - Navigation', () => {
  test.describe('access control', () => {
    test('redirects to plan overview when the plan is still a draft', async ({ page, openSentencePlan }) => {
      await openSentencePlan({
        plan: builder => builder.withGoals(currentGoalsWithCompletedSteps(1)),
      })

      await page.goto(sentencePlanV1URLs.PLAN_UPDATE_AGREE)

      await PlanOverviewPage.verifyOnPage(page)
    })

    test('redirects to plan overview when agreed and plan agreement updates are disabled', async ({
      page,
      openSentencePlan,
    }) => {
      test.skip(expectPlanAgreementUpdates, 'Requires the plan agreement updates flag to be disabled')

      await openSentencePlan({
        plan: builder =>
          builder.withGoals(currentGoalsWithCompletedSteps(1))
            .withAgreementStatus('AGREED'),
      })

      await page.goto(sentencePlanV1URLs.PLAN_UPDATE_AGREE)

      await PlanOverviewPage.verifyOnPage(page)
    })
  })

  test.describe('with COULD_NOT_ANSWER status', () => {
    test.beforeEach(async ({ openSentencePlan }) => {
      await openSentencePlan({
        plan: builder =>
          builder.withGoals(currentGoalsWithCompletedSteps(1))
            .withPlanAgreements([
              {
                status: 'COULD_NOT_ANSWER',
                detailsCouldNotAnswer: 'Person was not available to discuss the plan',
              },
            ]),
      })
    })

    test('Go back link navigates to plan overview', async ({ page }) => {
      const planOverviewPage = await PlanOverviewPage.verifyOnPage(page)

      if (expectPlanAgreementUpdates) {
        await planOverviewPage.reconfirmPlanButton.click()
      } else {
        await planOverviewPage.updateAgreementLink.click()
      }
      const updateAgreePlanPage = await UpdateAgreePlanPage.verifyOnPage(page)

      await updateAgreePlanPage.goBackLink.click()

      await PlanOverviewPage.verifyOnPage(page)
    })

    test('backlink points to plan overview when navigating from plan overview', async ({ page }) => {
      const planOverviewPage = await PlanOverviewPage.verifyOnPage(page)

      if (expectPlanAgreementUpdates) {
        await planOverviewPage.reconfirmPlanButton.click()
      } else {
        await planOverviewPage.updateAgreementLink.click()
      }

      await UpdateAgreePlanPage.verifyOnPage(page)

      const backlink = page.locator('.govuk-back-link')
      await expect(backlink).toHaveAttribute('href', /overview\?goalStatusTab=current/)
    })
  })
})
