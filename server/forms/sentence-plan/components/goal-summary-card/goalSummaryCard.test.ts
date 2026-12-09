import nunjucks from 'nunjucks'
import { StructureType } from '@ministryofjustice/hmpps-forge/core/authoring'
import { EvaluatedBlock } from '@ministryofjustice/hmpps-forge/core/components'
import {
  GoalSummaryCardAgreed,
  GoalSummaryCardDraft,
  GoalSummaryCardHistory,
  GoalAction,
  GoalStep,
} from './goalSummaryCard'

const nunjucksEnv = nunjucks.configure(
  [
    'server/views',
    'server/forms',
    'packages/form-engine-moj-components/src/',
    'node_modules/govuk-frontend/dist/',
    'node_modules/@ministryofjustice/frontend/',
  ],
  { autoescape: true },
)

describe('goal summary card', () => {
  const baseBlock = {
    type: StructureType.BLOCK,
    goalTitle: 'My goal',
    goalStatus: 'ACTIVE',
    areaOfNeed: 'accommodation',
    relatedAreasOfNeed: ['employment and education', 'finances'],
    steps: [] as GoalStep[],
    actions: [] as GoalAction[],
  }

  it('renders capitalised area of need labels on agreed cards', async () => {
    const html = await GoalSummaryCardAgreed.render(
      {
        ...baseBlock,
        variant: 'goalSummaryCardAgreed',
      } as EvaluatedBlock<GoalSummaryCardAgreed>,
      nunjucksEnv,
    )

    expect(html).toContain('Area of need: accommodation')
    expect(html).toContain('Also linked to: employment and education; finances')
  })

  it('renders capitalised area of need labels on draft cards', async () => {
    const html = await GoalSummaryCardDraft.render(
      {
        ...baseBlock,
        variant: 'goalSummaryCardDraft',
      } as EvaluatedBlock<GoalSummaryCardDraft>,
      nunjucksEnv,
    )

    expect(html).toContain('Area of need: accommodation')
    expect(html).toContain('Also linked to: employment and education; finances')
  })

  it('renders capitalised area of need labels on history cards', async () => {
    const html = await GoalSummaryCardHistory.render(
      {
        ...baseBlock,
        variant: 'goalSummaryCardHistory',
      } as EvaluatedBlock<GoalSummaryCardHistory>,
      nunjucksEnv,
    )

    expect(html).toContain('Area of need: accommodation')
    expect(html).toContain('Also relates to: employment and education; finances')
  })

  it('renders status information on agreed and draft cards', async () => {
    const agreedHtml = await GoalSummaryCardAgreed.render(
      {
        ...baseBlock,
        variant: 'goalSummaryCardAgreed',
        statusInformation: 'Updated on 20 December 2026.',
      } as EvaluatedBlock<GoalSummaryCardAgreed>,
      nunjucksEnv,
    )
    const draftHtml = await GoalSummaryCardDraft.render(
      {
        ...baseBlock,
        variant: 'goalSummaryCardDraft',
        statusInformation: 'Added on 20 December 2026.',
      } as EvaluatedBlock<GoalSummaryCardDraft>,
      nunjucksEnv,
    )

    expect(agreedHtml).toContain('<p>Updated on 20 December 2026.</p>')
    expect(draftHtml).toContain('<p>Added on 20 December 2026.</p>')
  })

  it('uses the lifecycle status information instead of duplicating the achieved date', async () => {
    const html = await GoalSummaryCardAgreed.render(
      {
        ...baseBlock,
        variant: 'goalSummaryCardAgreed',
        goalStatus: 'ACHIEVED',
        statusDate: '20 December 2026',
        statusInformation: 'Achieved on 20 December 2026.',
      } as EvaluatedBlock<GoalSummaryCardAgreed>,
      nunjucksEnv,
    )

    expect(html).toContain('Achieved on 20 December 2026.')
    expect(html).not.toContain('Marked as achieved on 20 December 2026.')
  })

  it('keeps the removed-goal note alongside lifecycle status information', async () => {
    const html = await GoalSummaryCardAgreed.render(
      {
        ...baseBlock,
        variant: 'goalSummaryCardAgreed',
        goalStatus: 'REMOVED',
        statusInformation: 'Removed on 20 December 2026.',
        notes: [{ type: 'REMOVED', note: 'No longer relevant' }],
      } as EvaluatedBlock<GoalSummaryCardAgreed>,
      nunjucksEnv,
    )

    expect(html).toContain('Removed on 20 December 2026.')
    expect(html).toContain('No longer relevant')
  })

  it('renders the history event status before the future-goal information', async () => {
    const html = await GoalSummaryCardHistory.render(
      {
        ...baseBlock,
        variant: 'goalSummaryCardHistory',
        goalStatus: 'FUTURE',
        statusInformation: 'Added on 20 December 2026.',
      } as EvaluatedBlock<GoalSummaryCardHistory>,
      nunjucksEnv,
    )

    expect(html).toContain('Added on 20 December 2026.')
    expect(html.indexOf('Added on 20 December 2026.')).toBeLessThan(html.indexOf('This is a future goal.'))
  })

  it('does not duplicate achieved dates on history cards with status information', async () => {
    const html = await GoalSummaryCardHistory.render(
      {
        ...baseBlock,
        variant: 'goalSummaryCardHistory',
        goalStatus: 'ACHIEVED',
        statusDate: '20 December 2026',
        statusInformation: 'Achieved on 20 December 2026.',
      } as EvaluatedBlock<GoalSummaryCardHistory>,
      nunjucksEnv,
    )

    expect(html).toContain('Achieved on 20 December 2026.')
    expect(html).not.toContain('Marked as achieved on 20 December 2026.')
  })

  it('uses "X of Y" wording for agreed card step counters', async () => {
    const html = await GoalSummaryCardAgreed.render(
      {
        ...baseBlock,
        variant: 'goalSummaryCardAgreed',
        steps: [
          { actor: 'John Smith', description: 'Do the first thing', status: 'COMPLETED' },
          { actor: 'John Smith', description: 'Do the second thing', status: 'NOT_STARTED' },
        ],
      } as EvaluatedBlock<GoalSummaryCardAgreed>,
      nunjucksEnv,
    )

    expect(html).toContain('1 of 2 steps completed.')
  })

  it('uses "step completed" wording when there is one step on agreed cards', async () => {
    const html = await GoalSummaryCardAgreed.render(
      {
        ...baseBlock,
        variant: 'goalSummaryCardAgreed',
        steps: [{ actor: 'John Smith', description: 'Do the thing', status: 'COMPLETED' }],
      } as EvaluatedBlock<GoalSummaryCardAgreed>,
      nunjucksEnv,
    )

    expect(html).toContain('1 of 1 step completed.')
  })

  it('uses "step completed" wording when there is one step on history cards', async () => {
    const html = await GoalSummaryCardHistory.render(
      {
        ...baseBlock,
        variant: 'goalSummaryCardHistory',
        steps: [{ actor: 'John Smith', description: 'Do the thing', status: 'COMPLETED' }],
      } as EvaluatedBlock<GoalSummaryCardHistory>,
      nunjucksEnv,
    )

    expect(html).toContain('1 of 1 step completed.')
  })

  it('renders data-ai-id on an action link when dataAiId is set', async () => {
    const block = {
      ...baseBlock,
      variant: 'goalSummaryCardAgreed',
      actions: [
        { text: 'Update', href: '/goal/123/update-goal-steps', dataAiId: 'update-goal-inline-link' },
      ] as GoalAction[],
    } as EvaluatedBlock<GoalSummaryCardAgreed>

    const html = await GoalSummaryCardAgreed.render(block, nunjucksEnv)

    expect(html).toContain('data-ai-id="update-goal-inline-link"')
  })
})
