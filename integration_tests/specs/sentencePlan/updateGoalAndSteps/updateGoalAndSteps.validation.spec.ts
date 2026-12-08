import { expect } from '@playwright/test'
import { test } from '../../../support/fixtures'
import { expectPlanAgreementUpdates } from '../../../support/featureFlags'
import { currentGoals, removedGoals } from '../../../builders/sentencePlanFactories'
import {
  buildErrorPageTitle,
  checkAccessibility,
  sentencePlanPageTitles,
  sentencePlanV1UrlBuilders,
} from '../sentencePlanUtils'
import UpdateGoalAndStepsPage from '../../../pages/sentencePlan/updateGoalAndStepsPage'
import SelectAreaOfNeedPage from '../../../pages/sentencePlan/selectAreaOfNeedPage'

const removeGoalError =
  'You cannot remove this goal because the plan must have at least one goal. Add another goal before removing this one.'

test.describe('Update goal and steps page - validation', () => {
  test.skip(!expectPlanAgreementUpdates, 'Requires the plan agreement (agree >> confirm) updates flag')

  test('shows an error with an add goal link when removing the only goal', async ({ page, openSentencePlan }) => {
    const { plan } = await openSentencePlan({
      plan: builder => builder.withGoals([...currentGoals(1), ...removedGoals(1)]).withAgreementStatus('AGREED'),
    })

    const goalUuid = plan.goals[0].uuid

    await page.goto(sentencePlanV1UrlBuilders.goalUpdateSteps(goalUuid))
    const updatePage = await UpdateGoalAndStepsPage.verifyOnPage(page)
    await updatePage.clickRemoveGoal()

    await expect(page).toHaveURL(sentencePlanV1UrlBuilders.goalUpdateSteps(goalUuid))
    await expect(page).toHaveTitle(buildErrorPageTitle(sentencePlanPageTitles.updateGoalAndSteps))

    const errorItem = page.locator('.govuk-error-summary li')
    await expect(errorItem).toHaveCount(1)
    await expect(errorItem).toHaveText(removeGoalError)

    // Only 'Add another goal' is a link, not the whole message
    await expect(errorItem.getByRole('link')).toHaveCount(1)

    const addGoalLink = errorItem.getByRole('link', { name: 'Add another goal' })
    await expect(addGoalLink).toHaveAttribute('data-ai-id', 'error-summary-link-submission_error')

    await checkAccessibility(page)

    await addGoalLink.click()
    await SelectAreaOfNeedPage.verifyOnPage(page)
    await expect(page).toHaveURL(sentencePlanV1UrlBuilders.goalSelectAreaOfNeed())
  })
})
