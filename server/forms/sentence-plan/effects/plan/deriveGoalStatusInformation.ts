import { TimelineItem } from '../../../../interfaces/aap-api/dataModel'
import { DerivedGoal, GoalStatusInformation, HistoricPlanData, SentencePlanContext } from '../types'

const statusEventLabels: Record<string, GoalStatusInformation['label']> = {
  GOAL_CREATED: 'Added on',
  GOAL_READDED: 'Added on',
  GOAL_UPDATED: 'Updated on',
  GOAL_ACHIEVED: 'Achieved on',
  GOAL_REMOVED: 'Removed on',
}

const getGoalUuid = (item: TimelineItem): string | undefined => {
  const customData = item.customData as Record<string, unknown> | undefined
  const data = item.data as Record<string, unknown> | undefined
  const uuid = customData?.goalUuid ?? data?.goalUuid

  return typeof uuid === 'string' && uuid.length > 0 ? uuid : undefined
}

export const deriveGoalStatusInformationData = (
  goals: DerivedGoal[],
  timeline: TimelineItem[] | undefined,
  beforeDate?: Date,
): DerivedGoal[] => {
  const latestByGoal = new Map<string, { information: GoalStatusInformation; timestamp: number; position: number }>()

  for (const item of timeline ?? []) {
    const label = item.customType ? statusEventLabels[item.customType] : undefined
    const goalUuid = getGoalUuid(item)
    const timestamp = new Date(item.timestamp).getTime()
    const customData = item.customData as Record<string, unknown> | undefined
    const isInitialStepAdd = item.customType === 'GOAL_UPDATED' && customData?.isInitialStepAdd === true

    if (
      label &&
      goalUuid &&
      !isInitialStepAdd &&
      Number.isFinite(timestamp) &&
      (!beforeDate || timestamp <= beforeDate.getTime())
    ) {
      const latest = latestByGoal.get(goalUuid)

      if (
        !latest ||
        timestamp > latest.timestamp ||
        (timestamp === latest.timestamp && item.position >= latest.position)
      ) {
        latestByGoal.set(goalUuid, {
          information: { label, date: new Date(timestamp).toISOString() },
          timestamp,
          position: item.position,
        })
      }
    }
  }

  return goals.map(goal => {
    const information = latestByGoal.get(goal.uuid)?.information

    return information ? { ...goal, statusInformation: information } : goal
  })
}

export const deriveGoalStatusInformation = () => (context: SentencePlanContext) => {
  const featureFlags = context.getData('featureFlags') as Record<string, boolean> | undefined

  if (!featureFlags?.planAgreementUpdatesEnabled) {
    return
  }

  const timeline = context.getData('planTimeline') as TimelineItem[] | undefined
  const historic = context.getData('historic') as HistoricPlanData | undefined

  if (historic) {
    const timestamp = context.getRequestParam('timestamp')
    const beforeDate = timestamp ? new Date(Number(timestamp)) : undefined
    const goals = deriveGoalStatusInformationData(historic.goals, timeline, beforeDate)

    context.setData('historic', { ...historic, goals })
    return
  }

  const goals = context.getData('goals') as DerivedGoal[] | undefined

  if (goals) {
    context.setData('goals', deriveGoalStatusInformationData(goals, timeline))
  }
}
