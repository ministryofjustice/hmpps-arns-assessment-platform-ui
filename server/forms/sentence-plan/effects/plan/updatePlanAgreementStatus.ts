import { InternalServerError } from 'http-errors'
import {
  AgreementStatus,
  PlanAgreementAnswers,
  PlanAgreementProperties,
  SentencePlanContext,
  SentencePlanEffectsDeps,
} from '../types'
import { wrapAll } from '../../../../data/aap-api/wrappers'
import { Commands } from '../../../../interfaces/aap-api/command'
import { getRequiredEffectContext } from '../goals/goalUtils'
import { trackBusinessEvent } from '../telemetry/trackBusinessEvent'

/**
 * Add a new plan agreement record to the PLAN_AGREEMENTS collection
 *
 * Creates or uses existing PLAN_AGREEMENTS collection and adds a new item
 * representing the agreement event. This allows tracking a full history of
 * plan agreement status changes over time.
 *
 * Maps the plan_agreement_question answer to status:
 * - 'yes' → 'AGREED'
 * - 'no' → 'DO_NOT_AGREE'
 * - 'could_not_answer' → 'COULD_NOT_ANSWER'
 *
 * Form fields saved:
 * - plan_agreement_question: The agreement radio selection
 * - plan_agreement_details_no: Details when "No" is selected
 * - plan_agreement_details_could_not_answer: Details when "Could not answer" is selected
 * - plan_agreement_notes: Optional notes
 * - plan_agreement_notes_yes: Optional notes when "Yes" is selected (plan agreement updates flag on)
 */
export const updatePlanAgreementStatus = (deps: SentencePlanEffectsDeps) => async (context: SentencePlanContext) => {
  const { user, assessmentUuid } = getRequiredEffectContext(context, 'updatePlanAgreementStatus')
  const session = context.getSession()
  const agreementAnswer = context.getAnswer('plan_agreement_question') as string

  // Use practitioner display name from session (populated from handover context),
  // falling back to user.name for HMPPS Auth users
  const practitionerName = session.practitionerDetails?.displayName || user.name

  if (!agreementAnswer) {
    throw new InternalServerError('Agreement answer is required to update plan agreement status')
  }

  // Map the form answer to the status value
  const statusMap: Record<string, AgreementStatus> = {
    yes: 'AGREED',
    no: 'DO_NOT_AGREE',
    could_not_answer: 'COULD_NOT_ANSWER',
  }

  const agreementStatus = statusMap[agreementAnswer]

  if (!agreementStatus) {
    throw new InternalServerError(`Invalid agreement answer: ${agreementAnswer}`)
  }

  // Create the PLAN_AGREEMENTS collection in the same batch if it doesn't exist yet.
  // The API swaps "@0" for the UUID created by the first command in the batch.
  const existingCollectionUuid = context.getData('planAgreementsCollectionUuid')
  const planAgreementsCollectionUuid = existingCollectionUuid ?? '@0'

  const commands: Commands[] = existingCollectionUuid
    ? []
    : [
        {
          type: 'CreateCollectionCommand',
          name: 'PLAN_AGREEMENTS',
          assessmentUuid,
          user,
        },
      ]

  // Build properties
  const properties: PlanAgreementProperties = {
    status: agreementStatus,
    status_date: new Date().toISOString(),
  }

  // Build answers
  const answers: PlanAgreementAnswers = {
    agreement_question: agreementAnswer,
  }

  // Add conditional details if present
  const detailsNo = context.getAnswer('plan_agreement_details_no') as string | undefined
  if (detailsNo) {
    answers.details_no = detailsNo
  }

  const detailsCouldNotAnswer = context.getAnswer('plan_agreement_details_could_not_answer') as string | undefined
  if (detailsCouldNotAnswer) {
    answers.details_could_not_answer = detailsCouldNotAnswer
  }

  // Add notes if present (the "yes" conditional notes replace the standalone field when plan agreement updates are on)
  const notes = (context.getAnswer('plan_agreement_notes_yes') || context.getAnswer('plan_agreement_notes')) as
    | string
    | undefined
  if (notes) {
    answers.notes = notes
  }

  // Add created_by from practitioner details (same pattern as notes)
  if (practitionerName) {
    answers.created_by = practitionerName
  }

  // Add the agreement record to the collection
  commands.push({
    type: 'AddCollectionItemCommand',
    collectionUuid: planAgreementsCollectionUuid,
    properties: wrapAll(properties),
    answers: wrapAll(answers),
    timeline: {
      type: 'PLAN_AGREEMENT_STATUS_CHANGED',
      data: { status: agreementStatus },
    },
    assessmentUuid,
    user,
  })

  await deps.api.executeCommands(...commands)

  trackBusinessEvent(context, 'AGREE_PLAN_PAGE_SUBMITTED', { assessmentUuid, status: agreementStatus })
}
