import express, { Express } from 'express'
import { NotFound } from 'http-errors'

import { randomUUID } from 'crypto'
import { AuditService } from '@ministryofjustice/hmpps-audit-client'
import type { AuditClient } from '@ministryofjustice/hmpps-audit-client'
import routes from '../index'
import nunjucksSetup from '../../utils/nunjucksSetup'
import errorHandler from '../error/errorHandler'
import type { Services } from '../../services'
import AssessmentService from '../../services/assessmentService'
import type AssessmentPlatformApiClient from '../../data/assessmentPlatformApiClient'
import { HmppsUser } from '../../interfaces/hmppsUser'
import setUpWebSession from '../../middleware/setUpWebSession'

jest.mock('../../services/assessmentService')

export const user: HmppsUser = {
  name: 'FIRST LAST',
  userId: 'id',
  token: 'token',
  username: 'user1',
  displayName: 'First Last',
  authSource: 'HMPPS_AUTH',
  staffId: 1234,
  userRoles: [],
}

export const flashProvider = jest.fn()

function appSetup(services: Services, production: boolean, userSupplier: () => HmppsUser): Express {
  const app = express()

  app.set('view engine', 'njk')

  nunjucksSetup(app)
  app.use(setUpWebSession())
  app.use((req, res, next) => {
    req.user = userSupplier() as Express.User
    req.flash = flashProvider
    const currentUser = req.user as HmppsUser
    res.locals = {
      user: { ...currentUser },
    }

    req.session.principal = {
      identifier: currentUser.userId,
      username: currentUser.username,
      displayName: currentUser.displayName,
    }
    next()
  })
  app.use((req, res, next) => {
    req.id = randomUUID()
    next()
  })

  app.use(express.json())
  app.use(express.urlencoded({ extended: true }))
  app.use(routes(services))
  app.get('/test-error', () => {
    throw new Error('Deliberate test error')
  })
  app.use((req, res, next) => next(new NotFound()))
  app.use(errorHandler(production))

  return app
}

export function appWithAllRoutes({
  production = false,
  services = {
    auditService: new AuditService(null as unknown as AuditClient) as jest.Mocked<AuditService>,
    assessmentService: new AssessmentService(
      null as unknown as AssessmentPlatformApiClient,
    ) as jest.Mocked<AssessmentService>,
  },
  userSupplier = () => user,
}: {
  production?: boolean
  services?: Partial<Services>
  userSupplier?: () => HmppsUser
}): Express {
  return appSetup(services as Services, production, userSupplier)
}
