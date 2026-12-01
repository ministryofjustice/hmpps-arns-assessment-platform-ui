import { expect } from '@playwright/test'
import { test } from '../../support/fixtures'

const flagEnabled = process.env.TEST_PLAN_AGREEMENT_UPDATES === 'true'
const datedStatus = (label: string) => new RegExp(`${label} on \\d{1,2} \\w+ \\d{4}\\.`)

test.describe('Goal card status information', () => {
  test('shows the latest status on each agreed-plan confirmation card', async ({ page, openSentencePlan }) => {
    const { plan } = await openSentencePlan({
      plan: builder =>
        builder
          .withGoal({
            title: 'Active goal',
            areaOfNeed: 'accommodation',
            status: 'ACTIVE',
            steps: [{ actor: 'probation_practitioner', description: 'Complete a step', status: 'COMPLETED' }],
            notes: [{ type: 'UPDATED', note: 'Progress noted' }],
          })
          .withGoal({
            title: 'Removed goal',
            areaOfNeed: 'accommodation',
            status: 'REMOVED',
          })
          .withAgreementStatus('AGREED'),
    })

    const expectUpdatedStatus = async (path: string) => {
      await page.goto(`/sentence-plan/v1.0/goal/${plan.goals[0].uuid}/${path}`)
      const card = page.getByTestId('goal-summary-card')
      await expect(card).toBeVisible()
      if (flagEnabled) {
        await expect(card).toContainText(datedStatus('Updated'))
      } else {
        await expect(card).not.toContainText(datedStatus('Updated'))
      }
    }
    await expectUpdatedStatus('confirm-achieved-goal')
    await expectUpdatedStatus('confirm-if-achieved')
    await expectUpdatedStatus('confirm-remove-goal')

    await page.goto(`/sentence-plan/v1.0/goal/${plan.goals[1].uuid}/confirm-readd-goal`)
    const removedCard = page.getByTestId('goal-summary-card')
    await expect(removedCard).toBeVisible()
    await expect(removedCard).toContainText(datedStatus('Removed'))
  })

  test('shows the latest status on the draft delete confirmation card', async ({ page, openSentencePlan }) => {
    const { plan } = await openSentencePlan({
      plan: builder =>
        builder.withGoal({
          title: 'Draft goal',
          areaOfNeed: 'accommodation',
          status: 'ACTIVE',
        }),
    })

    await page.goto(`/sentence-plan/v1.0/goal/${plan.goals[0].uuid}/confirm-delete-goal`)
    const card = page.getByTestId('goal-summary-card')
    await expect(card).toBeVisible()
    if (flagEnabled) {
      await expect(card).toContainText(datedStatus('Added'))
    } else {
      await expect(card).not.toContainText(datedStatus('Added'))
    }
  })

  test('shows each history card status as it was at that event', async ({ page, openSentencePlan }) => {
    await openSentencePlan({
      plan: builder =>
        builder
          .withGoal({
            title: 'History goal',
            areaOfNeed: 'accommodation',
            status: 'ACTIVE',
            notes: [{ type: 'UPDATED', note: 'Goal updated' }],
          })
          .withAgreementStatus('AGREED'),
    })

    await page.goto('/sentence-plan/v1.0/plan/plan-history')
    await page.getByRole('button', { name: 'Show all sections' }).click()
    const cards = page.getByTestId('goal-summary-card-history')
    await expect(cards).toHaveCount(2)
    if (flagEnabled) {
      await expect(cards.filter({ hasText: datedStatus('Added') })).toHaveCount(1)
      await expect(cards.filter({ hasText: datedStatus('Updated') })).toHaveCount(1)
    } else {
      await expect(cards.filter({ hasText: datedStatus('Added') })).toHaveCount(0)
      await expect(cards.filter({ hasText: datedStatus('Updated') })).toHaveCount(0)
    }
  })
})
