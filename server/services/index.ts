import { AuditServiceFactory } from '@ministryofjustice/hmpps-audit-client'
import { dataAccess } from '../data'
import config from '../config'
import AssessmentService from './assessmentService'
import FeatureFlagService from './featureFlagService'
import DomainEventsService from './domainEventsService'
import logger from '../../logger'

export const services = () => {
  const {
    applicationInfo,
    assessmentPlatformApiClient,
    coordinatorApiClient,
    arnsApiClient,
    gotenbergClient,
    wiremockAdminClient,
    handoverApiClient,
    deliusApiClient,
    mpopComponents,
    preferencesStore,
  } = dataAccess()

  return {
    applicationInfo,
    assessmentPlatformApiClient,
    deliusApiClient,
    coordinatorApiClient,
    arnsApiClient,
    gotenbergClient,
    wiremockAdminClient,
    handoverApiClient,
    mpopComponents,
    preferencesStore,
    auditService: AuditServiceFactory.createInstance(config.sqs.audit, logger),
    assessmentService: new AssessmentService(assessmentPlatformApiClient),
    featureFlagService: new FeatureFlagService(),
    domainEventsService: new DomainEventsService(config.sns),
  }
}

export type Services = ReturnType<typeof services>
