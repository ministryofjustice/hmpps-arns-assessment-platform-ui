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

const answersDefaultValue: Record<string, Values> = {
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
  test.each([
    { answers: answersList, maxUpliftVersion: 'v1.0', formVersion: 'v2.0' },
    { answers: answersList, maxUpliftVersion: 'v2.0', formVersion: 'v3.0' },
    { answers: answersList, maxUpliftVersion: 'v1.0', formVersion: 'v1.0' },
    { answers: answersList, maxUpliftVersion: null, formVersion: 'v2.0' },
    { answers: answersList, maxUpliftVersion: undefined, formVersion: 'v2.0' },
    { answers: answersList, maxUpliftVersion: '', formVersion: 'v2.0' },
    { answers: {}, maxUpliftVersion: 'v1.0', formVersion: 'v2.0' },
    { answers: answersDefaultValue, maxUpliftVersion: 'v1.0', formVersion: 'v2.0' },
  ])(
    'commands should not be executed when answers are $answers and maxUpliftVersion is $maxUpliftVersion and formVersion is $formVersion',
    async ({ answers, maxUpliftVersion, formVersion }) => {
      const { context } = setup(answers, maxUpliftVersion, formVersion)

      await runMigration()(context)

      expect(queueCommands).not.toHaveBeenCalled()
    },
  )
})
