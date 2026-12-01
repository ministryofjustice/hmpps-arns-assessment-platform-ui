import { TimelineItem } from '../../../../interfaces/aap-api/dataModel'
import { DerivedGoal, HistoricPlanData, SentencePlanContext } from '../types'
import { deriveGoalStatusInformation, deriveGoalStatusInformationData } from './deriveGoalStatusInformation'

const createContext = (data: Record<string, unknown>, timestamp?: string) => {
  const dataStore = { ...data }
  const context = {
    getData: jest.fn((key: string) => dataStore[key]),
    setData: jest.fn((key: string, value: unknown) => {
      dataStore[key] = value
    }),
    getRequestParam: jest.fn(() => timestamp),
  } as unknown as SentencePlanContext

  return { context, dataStore }
}

const goal = (uuid: string): DerivedGoal => ({ uuid }) as DerivedGoal

const timelineItem = (goalUuid: string, customType: string, timestamp: string, position = 0): TimelineItem =>
  ({
    uuid: `${goalUuid}-${customType}`,
    position,
    assessment: 'assessment-uuid',
    event: 'CUSTOM',
    customType,
    customData: { goalUuid },
    timestamp,
    data: {},
  }) as TimelineItem

describe('deriveGoalStatusInformationData', () => {
  it('uses the latest lifecycle event and maps re-added goals to Added', () => {
    const goals = [goal('goal-1'), goal('goal-2'), goal('goal-3'), goal('goal-4')]
    const timeline = [
      timelineItem('goal-1', 'GOAL_CREATED', '2026-01-01T10:00:00Z'),
      timelineItem('goal-1', 'GOAL_UPDATED', '2026-02-01T10:00:00Z'),
      timelineItem('goal-2', 'GOAL_READDED', '2026-03-01T10:00:00Z'),
      timelineItem('goal-3', 'GOAL_ACHIEVED', '2026-04-01T10:00:00Z'),
      timelineItem('goal-4', 'GOAL_REMOVED', '2026-05-01T10:00:00Z'),
    ]

    const result = deriveGoalStatusInformationData(goals, timeline)

    expect(result.map(item => item.statusInformation)).toEqual([
      { label: 'Updated on', date: '2026-02-01T10:00:00.000Z' },
      { label: 'Added on', date: '2026-03-01T10:00:00.000Z' },
      { label: 'Achieved on', date: '2026-04-01T10:00:00.000Z' },
      { label: 'Removed on', date: '2026-05-01T10:00:00.000Z' },
    ])
  })

  it('does not treat initial step creation as an update', () => {
    const goals = [goal('goal-1')]
    const timeline = [
      timelineItem('goal-1', 'GOAL_CREATED', '2026-01-01T10:00:00Z'),
      {
        ...timelineItem('goal-1', 'GOAL_UPDATED', '2026-01-01T10:00:01Z'),
        customData: { goalUuid: 'goal-1', isInitialStepAdd: true },
      },
    ]

    const result = deriveGoalStatusInformationData(goals, timeline)

    expect(result[0].statusInformation).toEqual({ label: 'Added on', date: '2026-01-01T10:00:00.000Z' })
  })

  it('limits historic status information to events on or before the snapshot', () => {
    const goals = [goal('goal-1')]
    const timeline = [
      timelineItem('goal-1', 'GOAL_CREATED', '2026-01-01T10:00:00Z'),
      timelineItem('goal-1', 'GOAL_UPDATED', '2026-02-01T10:00:00Z'),
    ]

    const result = deriveGoalStatusInformationData(goals, timeline, new Date('2026-01-15T00:00:00Z'))

    expect(result[0].statusInformation).toEqual({ label: 'Added on', date: '2026-01-01T10:00:00.000Z' })
  })

  it('leaves goals unchanged when no matching lifecycle event exists', () => {
    const goals = [goal('goal-1')]

    expect(deriveGoalStatusInformationData(goals, [])).toEqual(goals)
  })

  it('only enriches goal data when the feature flag is enabled', () => {
    const goals = [goal('goal-1')]
    const { context, dataStore } = createContext({
      featureFlags: { planAgreementUpdatesEnabled: false },
      goals,
      planTimeline: [timelineItem('goal-1', 'GOAL_CREATED', '2026-01-01T10:00:00Z')],
    })

    deriveGoalStatusInformation()(context)

    expect(dataStore.goals).toEqual(goals)
    expect(context.setData).not.toHaveBeenCalled()
  })

  it('adds status information to the point-in-time historic goals when enabled', () => {
    const historic = {
      assessment: {},
      goals: [goal('goal-1')],
      latestAgreementStatus: 'AGREED',
      latestAgreementDate: undefined,
    } as unknown as HistoricPlanData
    const { context, dataStore } = createContext(
      {
        featureFlags: { planAgreementUpdatesEnabled: true },
        historic,
        planTimeline: [
          timelineItem('goal-1', 'GOAL_CREATED', '2026-01-01T10:00:00Z'),
          timelineItem('goal-1', 'GOAL_UPDATED', '2026-02-01T10:00:00Z'),
        ],
      },
      String(new Date('2026-01-15T00:00:00Z').getTime()),
    )

    deriveGoalStatusInformation()(context)

    expect((dataStore.historic as HistoricPlanData).goals[0].statusInformation).toEqual({
      label: 'Added on',
      date: '2026-01-01T10:00:00.000Z',
    })
  })
})
