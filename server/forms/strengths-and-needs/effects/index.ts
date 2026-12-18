import { EffectRegistry } from '@ministryofjustice/hmpps-forge/core/authoring'
import { deriveDrugCategories } from './assessment/deriveDrugCategories'
import { deriveDrugCategoriesV2 } from './assessment/deriveDrugCategoriesV2'
import { clearUnselectedDrugAnswers } from './assessment/clearUnselectedDrugAnswers'
import { clearUnselectedDrugAnswersV2 } from './assessment/clearUnselectedDrugAnswersV2'
import { clearInapplicableLivingWithAnswers } from './assessment/clearInapplicableLivingWithAnswers'
import { loadAssessment } from './assessment/loadAssessment'
import { loadPreviousVersions } from './assessment/loadPreviousVersions'
import { resolveHistoricVersion } from './assessment/resolveHistoricVersion'
import { initializeSessionFromAccess } from './session/initializeSessionFromAccess'
import { loadSessionData } from './session/loadSessionData'
import { setPrivacyAccepted } from './session/setPrivacyAccepted'
import { setDynamicBacklink } from './session/setDynamicBacklink'
import { StrengthsAndNeedsEffectsDeps } from './types'
import { setSectionProgress } from './assessment/setSectionProgress'
import { saveCurrentStepAnswers } from './assessment/saveCurrentStepAnswers'
import { addItemToCollection } from './assessment/addItemToCollection'
import { loadAnswersFromCollection } from './assessment/loadAnswersFromCollection'
import { loadItemFromCollection } from './assessment/loadItemFromCollection'
import { updateItemFromCollection } from './assessment/updateItemFromCollection'
import { removeItemFromCollection } from './assessment/removeItemFromCollection'
import { emptyCollection } from './assessment/emptyCollection'
import { setRiskOfSexualHarm } from './assessment/setRiskOfSexualHarm'
import { sendAuditEvent } from './audit/sendAuditEvent'
import { saveCurrentAccommodationStepAnswers } from './assessment/saveCurrentAccommodationStepAnswers'
import { validateModeAndVersionUuidFromUrl } from './session/validateModeAndVersionUuidFromUrl'
import { setUserSubmitted } from './assessment/setUserSubmitted'
import { resolveEntryRoute } from './session/resolveEntryRoute'
import { initializeSessionFromAccessV2 } from './session/initializeSessionFromAccessV2'
import { setSectionProgressV2 } from './assessment/setSectionProgressV2'
import { commitPendingCommands } from './assessment/pendingCommands'
import { clearFinanceConcernsDownstreamAnswers } from './assessment/clearFinanceConcernsDownstreamAnswers'
import { clearFinanceDebtTypeAnswers } from './assessment/clearFinanceDebtTypeAnswers'
import { runMigration } from './migration/runMigration'

export const sanEffects = new EffectRegistry<StrengthsAndNeedsEffectsDeps>()

export const StrengthsAndNeedsEffects = {
  initializeSessionFromAccess: sanEffects.register('initializeSessionFromAccess', initializeSessionFromAccess),
  initializeSessionFromAccessV2: sanEffects.register('initializeSessionFromAccessV2', initializeSessionFromAccessV2),
  loadSessionData: sanEffects.register('loadSessionData', loadSessionData),
  setPrivacyAccepted: sanEffects.register('setPrivacyAccepted', setPrivacyAccepted),
  setDynamicBacklink: sanEffects.register('setDynamicBacklink', setDynamicBacklink),
  resolveHistoricVersion: sanEffects.register('resolveHistoricVersion', resolveHistoricVersion),
  loadAssessment: sanEffects.register('loadAssessment', loadAssessment),
  loadPreviousVersions: sanEffects.register('loadPreviousVersions', loadPreviousVersions),
  saveCurrentStepAnswers: sanEffects.register('saveCurrentStepAnswers', saveCurrentStepAnswers),
  deriveDrugCategories: sanEffects.register('deriveDrugCategories', deriveDrugCategories),
  deriveDrugCategoriesV2: sanEffects.register('deriveDrugCategoriesV2', deriveDrugCategoriesV2),
  clearUnselectedDrugAnswers: sanEffects.register('clearUnselectedDrugAnswers', clearUnselectedDrugAnswers),
  clearUnselectedDrugAnswersV2: sanEffects.register('clearUnselectedDrugAnswersV2', clearUnselectedDrugAnswersV2),
  clearInapplicableLivingWithAnswers: sanEffects.register(
    'clearInapplicableLivingWithAnswers',
    clearInapplicableLivingWithAnswers,
  ),
  setSectionProgress: sanEffects.register('setSectionProgress', setSectionProgress),
  setSectionProgressV2: sanEffects.register('setSectionProgressV2', setSectionProgressV2),
  addItemToCollection: sanEffects.register('addItemToCollection', addItemToCollection),
  updateItemFromCollection: sanEffects.register('updateItemFromCollection', updateItemFromCollection),
  removeItemFromCollection: sanEffects.register('removeItemFromCollection', removeItemFromCollection),
  emptyCollection: sanEffects.register('emptyCollection', emptyCollection),
  loadItemFromCollection: sanEffects.register('loadItemFromCollection', loadItemFromCollection),
  loadAnswersFromCollection: sanEffects.register('loadAnswersFromCollection', loadAnswersFromCollection),
  setRiskOfSexualHarm: sanEffects.register('setRiskOfSexualHarm', setRiskOfSexualHarm),
  setUserSubmitted: sanEffects.register('setUserSubmitted', setUserSubmitted),
  commitPendingCommands: sanEffects.register('commitPendingCommands', commitPendingCommands),
  resolveEntryRoute: sanEffects.register('resolveEntryRoute', resolveEntryRoute),
  validateModeAndVersionUuidFromUrl: sanEffects.register(
    'validateModeAndVersionUuidFromUrl',
    validateModeAndVersionUuidFromUrl,
  ),
  sendAuditEvent: sanEffects.register('sendAuditEvent', sendAuditEvent),
  saveCurrentAccommodationStepAnswers: sanEffects.register(
    'saveCurrentAccommodationStepAnswers',
    saveCurrentAccommodationStepAnswers,
  ),
  clearFinanceConcernsDownstreamAnswers: sanEffects.register(
    'clearFinanceConcernsDownstreamAnswers',
    clearFinanceConcernsDownstreamAnswers,
  ),
  clearFinanceDebtTypeAnswers: sanEffects.register('clearFinanceDebtTypeAnswers', clearFinanceDebtTypeAnswers),
  runMigration: sanEffects.register('runMigration', runMigration),
}

export { CommonAuditEvent } from '../../shared'
export { SanAuditEvent } from '../auditEvents'
