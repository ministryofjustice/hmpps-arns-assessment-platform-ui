import { createTestEffectContext } from '@ministryofjustice/hmpps-forge/core/testing'
import { runMigration } from './runMigration'
import { StrengthsAndNeedsContext } from '../types'
import { Question } from '../../versions/v2.0/journeys/thinking-behaviours-and-attitudes/constants/question'
import { CommonOption } from '../../versions/v2.0/constants/commonOption'
import { queueCommands } from '../assessment/pendingCommands'
import { Values } from '../../../../interfaces/aap-api/dataModel'

const assessmentUuid = 'e8f1a0a4-0000-4000-8000-000000000001'
const user = { id: 'test.user', name: 'Test User', authSource: 'HMPPS_AUTH' as const, token: 'test-token' }
const answersList: Record<string, Values> = {
  [Question.thinking_behaviours_attitudes_changes]: {
    type: 'Single',
    value: CommonOption.does_not_want_to_make_changes,
  },
  [Question.thinking_behaviours_attitudes_risk_sexual_harm]: {
    type: 'Single',
    value: CommonOption.no,
  },
}

jest.mock('../assessment/pendingCommands', () => ({
  queueCommands: jest.fn(),
}))

const setup = (answers?: Record<string, Values>, maxUpliftVersion?: string, formVersion?: string) => {
  const context = createTestEffectContext({
    session: {
      handoverContext: {
        maxUpliftVersion,
      },
    },
    data: { assessmentUuid, assessment: { answers, formVersion } },
    state: { user, requestId: 'request-id' },
  }) as unknown as StrengthsAndNeedsContext

  return { context }
}

describe('Should migrate version check', () => {
  it('should not migrate if maxUpliftVersion is older than formVersion', async () => {
    const { context } = setup(answersList, 'v1.0', 'v2.0')

    await runMigration()(context)

    expect(queueCommands).not.toHaveBeenCalled()
  })
  it('should not migrate if maxUpliftVersion is equal to formVersion', async () => {
    const { context } = setup(answersList, 'v2.0', 'v2.0')

    await runMigration()(context)

    expect(queueCommands).not.toHaveBeenCalled()
  })
  it('should not migrate if maxUpliftVersion is null', async () => {
    const { context } = setup(answersList, undefined, 'v1.0')

    await runMigration()(context)

    expect(queueCommands).not.toHaveBeenCalled()
  })
  it('should not migrate if answers are empty', async () => {
    const { context } = setup(undefined, 'v2.0', 'v1.0')

    await runMigration()(context)

    expect(queueCommands).not.toHaveBeenCalled()
  })
  it('should not migrate if answers only have thinking_behaviours_attitudes_risk_sexual_harm', async () => {
    const answer: Record<string, Values> = {
      [Question.thinking_behaviours_attitudes_risk_sexual_harm]: {
        type: 'Single',
        value: CommonOption.no,
      },
    }
    const { context } = setup(answer, 'v2.0', 'v1.0')

    await runMigration()(context)

    expect(queueCommands).not.toHaveBeenCalled()
  })
  it('should not migrate if version does not exist for migration', async () => {
    const { context } = setup(undefined, 'v2.0', 'v3.0')

    await runMigration()(context)

    expect(queueCommands).not.toHaveBeenCalled()
  })
})
