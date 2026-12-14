import { createTestEffectContext } from '@ministryofjustice/hmpps-forge/core/testing'
import { runMigration } from './runMigration'
import { StrengthsAndNeedsContext } from '../types'
import { formVersionOf } from '../../constants/formVersion'
import { sanMigrations } from '../../migration/registry'
import { shouldMigrate } from '../../migration/migrationUtils'
import { queueCommands } from '../assessment/pendingCommands'
import { SanAuditEvent } from '../../auditEvents'
import { SanMigration } from '../../migration/sanMigration'
import { Properties, Values } from '../../../../interfaces/aap-api/dataModel'
import { Question as AccommodationV1Question } from '../../versions/v1.0/journeys/accommodation/constants/question'
import { Question as AccommodationV2Question } from '../../versions/v2.0/journeys/accommodation/constants/question'
import { CommonOption } from '../../versions/v1.0/constants/commonOption'
import { Option } from '../../versions/v1.0/journeys/accommodation/constants/option'

jest.mock('../../constants/formVersion', () => ({
  formVersionOf: jest.fn(),
}))

jest.mock('../../migration/registry', () => ({
  sanMigrations: [] as SanMigration[],
}))

jest.mock('../../migration/migrationUtils', () => ({
  shouldMigrate: jest.fn(),
}))

jest.mock('../assessment/pendingCommands', () => ({
  queueCommands: jest.fn(),
}))

const assessmentUuid = 'e8f1a0a4-0000-4000-8000-000000000001'
const createdAt = '2026-12-11T09:30:45.951Z'
const user = { id: 'test.user', name: 'Test User', authSource: 'HMPPS_AUTH' as const, token: 'test-token' }

const mockSanMigration: jest.Mocked<SanMigration> = {
  from: 'v1.0',
  to: 'v2.0',
  migrate: jest.fn(),
}

const setup = ({
  answers = {},
  properties = {},
  formVersion = 'v1.0',
  maxUpliftVersion = 'v2.0',
}: {
  answers?: Record<string, Values>
  properties?: Properties
  formVersion?: string
  maxUpliftVersion?: string
} = {}) => {
  const assessment = {
    assessmentUuid,
    createdAt,
    formVersion,
    answers,
    properties,
  }

  const context = createTestEffectContext({
    session: {
      handoverContext: {
        maxUpliftVersion,
      },
    },
    data: { assessment },
    state: { user, requestId: 'request-id' },
  }) as unknown as StrengthsAndNeedsContext

  return { context, assessment }
}

describe('runMigration', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    sanMigrations.splice(0, sanMigrations.length, mockSanMigration)
    jest.mocked(formVersionOf).mockReturnValue('v1.0')
  })

  test('does not migrate when shouldMigrate returns false', async () => {
    const { context, assessment } = setup({
      properties: { SAN_ASSESSMENT_TYPE: { type: 'Single', value: 'COMMUNITY' } },
    })
    jest.mocked(shouldMigrate).mockReturnValue(false)

    await runMigration()(context)

    expect(formVersionOf).toHaveBeenCalledWith(assessment.formVersion)
    expect(shouldMigrate).toHaveBeenCalledWith(
      mockSanMigration,
      assessment.createdAt,
      assessment.properties,
      'v2.0',
      'v1.0',
    )
    expect(mockSanMigration.migrate).not.toHaveBeenCalled()
    expect(queueCommands).not.toHaveBeenCalled()
  })

  test('queues only UpdateFormVersionCommand and skips migration when SAN_ASSESSMENT_TYPE is CUSTODY', async () => {
    const { context } = setup({
      properties: { SAN_ASSESSMENT_TYPE: { type: 'Single', value: 'CUSTODY' } },
    })
    jest.mocked(shouldMigrate).mockReturnValue(true)

    await runMigration()(context)

    expect(mockSanMigration.migrate).not.toHaveBeenCalled()
    expect(queueCommands).toHaveBeenCalledTimes(1)
    expect(queueCommands).toHaveBeenCalledWith(context, [
      {
        command: {
          type: 'UpdateFormVersionCommand',
          assessmentUuid,
          user,
          version: 'v2.0',
        },
        mapToOasys: false,
        audit: {
          action: SanAuditEvent.UPDATE_FORM_VERSION,
          details: {},
        },
      },
    ])
  })

  test('queues only UpdateFormVersionCommand when migrate returns no answer or property changes', async () => {
    const { context } = setup({
      answers: {
        [AccommodationV1Question.accommodation_changes]: {
          type: 'Single',
          value: CommonOption.making_changes,
        },
      },
      properties: { SAN_ASSESSMENT_TYPE: { type: 'Single', value: 'COMMUNITY' } },
    })
    jest.mocked(shouldMigrate).mockReturnValue(true)

    mockSanMigration.migrate.mockReturnValue({
      answers: {
        [AccommodationV1Question.accommodation_changes]: CommonOption.making_changes,
      },
      properties: { SAN_ASSESSMENT_TYPE: 'COMMUNITY' },
    })

    await runMigration()(context)

    expect(mockSanMigration.migrate).toHaveBeenCalledWith({
      answers: {
        [AccommodationV1Question.accommodation_changes]: CommonOption.making_changes,
      },
      properties: { SAN_ASSESSMENT_TYPE: 'COMMUNITY' },
    })
    expect(queueCommands).toHaveBeenCalledTimes(1)
    expect(queueCommands).toHaveBeenCalledWith(context, [
      {
        command: {
          type: 'UpdateFormVersionCommand',
          assessmentUuid,
          user,
          version: 'v2.0',
        },
        mapToOasys: false,
        audit: {
          action: SanAuditEvent.UPDATE_FORM_VERSION,
          details: {},
        },
      },
    ])
  })

  test('queues UpdateAssessmentAnswersCommand and UpdateAssessmentPropertiesCommand when answers and properties are added, updated, or removed', async () => {
    const { context } = setup({
      answers: {
        // Same in v1 and v2
        [AccommodationV1Question.accommodation_changes]: {
          type: 'Single',
          value: CommonOption.making_changes,
        },
        // Renamed in v2 -> community_suitable_housing_concerns
        [AccommodationV1Question.suitable_housing_concerns]: {
          type: 'Single',
          value: CommonOption.no,
        },
        // Not in v2
        [AccommodationV1Question.living_with]: {
          type: 'Single',
          value: Option.family,
        },
      },
      properties: {
        SAN_ASSESSMENT_TYPE: { type: 'Single', value: 'COMMUNITY' },
      },
    })
    jest.mocked(shouldMigrate).mockReturnValue(true)

    mockSanMigration.migrate.mockReturnValue({
      answers: {
        [AccommodationV1Question.accommodation_changes]: CommonOption.making_changes,
        [AccommodationV2Question.community_suitable_housing_concerns]: CommonOption.no,
      },
      properties: {
        SAN_ASSESSMENT_TYPE: 'COMMUNITY',
        accommodation_section_complete: 'NO',
      },
    })

    await runMigration()(context)

    expect(queueCommands).toHaveBeenCalledTimes(1)
    expect(queueCommands).toHaveBeenCalledWith(context, [
      {
        command: {
          type: 'UpdateFormVersionCommand',
          assessmentUuid,
          user,
          version: 'v2.0',
        },
        mapToOasys: false,
        audit: {
          action: SanAuditEvent.UPDATE_FORM_VERSION,
          details: {},
        },
      },
      {
        command: {
          type: 'UpdateAssessmentAnswersCommand',
          assessmentUuid,
          user,
          added: {
            [AccommodationV2Question.community_suitable_housing_concerns]: {
              type: 'Single',
              value: CommonOption.no,
            },
          },
          removed: [AccommodationV1Question.suitable_housing_concerns, AccommodationV1Question.living_with],
        },
        mapToOasys: false,
        audit: {
          action: SanAuditEvent.EDIT_ANSWERS,
          details: {
            changedFields: [
              AccommodationV1Question.suitable_housing_concerns,
              AccommodationV1Question.living_with,
              AccommodationV2Question.community_suitable_housing_concerns,
            ],
          },
        },
      },
      {
        command: {
          type: 'UpdateAssessmentPropertiesCommand',
          assessmentUuid,
          user,
          added: {
            accommodation_section_complete: { type: 'Single', value: 'NO' },
          },
          removed: [],
        },
        mapToOasys: false,
        audit: {
          action: SanAuditEvent.EDIT_PROPERTIES,
          details: {
            changedFields: ['accommodation_section_complete'],
          },
        },
      },
    ])
  })
})
