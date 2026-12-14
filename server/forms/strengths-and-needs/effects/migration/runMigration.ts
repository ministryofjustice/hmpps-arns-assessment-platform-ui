import { StrengthsAndNeedsContext } from '../types'
import { unwrapAll, wrapAll } from '../../../../data/aap-api/wrappers'
import { formVersionOf } from '../../constants/formVersion'
import { sanMigrations } from '../../migration/registry'
import { AssessmentSnapshot } from '../../migration/sanMigration'
import { PendingCommand, queueCommands } from '../assessment/pendingCommands'
import { SanAuditEvent } from '../../auditEvents'
import { shouldMigrate } from '../../migration/migrationUtils'

/**
 * Runs one migration on the stored assessment and saves the result with its
 * new form version in one batch. The API runs a batch in a single transaction,
 * so the assessment never sits on the new version with the old version's answers.
 */
export const runMigration = () => async (context: StrengthsAndNeedsContext) => {
  const user = context.getState('user')
  const { assessmentUuid, answers, properties, formVersion } = context.getData('assessment')
  const assessmentFormVersion = formVersionOf(formVersion)
  const sanMigration = sanMigrations.find(m => m.from === assessmentFormVersion)

  if (
    !shouldMigrate(
      sanMigration,
      properties,
      context.getSession().handoverContext.maxUpliftVersion,
      assessmentFormVersion,
    )
  ) {
    return
  }

  const pendingCommands: PendingCommand[] = [
    {
      command: {
        type: 'UpdateFormVersionCommand',
        assessmentUuid,
        user,
        version: sanMigration.to,
      },
      mapToOasys: false,
      audit: { action: SanAuditEvent.UPDATE_FORM_VERSION, details: {} },
    },
  ]

  if (Object.keys(answers).length === 0) {
    queueCommands(context, pendingCommands)
    return
  }

  const snapshot: AssessmentSnapshot = {
    answers: unwrapAll(answers),
    properties: unwrapAll(properties),
  }

  const migrated = sanMigration.migrate(snapshot)
  const answerChanges = changesBetween(snapshot.answers, migrated.answers)
  const propertyChanges = changesBetween(snapshot.properties, migrated.properties)

  const answersAdded = answerChanges.added
  const answersRemoved = answerChanges.removed

  if (hasChanges(answerChanges)) {
    pendingCommands.push({
      command: {
        type: 'UpdateAssessmentAnswersCommand',
        assessmentUuid,
        user,
        added: wrapAll(answersAdded),
        removed: answersRemoved,
      },
      mapToOasys: false,
      audit: {
        action: SanAuditEvent.EDIT_ANSWERS,
        details: { changedFields: [...answersRemoved, ...Object.keys(answersAdded)] },
      },
    })
  }

  const propertyChangesAdded = propertyChanges.added
  const propertyChangesRemoved = propertyChanges.removed

  if (hasChanges(propertyChanges)) {
    pendingCommands.push({
      command: {
        type: 'UpdateAssessmentPropertiesCommand',
        assessmentUuid,
        user,
        added: wrapAll(propertyChangesAdded),
        removed: propertyChangesRemoved,
      },
      mapToOasys: false,
      audit: {
        action: SanAuditEvent.EDIT_PROPERTIES,
        details: { changedFields: [...propertyChangesRemoved, ...Object.keys(propertyChangesAdded)] },
      },
    })
  }

  queueCommands(context, pendingCommands)
}

interface ChangedValues {
  added: Record<string, unknown>
  removed: string[]
}

const changesBetween = (before: Record<string, unknown>, after: Record<string, unknown>): ChangedValues => ({
  added: Object.fromEntries(
    Object.entries(after).filter(
      ([code, value]) => value !== undefined && JSON.stringify(value) !== JSON.stringify(before[code]),
    ),
  ),
  removed: Object.keys(before).filter(code => after[code] === undefined),
})

const hasChanges = ({ added, removed }: ChangedValues) => Object.keys(added).length > 0 || removed.length > 0
