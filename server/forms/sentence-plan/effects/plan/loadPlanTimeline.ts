import { InternalServerError } from 'http-errors'
import { SentencePlanContext, SentencePlanEffectsDeps } from '../types'

const goalTimelineEventTypes = [
  'GOAL_CREATED',
  'GOAL_ACHIEVED',
  'GOAL_REMOVED',
  'GOAL_READDED',
  'GOAL_UPDATED',
  'GOAL_DELETED',
]

const queryPlanTimeline = (deps: SentencePlanEffectsDeps, context: SentencePlanContext, pageNumber?: number) => {
  const user = context.getState('user')!
  const sessionDetails = context.getSession()!.sessionDetails

  if (!user) {
    throw new InternalServerError('User is required to load plan timeline')
  }

  if (!sessionDetails?.planIdentifier) {
    throw new InternalServerError('Plan identifier is required to load plan timeline')
  }

  return deps.api.executeQuery({
    type: 'TimelineQuery',
    includeCustomTypes: goalTimelineEventTypes,
    assessmentIdentifier: sessionDetails.planIdentifier,
    user,
    ...(pageNumber === undefined ? {} : { pageNumber }),
  })
}

/**
 * Load timeline events for goal lifecycle changes from the API.
 *
 * Fetches GOAL_CREATED, GOAL_ACHIEVED, GOAL_REMOVED, GOAL_READDED, GOAL_UPDATED, and GOAL_DELETED timeline events
 * and stores the raw timeline items for downstream transformation by
 * derivePlanHistoryEntries.
 *
 * Sets Data('planTimeline') to the first page, or all pages when plan agreement updates are enabled.
 */
export const loadPlanTimeline = (deps: SentencePlanEffectsDeps) => async (context: SentencePlanContext) => {
  const result = await queryPlanTimeline(deps, context)
  const featureFlags = context.getData('featureFlags') as Record<string, boolean> | undefined
  const timeline = [...(result.timeline ?? [])]

  if (featureFlags?.planAgreementUpdatesEnabled) {
    const { pageInfo } = result
    if (!pageInfo || pageInfo.pageNumber !== 0 || !Number.isInteger(pageInfo.totalPages) || pageInfo.totalPages < 0) {
      throw new InternalServerError('Plan timeline pagination details are required')
    }

    for (let pageNumber = 1; pageNumber < pageInfo.totalPages; pageNumber += 1) {
      // eslint-disable-next-line no-await-in-loop -- Limit concurrent requests for plans with long histories.
      const nextPage = await queryPlanTimeline(deps, context, pageNumber)
      timeline.push(...nextPage.timeline)
    }
  }

  context.setData('planTimeline', timeline)
}
