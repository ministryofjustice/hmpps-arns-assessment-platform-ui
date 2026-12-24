import { AxeBuilder } from '@axe-core/playwright'
import { test as base } from '@playwright/test'
import type { AuthenticationClient } from '@ministryofjustice/hmpps-auth-clients'
import { promises as fs } from 'node:fs'
import type {
  AccessMode,
  CriminogenicNeedsData,
  HandoverSubjectDetails,
  YesNoNull,
} from '@server/interfaces/handover-api/shared'
import type { AssessmentType, OasysCreateRequest } from '@server/interfaces/coordinator-api/oasysCreate'
import { StrengthsAndNeedsBuilder, StrengthsAndNeedsBuilderFactory } from 'builders/StrengthsAndNeedsBuilder'
import type { PlaywrightExtendedConfig } from '../../playwright.config'
import { TestHmppsAuthClient } from './apis/TestHmppsAuthClient'
import { TestAapApiClient } from './apis/TestAapApiClient'
import { TestHandoverApiClient } from './apis/TestHandoverApiClient'
import { TestCoordinatorApiClient } from './apis/TestCoordinatorApiClient'
import { AssessmentBuilder } from '../builders/AssessmentBuilder'
import type { AssessmentBuilderFactory } from '../builders/AssessmentBuilder'
import { SentencePlanBuilder } from '../builders/SentencePlanBuilder'
import type {
  CreatedSentencePlan,
  SentencePlanBuilderFactory,
  SentencePlanBuilderInstance,
} from '../builders/SentencePlanBuilder'
import { CoordinatorBuilder } from '../builders/CoordinatorBuilder'
import type { CoordinatorBuilderFactory } from '../builders/CoordinatorBuilder'
import { HandoverBuilder } from '../builders/HandoverBuilder'
import type { HandoverBuilderFactory } from '../builders/HandoverBuilder'
import { AuditQueueClient } from './AuditQueueClient'
import { captureContainerLogs } from './DockerLogCapture'
import arnsApi, { criminogenicNeedsToArnsDetails } from '../mockApis/arnsApi'
import { navigateToSentencePlan } from '../specs/sentencePlan/sentencePlanUtils'

/**
 * Default criminogenic needs data for E2E tests.
 * Provides linked indicators and scores for all areas so tests work by default.
 * Tests can override specific areas as needed.
 */
const defaultCriminogenicNeedsData: CriminogenicNeedsData = {
  accommodation: {
    accLinkedToHarm: 'YES',
    accLinkedToReoffending: 'YES',
    accOtherWeightedScore: '6',
  },
  educationTrainingEmployability: {
    eteLinkedToHarm: 'YES',
    eteLinkedToReoffending: 'YES',
    eteOtherWeightedScore: '4',
  },
  finance: {
    financeLinkedToHarm: 'YES',
    financeLinkedToReoffending: 'YES',
  },
  drugMisuse: {
    drugLinkedToHarm: 'YES',
    drugLinkedToReoffending: 'YES',
    drugOtherWeightedScore: '6',
  },
  alcoholMisuse: {
    alcoholLinkedToHarm: 'YES',
    alcoholLinkedToReoffending: 'YES',
    alcoholOtherWeightedScore: '4',
  },
  healthAndWellbeing: {
    emoLinkedToHarm: 'YES',
    emoLinkedToReoffending: 'YES',
  },
  personalRelationshipsAndCommunity: {
    relLinkedToHarm: 'YES',
    relLinkedToReoffending: 'YES',
    relOtherWeightedScore: '6',
  },
  thinkingBehaviourAndAttitudes: {
    thinkLinkedToHarm: 'YES',
    thinkLinkedToReoffending: 'YES',
    thinkOtherWeightedScore: '8',
  },
  lifestyleAndAssociates: {
    lifestyleLinkedToHarm: 'YES',
    lifestyleLinkedToReoffending: 'YES',
    lifestyleOtherWeightedScore: '4',
  },
}

export enum TargetService {
  SENTENCE_PLAN = 'sentence-plan',
  STRENGTHS_AND_NEEDS = 'strengths-and-needs',
  TIERING_ASSESSMENT = 'tiering-assessment',
}

const TARGET_SERVICE_CLIENT_IDS: Record<TargetService, string> = {
  [TargetService.SENTENCE_PLAN]: 'sentence-plan',
  [TargetService.STRENGTHS_AND_NEEDS]: 'strengths-and-needs-assessment',
  [TargetService.TIERING_ASSESSMENT]: 'tiering-assessment',
}

export interface CreateSessionOptions {
  targetService: TargetService
  accessMode?: AccessMode
  planAccessMode?: AccessMode
  assessmentType?: AssessmentType
  oasysData?: OasysCreateRequest['oasysData']
  pnc?: string
  /**
   * Defaults to a randomly generated CRN. Set it to target a specific wiremock
   * scenario, such as docker/wiremock/mappings/supervision-package-api.
   */
  crn?: string
  /**
   * Criminogenic needs data from OASys (via handover).
   * Provides linked indicators (YES/NO) and scores for assessment areas.
   * Defaults to all areas having YES for all indicators with typical scores.
   * Pass specific overrides or `null` to test missing data scenarios.
   */
  criminogenicNeedsData?: CriminogenicNeedsData | null
  /**
   * Plan version to include in the handover request.
   * When set, indicates the user is accessing a previous version of the plan.
   */
  planVersion?: number
  /**
   * Send the handover with no subject CRN (~10% of real OASys handovers).
   * The About page and assessment-info expanders are hidden for these users.
   */
  noCrn?: boolean
  sexuallyMotivatedOffenceHistory?: YesNoNull
  /**
   * Overrides for the handover subject details (person on probation).
   * For example, `{ gender: '2' }` for a female subject ('1' = Male, '2' = Female).
   */
  subject?: Partial<HandoverSubjectDetails>
  maxUpliftVersion?: string
}

export interface SessionFixture {
  handoverSessionId: string
  handoverLink: string
  oasysAssessmentPk: string
  crn: string
  sentencePlanId: string
  sentencePlanVersion: number
  sanAssessmentId: string
  sanAssessmentVersion: number
}

export interface OpenSentencePlanOptions {
  session?: Omit<CreateSessionOptions, 'targetService'>
  /** Adds goals, agreement status etc. to the plan before it is saved. */
  plan?: (builder: SentencePlanBuilderInstance) => SentencePlanBuilderInstance
}

export interface OpenedSentencePlan extends SessionFixture {
  plan: CreatedSentencePlan
}

/**
 * Worker-scoped fixtures shared across all tests in a worker.
 * The auth client is worker-scoped so a single token is cached and reused
 * instead of requesting a new one from HMPPS Auth for every test.
 */
type WorkerFixtures = {
  apis: PlaywrightExtendedConfig['apis']
  authClient: TestHmppsAuthClient
}

/**
 * Test fixtures provided to tests
 */
type TestApiFixtures = {
  aapClient: TestAapApiClient
  sanClient: TestAapApiClient
  handoverClient: TestHandoverApiClient
  coordinatorClient: TestCoordinatorApiClient
  assessmentBuilder: AssessmentBuilderFactory
  sentencePlanBuilder: SentencePlanBuilderFactory
  strengthsAndNeedsBuilder: StrengthsAndNeedsBuilderFactory
  coordinatorBuilder: CoordinatorBuilderFactory
  handoverBuilder: HandoverBuilderFactory
  createSession: (options: CreateSessionOptions) => Promise<SessionFixture>
  /**
   * Creates a sentence plan session, saves the plan, then opens the plan overview via the handover link.
   * Replaces the createSession, sentencePlanBuilder and navigateToSentencePlan steps most specs repeat.
   */
  openSentencePlan: (options?: OpenSentencePlanOptions) => Promise<OpenedSentencePlan>
  auditQueue: AuditQueueClient
  makeAxeBuilder: () => AxeBuilder
}

type InternalFixtures = {
  captureDockerLogsOnFailure: void
}

/**
 * Extended Playwright test with AAP API fixtures.
 *
 * @example
 * // playwright.config.ts
 * export default defineConfig({
 *   use: {
 *     apis: {
 *       hmppsAuth: {
 *         url: 'http://localhost:9090/auth',
 *         systemClientId: 'clientid',
 *         systemClientSecret: 'clientsecret',
 *       },
 *       aapApi: {
 *         url: 'http://localhost:8080',
 *       },
 *     },
 *   },
 * })
 *
 * @example
 * // your.spec.ts
 * import { test, expect } from '../support/fixtures'
 * import { AssessmentBuilder } from '../builders'
 *
 * test('can view assessment', async ({ page, aapClient }) => {
 *   const assessment = await new AssessmentBuilder()
 *     .ofType('SENTENCE_PLAN')
 *     .create(aapClient)
 *
 *   await page.goto(`/assessment/${assessment.uuid}`)
 * })
 */
export const test = base.extend<TestApiFixtures & InternalFixtures, WorkerFixtures>({
  apis: [undefined as unknown as PlaywrightExtendedConfig['apis'], { option: true, scope: 'worker' }],

  authClient: [
    async ({ apis }, use) => {
      const authClient = new TestHmppsAuthClient({
        url: apis.hmppsAuth.url,
        systemClientId: apis.hmppsAuth.systemClientId,
        systemClientSecret: apis.hmppsAuth.systemClientSecret,
      })

      await use(authClient)
    },
    { scope: 'worker' },
  ],

  aapClient: async ({ authClient, apis }, use, testInfo) => {
    const client = new TestAapApiClient({
      baseUrl: apis.aapApi.url,
      dbConnectionString: apis.aapApi.dbConnectionString,
      authenticationClient: authClient as unknown as AuthenticationClient,
      testInfo,
    })

    await use(client)
  },

  sanClient: async ({ authClient, apis }, use, testInfo) => {
    const client = new TestAapApiClient({
      baseUrl: apis.aapApi.url,
      dbConnectionString: apis.aapApi.dbConnectionString,
      authenticationClient: authClient as unknown as AuthenticationClient,
      testInfo,
    })

    await use(client)
  },

  handoverClient: async ({ authClient, apis }, use, testInfo) => {
    const client = new TestHandoverApiClient({
      baseUrl: apis.handoverApi.url,
      authenticationClient: authClient as unknown as AuthenticationClient,
      testInfo,
    })

    await use(client)
  },

  coordinatorClient: async ({ authClient, apis }, use, testInfo) => {
    const client = new TestCoordinatorApiClient({
      baseUrl: apis.coordinatorApi.url,
      authenticationClient: authClient as unknown as AuthenticationClient,
      testInfo,
    })

    await use(client)
  },

  assessmentBuilder: async ({ aapClient }, use) => {
    await use(AssessmentBuilder(aapClient))
  },

  sentencePlanBuilder: async ({ aapClient }, use) => {
    await use(SentencePlanBuilder(aapClient))
  },

  strengthsAndNeedsBuilder: async ({ sanClient }, use) => {
    await use(StrengthsAndNeedsBuilder(sanClient))
  },

  coordinatorBuilder: async ({ coordinatorClient }, use) => {
    await use(CoordinatorBuilder(coordinatorClient))
  },

  handoverBuilder: async ({ handoverClient }, use) => {
    await use(HandoverBuilder(handoverClient))
  },

  createSession: async ({ coordinatorBuilder, handoverBuilder }, use) => {
    const createSessionFn = async (options: CreateSessionOptions): Promise<SessionFixture> => {
      const builder = coordinatorBuilder.create()

      if (options.assessmentType) {
        builder.withAssessmentType(options.assessmentType)
      }

      if (options.oasysData) {
        builder.withOasysData(options.oasysData)
      }

      if (options.crn) {
        builder.withCrn(options.crn)
      }

      const association = await builder.save()

      const sessionBuilder = handoverBuilder.forAssociation(association)

      if (options.noCrn) {
        sessionBuilder.withoutCrn()
      }

      if (options.subject) {
        sessionBuilder.withSubject(options.subject)
      }

      if (options.pnc) {
        sessionBuilder.withSubjectPNC(options.pnc)
      }

      if (options.planAccessMode) {
        sessionBuilder.withPlanAccessMode(options.planAccessMode)
      }

      if (options.accessMode) {
        sessionBuilder.withAccessMode(options.accessMode)
      }

      if (options.maxUpliftVersion) {
        sessionBuilder.withMaxUpliftVersion(options.maxUpliftVersion)
      }

      // Criminogenic needs for the ARNS stub below:
      // - If explicitly null, no needs (for testing missing data scenarios)
      // - If provided, use the provided data
      // - Otherwise use defaults so tests work without explicit setup
      const criminogenicNeeds =
        options.criminogenicNeedsData === null ? null : (options.criminogenicNeedsData ?? defaultCriminogenicNeedsData)

      if (options.planVersion) {
        sessionBuilder.withPlanVersion(options.planVersion)
      }

      if (options.sexuallyMotivatedOffenceHistory) {
        sessionBuilder.withSexuallyMotivatedOffenceHistory(options.sexuallyMotivatedOffenceHistory)
      }

      const session = await sessionBuilder.save()

      // OASys users' needs come from the ARNS integration endpoint, so stub it from the same test data.
      await arnsApi.stubGetCriminogenicNeedsDetails(session.crn, criminogenicNeedsToArnsDetails(criminogenicNeeds))

      const clientId = TARGET_SERVICE_CLIENT_IDS[options.targetService]
      const url = new URL(session.handoverLink)
      url.searchParams.set('clientId', clientId)

      return {
        ...session,
        handoverLink: url.toString(),
      }
    }

    await use(createSessionFn)
  },

  openSentencePlan: async ({ page, createSession, sentencePlanBuilder }, use) => {
    const openSentencePlanFn = async (options: OpenSentencePlanOptions = {}): Promise<OpenedSentencePlan> => {
      const session = await createSession({ ...options.session, targetService: TargetService.SENTENCE_PLAN })
      const builder = sentencePlanBuilder.extend(session.sentencePlanId)
      const plan = await (options.plan?.(builder) ?? builder).save()

      await navigateToSentencePlan(page, session.handoverLink)

      return { ...session, plan }
    }

    await use(openSentencePlanFn)
  },

  auditQueue: async ({ apis }, use) => {
    const client = AuditQueueClient.getInstance({
      queueUrl: apis.localstack.queueUrl,
      region: apis.localstack.region,
      endpoint: apis.localstack.url,
    })
    await use(client)
  },

  makeAxeBuilder: async ({ page }, use) => {
    const makeAxeBuilder = () => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])

    await use(makeAxeBuilder)
  },

  captureDockerLogsOnFailure: [
    // eslint-disable-next-line no-empty-pattern
    async ({}, use, testInfo) => {
      const startedAt = new Date()

      await use()

      if (testInfo.status === testInfo.expectedStatus) {
        return
      }

      const { logs } = await captureContainerLogs('aap-ui', { since: startedAt })
      const logsPath = testInfo.outputPath('ui-container-logs.txt')

      await fs.writeFile(logsPath, logs, 'utf-8')

      await testInfo.attach('ui-container-logs', {
        path: logsPath,
        contentType: 'text/plain',
      })
    },
    { auto: true },
  ],
})

export { expect } from '@playwright/test'
