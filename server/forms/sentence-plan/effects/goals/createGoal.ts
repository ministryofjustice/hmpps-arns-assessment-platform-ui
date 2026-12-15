import { BadRequest } from 'http-errors'
import { trackBusinessEvent } from '../telemetry/trackBusinessEvent'
import { SentencePlanContext, SentencePlanEffectsDeps } from '../types'
import { wrapAll } from '../../../../data/aap-api/wrappers'
import {
  getRequiredEffectContext,
  calculateTargetDate,
  determineGoalStatus,
  buildGoalProperties,
  buildGoalAnswers,
  getPractitionerName,
} from './goalUtils'
import { GoalSnapshotData } from './goalSnapshot'
import { getGoalTitleCharacterCount, hashGoalText, matchSuggestedGoal } from '../../../../utils/goalTelemetry'
import { areasOfNeed } from '../../versions/v1.0/constants'
import { publishGoalsAddedEvent } from '../domain-events/publishGoalsDomainEvent'

/**
 * Create a new goal
 *
 * Uses the GOALS collection UUID from derived data, or creates the collection
 * if it doesn't exist. Stores the goal UUID in context for navigation to add-steps.
 *
 * Form fields used:
 * - goal_title: Goal title
 * - areaOfNeed (param): Primary area of need slug
 * - related_areas_of_need: Related areas (if applicable)
 * - can_start_now: 'yes' or 'no'
 * - target_date_option: Target date option
 * - custom_target_date: Custom date (if set_another_date)
 */
export const createGoal = (deps: SentencePlanEffectsDeps) => async (context: SentencePlanContext) => {
  const { user, assessmentUuid } = getRequiredEffectContext(context, 'createGoal')
  const areaOfNeedSlug = context.getRequestParam('areaOfNeed')

  if (!areaOfNeedSlug) {
    throw new BadRequest('Area of need is required to create a goal')
  }

  // Get form answers
  const goalTitle = context.getAnswer('goal_title')
  const relatedAreas = context.getAnswer('related_areas_of_need') ?? []
  const canStartNow = context.getAnswer('can_start_now')
  const targetDateOption = context.getAnswer('target_date_option')
  const customDate = context.getAnswer('custom_target_date')

  // Calculate target date and status
  const targetDate = calculateTargetDate(canStartNow, targetDateOption, customDate)
  const status = determineGoalStatus(canStartNow)

  // Get or create GOALS collection
  let goalsCollectionUuid = context.getData('goalsCollectionUuid')

  if (!goalsCollectionUuid) {
    const createResult = await deps.api.executeCommand({
      type: 'CreateCollectionCommand',
      name: 'GOALS',
      assessmentUuid,
      user,
    })

    goalsCollectionUuid = createResult.collectionUuid
  }

  const properties = buildGoalProperties(status)
  const answers = buildGoalAnswers(goalTitle, areaOfNeedSlug, relatedAreas, targetDate)

  // Create the goal
  const addResult = await deps.api.executeCommand({
    type: 'AddCollectionItemCommand',
    collectionUuid: goalsCollectionUuid,
    properties: wrapAll(properties),
    answers: wrapAll(answers),
    assessmentUuid,
    user,
  })

  // Store goal UUID for redirect to add-steps
  context.setData('activeGoalUuid', addResult.collectionItemUuid)

  const goalSnapshot: GoalSnapshotData = {
    status,
    targetDate: targetDate ?? undefined,
    statusDate: properties.status_date,
    areaOfNeed: areaOfNeedSlug,
    relatedAreasOfNeed: relatedAreas,
    steps: [],
  }

  await deps.api.executeCommand({
    type: 'UpdateCollectionItemPropertiesCommand',
    collectionItemUuid: addResult.collectionItemUuid,
    added: {},
    removed: [],
    timeline: {
      type: 'GOAL_CREATED',
      data: {
        goalUuid: addResult.collectionItemUuid,
        goalTitle,
        createdBy: getPractitionerName(context, user),
        goalSnapshot,
      },
    },
    assessmentUuid,
    user,
  })

  const selectedArea = areasOfNeed.find(area => area.slug === areaOfNeedSlug)
  const goalMatch = matchSuggestedGoal(goalTitle as string, selectedArea?.goals ?? [])

  trackBusinessEvent(context, 'CREATE_GOAL_PAGE_SUBMITTED', {
    assessmentUuid,
    goalUuid: addResult.collectionItemUuid,
    goalStatus: status,
    areaOfNeed: areaOfNeedSlug,
    isRelatedToOtherAreas: relatedAreas.length > 0 ? 'yes' : 'no',
    relatedAreasOfNeed: relatedAreas.join(','),
    relatedAreasCount: String(relatedAreas.length),
    targetDateOption: targetDateOption ?? '',
    targetDate: targetDate ?? '',
    goalTitleHash: hashGoalText(goalTitle as string),
    suggestedGoalMatch: goalMatch.matchRating ?? 'no match',
    suggestedGoalMatchPercentage: String(goalMatch.matchPercentage),
    suggestedGoalTitle:
      goalMatch.matchRating === 'exact' || goalMatch.matchRating === 'high'
        ? (goalMatch.suggestedGoalTitle ?? '')
        : 'N/A',
    goalTitleCharacterCount: String(getGoalTitleCharacterCount(goalTitle as string)),
  })

  await publishGoalsAddedEvent(deps, context, addResult.collectionItemUuid)
}
