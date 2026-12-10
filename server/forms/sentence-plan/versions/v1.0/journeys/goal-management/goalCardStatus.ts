import { access, Condition, Data, Format, Transformer, when } from '@ministryofjustice/hmpps-forge/core/authoring'
import { SentencePlanEffects } from '../../../../effects'
import { isPlanAgreementUpdatesEnabled } from '../../guards'

export const loadGoalCardStatus = () =>
  access({
    when: isPlanAgreementUpdatesEnabled,
    effects: [
      SentencePlanEffects.loadPlanTimeline(),
      SentencePlanEffects.deriveGoalStatusInformation(),
      SentencePlanEffects.setActiveGoalContext(),
    ],
  })

export const activeGoalStatusInformation = when(Data('activeGoal.statusInformation').match(Condition.IsRequired()))
  .then(
    Format(
      '%1 %2.',
      Data('activeGoal.statusInformation.label'),
      Data('activeGoal.statusInformation.date').pipe(Transformer.String.FormatDate({ dateStyle: 'long' })),
    ),
  )
  .else('')
