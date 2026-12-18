import { TrainingSessionLauncherEffectsDeps } from '../../training-session-launcher/effects/types'
import { reserveUniqueIdentifiers } from '../../training-session-launcher/effects/sessions/reserveUniqueIdentifiers'
import { resolvePreset, ScenarioPreset } from '../../training-session-launcher/scenarios'
import { Session, TrainingLauncherPreferences } from '../../training-session-launcher/types'
import {
  addLearnerSession,
  HANDOVER_FAILED_MESSAGE,
  LAUNCH_FAILED_MESSAGE,
  learnerSessionsFor,
  loadLearnerResetTarget,
  loadLearnerScenarios,
  LearnerScenarioRow,
  removeLearnerScenario,
  removeSessions,
  resetLearnerScenario,
  startOrContinueLearnerSession,
} from './learnerSessions'
import { LaunchpadContext, LaunchpadNotification } from './shared'

// faker is ESM only, which Jest cannot load. Presets are resolved by the mock below instead
jest.mock('@faker-js/faker', () => ({ fakerEN_GB: {}, faker: {} }))
jest.mock('@ministryofjustice/hmpps-azure-telemetry', () => ({ telemetry: { trackEvent: jest.fn() } }))
jest.mock('../../training-session-launcher/effects/sessions/trainingStubs')
jest.mock('../../training-session-launcher/effects/sessions/reserveUniqueIdentifiers')
jest.mock('../../../../logger')
jest.mock('../../training-session-launcher/scenarios', () => ({
  ...jest.requireActual('../../training-session-launcher/scenarios'),
  resolvePreset: jest.fn(),
}))

const mockedResolvePreset = resolvePreset as jest.MockedFunction<typeof resolvePreset>
const mockedReserve = reserveUniqueIdentifiers as jest.MockedFunction<typeof reserveUniqueIdentifiers>

const session = (id: string, extra: Partial<Session> = {}): Session =>
  ({
    id,
    name: `Session ${id}`,
    createdAt: 1,
    targetApplication: 'strengths-and-needs',
    flags: ['SAN_BETA'],
    values: { crn: `X00000${id.length}`, givenName: 'Sam', familyName: 'Smith', location: 'COMMUNITY' },
    ...extra,
  }) as unknown as Session

const launcher = (overrides: Partial<TrainingLauncherPreferences> = {}): TrainingLauncherPreferences => ({
  savedScenarios: [],
  sessions: [],
  ...overrides,
})

/** In-memory preferences store and the clients the learner flow calls */
function setup(initial: TrainingLauncherPreferences = launcher()) {
  let stored: Record<string, unknown> = { trainingLauncher: initial }
  const deps = {
    preferencesStore: {
      get: jest.fn(async () => stored),
      update: jest.fn(async (_id: string, change: (current: Record<string, unknown>) => Record<string, unknown>) => {
        stored = change(stored)
      }),
    },
    coordinatorApiClient: {
      createOasysAssociation: jest.fn(async () => ({
        sanAssessmentId: 'san-1',
        sanAssessmentVersion: 0,
        sentencePlanId: 'plan-1',
        sentencePlanVersion: 0,
      })),
    },
    handoverApiClient: {
      createHandoverLink: jest.fn(async () => ({ handoverLink: 'http://handover/link', handoverSessionId: 'h-1' })),
      updateContext: jest.fn(async () => ({})),
    },
    wiremockAdminClient: {},
  }

  return {
    deps,
    effectDeps: deps as unknown as TrainingSessionLauncherEffectsDeps,
    trainingLauncher: () => stored.trainingLauncher as TrainingLauncherPreferences,
  }
}

function createContext({
  post = {},
  query = {},
}: { post?: Record<string, unknown>; query?: Record<string, unknown> } = {}) {
  const data: Record<string, unknown> = {}
  const userSession: { notifications?: LaunchpadNotification[] } = {}
  const state: Record<string, unknown> = { preferencesId: 'preferences-1' }
  const context = {
    getState: (key: string) => state[key],
    getSession: () => userSession,
    getPostData: (key: string) => post[key],
    getQueryParam: (key: string) => query[key],
    getData: (key: string) => data[key],
    setData: (key: string, value: unknown) => {
      data[key] = value
    },
  } as unknown as LaunchpadContext

  return { context, data, userSession }
}

describe('learner sessions', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockedResolvePreset.mockImplementation((preset: ScenarioPreset) => ({
      id: preset.id,
      name: preset.name,
      shortDescription: preset.shortDescription,
      description: preset.description,
      flags: preset.flags,
      seed: 1,
      randomizeFields: ['crn', 'oasysAssessmentPk'],
      values: {
        ...preset.fixedValues,
        crn: 'X100000',
        oasysAssessmentPk: '1000000',
        givenName: preset.fixedValues.givenName ?? 'Sam',
        familyName: preset.fixedValues.familyName ?? 'Smith',
      } as never,
    }))
    mockedReserve.mockResolvedValue({ crn: 'X123456', oasysAssessmentPk: '7654321' })
  })

  describe('startOrContinueLearnerSession', () => {
    const start = (scenarioId: string, service = 'strengths-and-needs') => {
      const { context, data } = createContext({ post: { scenarioId, service } })
      return { context, data }
    }

    it('starts a scenario: stores the session, indexes it, reserves IDs and opens the service', async () => {
      const store = setup()
      const { context, data } = start('san-v2-community')

      await startOrContinueLearnerSession(store.effectDeps)(context)

      const { sessions, learnerScenarioSessionIds } = store.trainingLauncher()
      expect(sessions).toHaveLength(1)
      expect(sessions[0]).toMatchObject({
        scenarioId: 'san-v2-community',
        targetApplication: 'strengths-and-needs',
        sentencePlanId: 'plan-1',
        values: { crn: 'X123456', oasysAssessmentPk: '7654321' },
      })
      expect(learnerScenarioSessionIds).toEqual({ 'san-v2-community': [sessions[0].id] })
      expect(mockedReserve).toHaveBeenCalledWith(
        store.deps.preferencesStore,
        expect.objectContaining({ crn: 'X100000', randomisedCrn: true, randomisedOasysAssessmentPk: true }),
      )
      expect(store.deps.coordinatorApiClient.createOasysAssociation).toHaveBeenCalledTimes(1)
      expect(store.deps.handoverApiClient.createHandoverLink).toHaveBeenCalledWith(
        expect.objectContaining({
          user: expect.objectContaining({
            returnUrl: expect.stringContaining('/training-launchpad/learner/select-a-scenario'),
          }),
        }),
      )
      expect(data.handoverLink).toEqual(expect.stringContaining('http://handover/link'))
      expect(data.launchError).toBeUndefined()
    })

    it('continues an in-progress scenario through trainingLauncher.sessions without creating a new one', async () => {
      const existing = session('learner-1', {
        scenarioId: 'san-v2-community',
        targetApplication: 'strengths-and-needs',
      })
      const store = setup(
        launcher({ sessions: [existing], learnerScenarioSessionIds: { 'san-v2-community': ['learner-1'] } }),
      )
      const { context, data } = start('san-v2-community', 'sentence-plan')

      await startOrContinueLearnerSession(store.effectDeps)(context)

      expect(store.trainingLauncher().sessions).toEqual([existing])
      expect(mockedResolvePreset).not.toHaveBeenCalled()
      expect(mockedReserve).not.toHaveBeenCalled()
      expect(store.deps.coordinatorApiClient.createOasysAssociation).not.toHaveBeenCalled()
      expect(store.deps.handoverApiClient.createHandoverLink).toHaveBeenCalledTimes(1)
      expect(data.handoverLink).toEqual(expect.stringContaining('clientId=sentence-plan'))
    })

    it('starts a new session for the other scenario, leaving the first one alone', async () => {
      const existing = session('learner-1', { scenarioId: 'san-v2-community' })
      const store = setup(
        launcher({ sessions: [existing], learnerScenarioSessionIds: { 'san-v2-community': ['learner-1'] } }),
      )
      const { context } = start('san-v2-prison')

      await startOrContinueLearnerSession(store.effectDeps)(context)

      const { sessions, learnerScenarioSessionIds } = store.trainingLauncher()
      expect(sessions).toHaveLength(2)
      expect(sessions[0]).toBe(existing)
      expect(learnerScenarioSessionIds).toEqual({
        'san-v2-community': ['learner-1'],
        'san-v2-prison': [sessions[1].id],
      })
    })

    it('removes the new session again when the Coordinator API fails, so it does not show as in progress', async () => {
      const store = setup()
      store.deps.coordinatorApiClient.createOasysAssociation.mockRejectedValue(new Error('Coordinator down'))
      const { context, data } = start('san-v2-community')

      await startOrContinueLearnerSession(store.effectDeps)(context)

      expect(store.trainingLauncher().sessions).toEqual([])
      expect(store.trainingLauncher().learnerScenarioSessionIds).toEqual({})
      expect(data.launchError).toBe(LAUNCH_FAILED_MESSAGE)
      expect(data.handoverLink).toBeUndefined()
    })

    it('shows an error when the handover link cannot be created', async () => {
      const store = setup()
      store.deps.handoverApiClient.createHandoverLink.mockRejectedValue(new Error('Handover down'))
      const { context, data } = start('san-v2-community')

      await startOrContinueLearnerSession(store.effectDeps)(context)

      expect(data.launchError).toBe(HANDOVER_FAILED_MESSAGE)
      expect(store.trainingLauncher().sessions).toHaveLength(1)
    })

    it.each([
      ['a scenario learners cannot see', { scenarioId: 'mental-health-focus', service: 'strengths-and-needs' }],
      ['a service learners cannot open', { scenarioId: 'san-v2-community', service: 'tiering' }],
    ])('refuses %s', async (_label, post) => {
      const store = setup()
      const { context, data } = createContext({ post })

      await startOrContinueLearnerSession(store.effectDeps)(context)

      expect(data.launchError).toBe(LAUNCH_FAILED_MESSAGE)
      expect(store.deps.preferencesStore.update).not.toHaveBeenCalled()
    })
  })

  describe('resetLearnerScenario', () => {
    it('removes the scenario from both the sessions list and the index, leaving no orphans', async () => {
      const store = setup(
        launcher({
          sessions: [
            session('community-1', { scenarioId: 'san-v2-community' }),
            session('prison-1', { scenarioId: 'san-v2-prison' }),
            session('trainer-1'),
            session('community-2', { scenarioId: 'san-v2-community' }),
          ],
          learnerScenarioSessionIds: {
            'san-v2-community': ['community-1', 'community-2'],
            'san-v2-prison': ['prison-1'],
          },
        }),
      )
      const { context, userSession } = createContext({ post: { scenarioId: 'san-v2-community' } })

      await resetLearnerScenario(store.effectDeps)(context)

      const { sessions, learnerScenarioSessionIds } = store.trainingLauncher()
      expect(sessions.map(item => item.id)).toEqual(['prison-1', 'trainer-1'])
      expect(learnerScenarioSessionIds).toEqual({ 'san-v2-prison': ['prison-1'] })
      const indexedIds = Object.values(learnerScenarioSessionIds ?? {}).flat()
      expect(indexedIds.every(id => sessions.some(item => item.id === id))).toBe(true)
      expect(userSession.notifications).toEqual([
        expect.objectContaining({
          title: 'Scenario reset',
          message: 'Strengths and Needs v2 · Community has been reset.',
        }),
      ])
    })

    it('lets the reset scenario start again from scratch', async () => {
      const store = setup(
        launcher({
          sessions: [session('community-1', { scenarioId: 'san-v2-community' })],
          learnerScenarioSessionIds: { 'san-v2-community': ['community-1'] },
        }),
      )

      await resetLearnerScenario(store.effectDeps)(createContext({ post: { scenarioId: 'san-v2-community' } }).context)
      await startOrContinueLearnerSession(store.effectDeps)(
        createContext({ post: { scenarioId: 'san-v2-community', service: 'strengths-and-needs' } }).context,
      )

      const { sessions, learnerScenarioSessionIds } = store.trainingLauncher()
      expect(sessions).toHaveLength(1)
      expect(sessions[0].id).not.toBe('community-1')
      expect(learnerScenarioSessionIds).toEqual({ 'san-v2-community': [sessions[0].id] })
      expect(store.deps.coordinatorApiClient.createOasysAssociation).toHaveBeenCalledTimes(1)
    })

    it('does nothing for a scenario learners cannot see', async () => {
      const store = setup(launcher({ sessions: [session('trainer-1')] }))
      const { context, userSession } = createContext({ post: { scenarioId: 'trainer-1' } })

      await resetLearnerScenario(store.effectDeps)(context)

      expect(store.deps.preferencesStore.update).not.toHaveBeenCalled()
      expect(userSession.notifications).toBeUndefined()
    })
  })

  describe('loadLearnerScenarios', () => {
    it('lists only the two SAN v2 scenarios, marking the one in progress', async () => {
      const store = setup(
        launcher({
          sessions: [session('prison-1', { scenarioId: 'san-v2-prison' })],
          learnerScenarioSessionIds: { 'san-v2-prison': ['prison-1'] },
        }),
      )
      const { context, data } = createContext({ query: { scenario: 'san-v2-prison', section: 'needs' } })

      await loadLearnerScenarios(store.effectDeps)(context)

      const rows = data.learnerScenarios as LearnerScenarioRow[]
      expect(rows.map(row => [row.id, row.inProgress, row.open, row.section])).toEqual([
        ['san-v2-community', false, false, 'person'],
        ['san-v2-prison', true, true, 'needs'],
      ])
      expect(rows[0].actions.map(action => action.text)).toEqual(['Start Strengths and Needs', 'Start Sentence Plan'])
      expect(rows[1].actions.map(action => action.text)).toEqual([
        'Continue Strengths and Needs',
        'Continue Sentence Plan',
      ])
    })
  })

  describe('loadLearnerResetTarget', () => {
    it('only offers a reset for a scenario with saved progress', async () => {
      const store = setup(
        launcher({
          sessions: [session('prison-1', { scenarioId: 'san-v2-prison' })],
          learnerScenarioSessionIds: { 'san-v2-prison': ['prison-1'] },
        }),
      )
      const inProgress = createContext({ query: { scenario: 'san-v2-prison' } })
      const notStarted = createContext({ query: { scenario: 'san-v2-community' } })

      await loadLearnerResetTarget(store.effectDeps)(inProgress.context)
      await loadLearnerResetTarget(store.effectDeps)(notStarted.context)

      expect(inProgress.data.resetScenario).toEqual({ id: 'san-v2-prison', name: 'Strengths and Needs v2 · Prison' })
      expect(notStarted.data.resetScenario).toBeUndefined()
    })
  })

  describe('index helpers', () => {
    it('addLearnerSession appends to sessions and to that scenario only', () => {
      const result = addLearnerSession(
        launcher({ sessions: [session('trainer-1')], learnerScenarioSessionIds: { 'san-v2-prison': ['p'] } }),
        session('c', { scenarioId: 'san-v2-community' }) as Session & { scenarioId: string },
      )

      expect(result.sessions.map(item => item.id)).toEqual(['trainer-1', 'c'])
      expect(result.learnerScenarioSessionIds).toEqual({ 'san-v2-prison': ['p'], 'san-v2-community': ['c'] })
    })

    it('learnerSessionsFor skips IDs whose session was removed elsewhere', () => {
      const trainingLauncher = launcher({
        sessions: [session('b', { scenarioId: 'san-v2-community' })],
        learnerScenarioSessionIds: { 'san-v2-community': ['a', 'b'] },
      })

      expect(learnerSessionsFor(trainingLauncher, 'san-v2-community').map(item => item.id)).toEqual(['b'])
      expect(learnerSessionsFor(trainingLauncher, 'san-v2-prison')).toEqual([])
    })

    it('removeSessions keeps the index in step and drops empty scenarios', () => {
      const result = removeSessions(
        launcher({
          sessions: [session('a'), session('b'), session('c')],
          learnerScenarioSessionIds: { 'san-v2-community': ['a', 'b'], 'san-v2-prison': ['c'] },
        }),
        ['a', 'c'],
      )

      expect(result.sessions.map(item => item.id)).toEqual(['b'])
      expect(result.learnerScenarioSessionIds).toEqual({ 'san-v2-community': ['b'] })
    })

    it('removeLearnerScenario also removes sessions tagged with the scenario that the index missed', () => {
      const { trainingLauncher, removed } = removeLearnerScenario(
        launcher({ sessions: [session('a', { scenarioId: 'san-v2-community' }), session('b')] }),
        'san-v2-community',
      )

      expect(removed.map(item => item.id)).toEqual(['a'])
      expect(trainingLauncher.sessions.map(item => item.id)).toEqual(['b'])
      expect(trainingLauncher.learnerScenarioSessionIds).toEqual({})
    })
  })
})
