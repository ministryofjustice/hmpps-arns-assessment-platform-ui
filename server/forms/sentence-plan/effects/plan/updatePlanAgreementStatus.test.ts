import { updatePlanAgreementStatus } from './updatePlanAgreementStatus'
import type { SentencePlanContext, SentencePlanEffectsDeps } from '../types'
import type { User } from '../../../../interfaces/user'

jest.mock('@ministryofjustice/hmpps-azure-telemetry', () => ({
  telemetry: { trackEvent: jest.fn() },
}))

const user: User = {
  id: 'user-1',
  name: 'Fallback User',
  authSource: 'HMPPS_AUTH',
}

const createMockContext = (answers: Record<string, unknown>) => {
  const data: Record<string, unknown> = {
    assessmentUuid: 'assessment-1',
    planAgreementsCollectionUuid: 'agreements-collection-1',
  }

  return {
    getSession: jest.fn(() => ({})),
    getState: jest.fn((key: string) => (key === 'user' ? user : undefined)),
    getData: jest.fn((key: string) => data[key]),
    getAnswer: jest.fn((key: string) => answers[key]),
  } as unknown as SentencePlanContext
}

const createDeps = () => {
  return {
    api: {
      executeCommands: jest.fn().mockResolvedValue([]),
    },
  } as unknown as SentencePlanEffectsDeps
}

const getSavedAnswers = (deps: SentencePlanEffectsDeps) => {
  const [command] = (deps.api.executeCommands as jest.Mock).mock.calls[0]
  return command.answers
}

describe('updatePlanAgreementStatus', () => {
  it('should save optional notes entered under the "yes" option as notes', async () => {
    const deps = createDeps()
    const context = createMockContext({
      plan_agreement_question: 'yes',
      plan_agreement_notes_yes: 'Agreed during supervision',
    })

    await updatePlanAgreementStatus(deps)(context)

    expect(getSavedAnswers(deps)).toEqual(
      expect.objectContaining({
        agreement_question: { type: 'Single', value: 'yes' },
        notes: { type: 'Single', value: 'Agreed during supervision' },
      }),
    )
  })

  it('should save the standalone notes field as notes', async () => {
    const deps = createDeps()
    const context = createMockContext({
      plan_agreement_question: 'no',
      plan_agreement_details_no: 'Does not agree with the goals',
      plan_agreement_notes: 'Will revisit next session',
    })

    await updatePlanAgreementStatus(deps)(context)

    expect(getSavedAnswers(deps)).toEqual(
      expect.objectContaining({
        details_no: { type: 'Single', value: 'Does not agree with the goals' },
        notes: { type: 'Single', value: 'Will revisit next session' },
      }),
    )
  })

  it('should not save optional notes when none are entered', async () => {
    const deps = createDeps()
    const context = createMockContext({
      plan_agreement_question: 'could_not_answer',
      plan_agreement_details_could_not_answer: 'Not available',
    })

    await updatePlanAgreementStatus(deps)(context)

    expect(getSavedAnswers(deps)).not.toHaveProperty('notes')
  })
})
