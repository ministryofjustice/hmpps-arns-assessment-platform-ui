import { expect } from '@playwright/test'
import { test } from '../../../support/fixtures'
import { currentGoals } from '../../../builders/sentencePlanFactories'
import PlanOverviewPage from '../../../pages/sentencePlan/planOverviewPage'
import { expectPlanAgreementUpdates } from '../../../support/featureFlags'

const oneDay = 24 * 60 * 60 * 1000

test.describe('Plan Overview - Agreement Status Messages', () => {
  test('shows "Last updated" when plan is agreed and then modified', async ({ page, openSentencePlan }) => {
    await openSentencePlan({
      plan: builder =>
        builder.withPlanAgreements([{ status: 'AGREED', dateOffset: -oneDay, createdBy: 'Jane Smith' }])
          .withGoals([
            {
              title: 'Find stable housing',
              areaOfNeed: 'accommodation',
              status: 'ACTIVE',
              targetDate: '2025-06-01',
              createdBy: 'Moses Hill',
              steps: [{ actor: 'probation_practitioner', description: 'Contact housing services' }],
            },
          ]),
    })

    const planOverviewPage = await PlanOverviewPage.verifyOnPage(page)

    await expect(planOverviewPage.planLastUpdatedMessage).toBeVisible()
    await expect(planOverviewPage.planLastUpdatedMessage).toContainText('Moses Hill')
    if (expectPlanAgreementUpdates) {
      await expect(planOverviewPage.planLastUpdatedMessage).not.toContainText('View plan history')
    } else {
      await expect(planOverviewPage.planLastUpdatedMessage).toContainText('View plan history')
    }
    await expect(planOverviewPage.planAgreedMessage).not.toBeVisible()
  })

  test('shows "Last updated" when plan has "do not agree" status and then modified', async ({
    page,
    openSentencePlan,
  }) => {
    await openSentencePlan({
      plan: builder =>
        builder.withPlanAgreements([{ status: 'DO_NOT_AGREE', dateOffset: -oneDay, createdBy: 'Jane Smith' }])
          .withGoals([
            {
              title: 'Get employment support',
              areaOfNeed: 'employment-and-education',
              status: 'ACTIVE',
              targetDate: '2025-06-01',
              createdBy: 'Moses Hill',
              steps: [{ actor: 'probation_practitioner', description: 'Register with job centre' }],
            },
          ]),
    })

    const planOverviewPage = await PlanOverviewPage.verifyOnPage(page)

    await expect(planOverviewPage.planLastUpdatedMessage).toBeVisible()
    await expect(planOverviewPage.planLastUpdatedMessage).toContainText('Moses Hill')
    await expect(planOverviewPage.planCreatedMessage).not.toBeVisible()
  })

  test('shows update agreement link for "could not answer" status even when modified after', async ({
    page,
    openSentencePlan,
  }) => {
    await openSentencePlan({
      plan: builder =>
        builder
          .withPlanAgreements([
            {
              status: 'COULD_NOT_ANSWER',
              dateOffset: -oneDay,
              createdBy: 'Jane Smith',
              detailsCouldNotAnswer: 'Unable to contact',
            },
          ])
          .withGoals([
            {
              title: 'Find stable housing',
              areaOfNeed: 'accommodation',
              status: 'ACTIVE',
              targetDate: '2025-06-01',
              createdBy: 'Moses Hill',
              steps: [{ actor: 'probation_practitioner', description: 'Contact housing services' }],
            },
          ]),
    })

    const planOverviewPage = await PlanOverviewPage.verifyOnPage(page)

    if (expectPlanAgreementUpdates) {
      await expect(planOverviewPage.updateAgreementLink).not.toBeVisible()
      await expect(planOverviewPage.planLastUpdatedMessage).toBeVisible()
    } else {
      await expect(planOverviewPage.updateAgreementLink).toBeVisible()
      await expect(planOverviewPage.planLastUpdatedMessage).not.toBeVisible()
    }
  })

  test('shows no agreement message for draft plans', async ({ page, openSentencePlan }) => {
    await openSentencePlan({
      plan: builder => builder.withGoals(currentGoals(1)),
    })

    const planOverviewPage = await PlanOverviewPage.verifyOnPage(page)

    await expect(planOverviewPage.planAgreedMessage).not.toBeVisible()
    await expect(planOverviewPage.planCreatedMessage).not.toBeVisible()
    if (expectPlanAgreementUpdates) {
      await expect(planOverviewPage.planLastUpdatedMessage).toBeVisible()
    } else {
      await expect(planOverviewPage.planLastUpdatedMessage).toBeHidden()
    }
  })
})
