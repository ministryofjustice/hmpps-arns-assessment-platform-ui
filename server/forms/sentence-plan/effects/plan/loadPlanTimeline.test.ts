import { TimelineItem } from '../../../../interfaces/aap-api/dataModel'
import { SentencePlanContext, SentencePlanEffectsDeps } from '../types'
import { loadPlanTimeline } from './loadPlanTimeline'

const user = { id: 'user-1', name: 'Test User' }
const planIdentifier = { type: 'UUID', uuid: 'plan' }
const eventTypes = ['GOAL_CREATED', 'GOAL_ACHIEVED', 'GOAL_REMOVED', 'GOAL_READDED', 'GOAL_UPDATED', 'GOAL_DELETED']

const event = (position: number): TimelineItem => ({
  uuid: `event-${position}`,
  position,
  assessment: 'plan',
  event: 'CUSTOM',
  customType: 'GOAL_CREATED',
  timestamp: '2026-01-01T10:00:00Z',
  data: {},
})

const page = (pageNumber: number, totalPages: number, timeline: TimelineItem[] = []) => ({
  timeline,
  pageInfo: { pageNumber, totalPages },
})

const setup = (enabled = true) => {
  const executeQuery = jest.fn()
  const setData = jest.fn()
  const context = {
    getData: jest.fn((key: string) => (key === 'featureFlags' ? { planAgreementUpdatesEnabled: enabled } : undefined)),
    getState: jest.fn(() => user),
    getSession: jest.fn(() => ({ sessionDetails: { planIdentifier } })),
    setData,
  } as unknown as SentencePlanContext
  const deps = { api: { executeQuery } } as unknown as SentencePlanEffectsDeps

  return { context, deps, executeQuery, setData }
}

describe('loadPlanTimeline', () => {
  it('combines all timeline pages', async () => {
    const { context, deps, executeQuery, setData } = setup()
    const firstPage = Array.from({ length: 50 }, (_, index) => event(index))
    const secondPage = [event(50)]
    const thirdPage = [event(51)]
    executeQuery
      .mockResolvedValueOnce(page(0, 3, firstPage))
      .mockResolvedValueOnce(page(1, 3, secondPage))
      .mockResolvedValueOnce(page(2, 3, thirdPage))

    await loadPlanTimeline(deps)(context)

    expect(executeQuery).toHaveBeenCalledTimes(3)
    const query = { type: 'TimelineQuery', includeCustomTypes: eventTypes, assessmentIdentifier: planIdentifier, user }
    expect(executeQuery).toHaveBeenNthCalledWith(1, query)
    expect(executeQuery).toHaveBeenNthCalledWith(2, { ...query, pageNumber: 1 })
    expect(executeQuery).toHaveBeenNthCalledWith(3, { ...query, pageNumber: 2 })
    expect(setData).toHaveBeenCalledWith('planTimeline', [...firstPage, ...secondPage, ...thirdPage])
  })

  it.each([0, 1])('makes one request when totalPages is %i', async totalPages => {
    const { context, deps, executeQuery, setData } = setup()
    executeQuery.mockResolvedValue(page(0, totalPages))

    await loadPlanTimeline(deps)(context)

    expect(executeQuery).toHaveBeenCalledTimes(1)
    expect(setData).toHaveBeenCalledWith('planTimeline', [])
  })

  it('loads only the first page when the feature flag is off', async () => {
    const { context, deps, executeQuery, setData } = setup(false)
    const firstPage = [event(0)]
    executeQuery.mockResolvedValue(page(0, 3, firstPage))

    await loadPlanTimeline(deps)(context)

    expect(executeQuery).toHaveBeenCalledTimes(1)
    expect(setData).toHaveBeenCalledWith('planTimeline', firstPage)
  })

  it('throws an error if a later page fails', async () => {
    const { context, deps, executeQuery, setData } = setup()
    const error = new Error('Timeline request failed')
    executeQuery.mockResolvedValueOnce(page(0, 2)).mockRejectedValueOnce(error)

    await expect(loadPlanTimeline(deps)(context)).rejects.toBe(error)
    expect(setData).not.toHaveBeenCalled()
  })

  it('fails when pagination details are missing', async () => {
    const { context, deps, executeQuery, setData } = setup()
    executeQuery.mockResolvedValue({ timeline: [] })

    await expect(loadPlanTimeline(deps)(context)).rejects.toThrow('Plan timeline pagination details are required')
    expect(setData).not.toHaveBeenCalled()
  })
})
