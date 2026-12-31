import express from 'express'
import { telemetryMiddleware } from '@ministryofjustice/hmpps-azure-telemetry'

import createError from 'http-errors'

import { Forge } from '@ministryofjustice/hmpps-forge/core'
import { createExpressRouter } from '@ministryofjustice/hmpps-forge/express-nunjucks'
import { govukComponents } from '@ministryofjustice/hmpps-forge/govuk-components'
import { mojComponents } from '@ministryofjustice/hmpps-forge/moj-components'
import nunjucksSetup from './utils/nunjucksSetup'
import errorHandler from './routes/error/errorHandler'
import authorisationMiddleware from './middleware/authorisationMiddleware'

import setUpAuthentication from './middleware/setUpAuthentication'
import setUpCsrf from './middleware/setUpCsrf'
import setUpCurrentUser from './middleware/setUpCurrentUser'
import setUpHealthChecks from './middleware/setUpHealthChecks'
import setUpStaticResources from './middleware/setUpStaticResources'
import setUpWebRequestParsing from './middleware/setupRequestParsing'
import setUpWebSecurity from './middleware/setUpWebSecurity'
import setUpWebSession from './middleware/setUpWebSession'
import setUpPreferencesCookie from './middleware/setUpPreferencesCookie'
import setUpRequestLogging from './middleware/setUpRequestLogging'
import setUpPreviousPageTracking from './middleware/setUpPreviousPageTracking'
import setUpFeatureFlags from './middleware/setUpFeatureFlags'
import setUpRequestContext from './middleware/setUpRequestContext'

import routes from './routes'
import type { Services } from './services'
import logger from '../logger'
import { forgeDevToolsInstrumentationSink } from './forgeDevTools'

// Form packages
import accessFormPackage from './forms/access'
import platformPoliciesFormPackage from './forms/platform'
import sentencePlanFormPackage from './forms/sentence-plan'
import strengthsAndNeedsFormPackage from './forms/strengths-and-needs'
import trainingSessionLauncher from './forms/training-session-launcher'
import trainingLaunchpad from './forms/training-launchpad'
import dataDeletionTool from './forms/data-deletion-tool'

export default function createApp(services: Services): express.Application {
  const app = express()

  app.set('json spaces', 2)
  app.set('trust proxy', true)
  app.set('port', process.env.PORT || 3000)

  const nunjucksEnv = nunjucksSetup(app)
  const formEngine = new Forge({
    logger,
    instrumentation: forgeDevToolsInstrumentationSink ? { sinks: [forgeDevToolsInstrumentationSink] } : undefined,
  })
    .registerGlobalComponents(govukComponents)
    .registerGlobalComponents(mojComponents)
    .registerPackage(trainingSessionLauncher, {
      assessmentPlatformApiClient: services.assessmentPlatformApiClient,
      coordinatorApiClient: services.coordinatorApiClient,
      handoverApiClient: services.handoverApiClient,
      wiremockAdminClient: services.wiremockAdminClient,
      preferencesStore: services.preferencesStore,
    })
    .registerPackage(trainingLaunchpad, {
      assessmentPlatformApiClient: services.assessmentPlatformApiClient,
      coordinatorApiClient: services.coordinatorApiClient,
      handoverApiClient: services.handoverApiClient,
      wiremockAdminClient: services.wiremockAdminClient,
      preferencesStore: services.preferencesStore,
    })
    .registerPackage(dataDeletionTool, {
      api: services.assessmentPlatformApiClient,
    })
    .registerPackage(platformPoliciesFormPackage)
    .registerPackage(accessFormPackage, {
      deliusApi: services.deliusApiClient,
      handoverApi: services.handoverApiClient,
    })
    .registerPackage(strengthsAndNeedsFormPackage, {
      api: services.assessmentPlatformApiClient,
      auditService: services.auditService,
      coordinatorApi: services.coordinatorApiClient,
    })
    .registerPackage(sentencePlanFormPackage, {
      api: services.assessmentPlatformApiClient,
      coordinatorApi: services.coordinatorApiClient,
      arnsApi: services.arnsApiClient,
      deliusApi: services.deliusApiClient,
      mpopComponents: services.mpopComponents,
      auditService: services.auditService,
      featureFlagService: services.featureFlagService,
      domainEventsService: services.domainEventsService,
    })

  // Setup middleware
  app.use(setUpHealthChecks(services.applicationInfo))
  app.use(setUpWebSecurity())
  app.use(setUpWebSession())
  app.use(setUpRequestLogging())
  app.use(setUpWebRequestParsing())
  app.use(setUpPreferencesCookie())
  app.use(setUpStaticResources())
  app.use(
    setUpAuthentication({
      bypassPaths: ['/training-session-launcher', '/training-launchpad', '/data-deletion-tool', '/platform'],
    }),
  )
  app.use(authorisationMiddleware([], services.deliusApiClient))
  app.use(setUpCsrf())
  app.use(setUpCurrentUser())
  // Counter Corruption Unit uses App Insights as audit evidence, so tag every request span with who made it
  app.use(telemetryMiddleware.addUserMetadataToTelemetry())
  app.use(setUpFeatureFlags(services.featureFlagService))
  app.use(setUpPreviousPageTracking())

  // lazy getter so templates read the session value at render time,
  // after form engine onAccess effects have had a chance to set it:
  app.use((req, res, next) => {
    Object.defineProperty(res.locals, 'targetService', {
      get: () => req.session.targetService,
      enumerable: true,
      configurable: true,
    })
    next()
  })

  app.use(setUpRequestContext())

  // Mount routes
  app.use(routes(services))
  app.use(createExpressRouter(formEngine, { nunjucksEnv, defaultTemplate: 'partials/form-step' }))

  app.use((req, _res, next) => {
    logger.warn({ path: req.path }, 'Page not found')
    next(createError(404, 'Not found'))
  })
  app.use(errorHandler(process.env.NODE_ENV === 'production'))

  return app
}
