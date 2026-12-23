import { createForgePackage } from '@ministryofjustice/hmpps-forge/core/authoring'
import { ForgeTestHarness } from '@ministryofjustice/hmpps-forge/core/testing'
import { govukComponents } from '@ministryofjustice/hmpps-forge/govuk-components'
import { mojComponents } from '@ministryofjustice/hmpps-forge/moj-components'
import nunjucksSetup from '../../../utils/nunjucksSetup'
import { TrainingSessionLauncherEffectsDeps } from '../../training-session-launcher/effects/types'
import { Session, TrainingLauncherPreferences } from '../../training-session-launcher/types'
import { trainingLaunchpadEffectRegistry } from '../effects'
import { LaunchpadNotification } from '../effects/shared'
import { trainingLaunchpadJourney } from '.'

// faker is ESM only, which Jest cannot load, so randomised values come from the mock below
jest.mock('@faker-js/faker', () => ({ fakerEN_GB: {}, faker: {} }))
jest.mock('../../training-session-launcher/scenarios', () => ({
  ...jest.requireActual('../../training-session-launcher/scenarios'),
  applyRandomization: jest.fn((fixed: Record<string, string>) => ({
    givenName: 'Sam',
    familyName: 'Smith',
    location: 'COMMUNITY',
    crn: 'X100000',
    oasysAssessmentPk: '1000000',
    ...fixed,
  })),
}))
jest.mock('../../training-session-launcher/effects/sessions/reserveUniqueIdentifiers', () => ({
  reserveUniqueIdentifiers: jest.fn(async () => ({ crn: 'X123456', oasysAssessmentPk: '7654321' })),
  reserveUniqueOasysAssessmentPk: jest.fn(async () => '2222222'),
}))
jest.mock('@ministryofjustice/hmpps-azure-telemetry', () => ({ telemetry: { trackEvent: jest.fn() } }))
jest.mock('../../training-session-launcher/effects/sessions/trainingStubs')
jest.mock('../../../../logger')

const nunjucksEnv = nunjucksSetup()

const learnerSession = {
  id: 'learner-1',
  name: 'Strengths and Needs v2 · Prison',
  createdAt: Date.UTC(2025, 11, 18, 10, 30),
  targetApplication: 'strengths-and-needs',
  flags: ['SAN_BETA'],
  scenarioId: 'san-v2-prison',
  values: { crn: 'X123456', givenName: 'Sam', familyName: 'Smith', location: 'PRISON', gender: '1' },
} as unknown as Session

const trainerSession = {
  ...learnerSession,
  id: 'trainer-1',
  name: 'POM Module 8',
  scenarioId: undefined,
  values: { ...learnerSession.values, crn: 'X654321', location: 'COMMUNITY' },
} as unknown as Session

const savedScenario = {
  id: 'saved-1',
  name: 'My custom case',
  description: 'Custom scenario based on Strengths and Needs v2.',
  basedOn: 'san-v2-community',
  flags: ['SAN_BETA'],
  fixedValues: { givenName: 'Alex', familyName: 'Jones' },
  createdAt: 1,
}

type Request = {
  body?: Record<string, unknown>
  query?: Record<string, string>
}

function setup(initial: Partial<TrainingLauncherPreferences> = {}) {
  let stored: Record<string, unknown> = {
    trainingLauncher: { savedScenarios: [], sessions: [], ...initial },
  }
  const deps = {
    preferencesStore: {
      get: jest.fn(async () => stored),
      update: jest.fn(async (_id: string, change: (current: Record<string, unknown>) => Record<string, unknown>) => {
        stored = change(stored)
      }),
    },
    handoverApiClient: {
      createHandoverLink: jest.fn(async () => ({ handoverLink: 'http://handover/link', handoverSessionId: 'h-1' })),
      updateContext: jest.fn(async () => ({})),
    },
    wiremockAdminClient: {},
    coordinatorApiClient: {
      createOasysAssociation: jest.fn(async () => ({ sentencePlanId: 'plan-1', sentencePlanVersion: 0 })),
    },
  } as unknown as TrainingSessionLauncherEffectsDeps

  const client = new ForgeTestHarness()
    .registerGlobalComponents(govukComponents)
    .registerGlobalComponents(mojComponents)
    .registerPackage(
      createForgePackage<TrainingSessionLauncherEffectsDeps>({
        journey: trainingLaunchpadJourney,
        functions: [trainingLaunchpadEffectRegistry],
      }),
      deps,
    )
    .createClient()

  // One user session across requests, so notifications reach the next page as they do in the app
  const userSession: { notifications?: LaunchpadNotification[] } = {}
  const requestOptions = ({ body, query }: Request) => ({
    body,
    query,
    session: userSession,
    state: { preferencesId: 'preferences-1', csrfToken: 'csrf-token' },
  })

  return {
    deps,
    trainingLauncher: () => stored.trainingLauncher as TrainingLauncherPreferences,
    get: (path: string, request: Request = {}) => client.get(path, requestOptions(request)),
    post: (path: string, request: Request = {}) => client.post(path, requestOptions(request)),
  }
}

type ForgeResult = Awaited<ReturnType<ReturnType<typeof setup>['get']>>

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')

/** Renders the page the way the Nunjucks renderer does: request state, then the step's view locals */
function render(result: ForgeResult): string {
  if (result.type !== 'render') {
    throw new Error(`Expected a page, got ${JSON.stringify(result)}`)
  }

  const { context } = result

  const html = nunjucksEnv.render(`${context.step.view?.template}.njk`, {
    csrfToken: 'csrf-token',
    ...context.step.view?.locals,
    blocks: [],
    step: context.step,
    ancestors: context.ancestors,
    routeTree: context.routeTree,
    answers: context.answers,
    data: context.data,
    fieldValidationErrors: context.fieldValidationErrors,
    domainValidationErrors: context.domainValidationErrors,
  })

  // Catches template variables that do not exist
  expect(text(html)).not.toMatch(/undefined|\[object Object\]|NaN/)
  expect(html).not.toMatch(/="undefined|undefined\//)

  return html
}

const navLinks = (html: string) =>
  [
    ...(html.match(/<nav class="launchpad-navigation"[\s\S]*?<\/nav>/)?.[0] ?? '').matchAll(/<a [^>]*>([^<]+)<\/a>/g),
  ].map(match => match[1])

// The shared ARNS header partial has its own selectors
const sharedHeaderSelectors = [
  'hmpps-arns-header-link',
  'arns-header-user-dropdown-menu',
  'arns-header-user-dropdown-menu-account-link',
  'arns-header-user-dropdown-menu-sign-out-link',
]

function expectPrefixedSelectors(html: string) {
  const ids = [...html.matchAll(/data-ai-id="([^"]*)"/g)]
    .map(match => match[1])
    .filter(id => !sharedHeaderSelectors.includes(id))

  expect(ids.length).toBeGreaterThan(0)
  expect(ids.filter(id => !id.startsWith('training-launchpad-'))).toEqual([])
}

type Role = 'learner' | 'trainer'

const roles: { role: Role; caption: string }[] = [
  { role: 'learner', caption: 'Learners' },
  { role: 'trainer', caption: 'Trainers' },
]

/** Stored preferences with one learner session and one trainer session */
const withBothRoles = (): Partial<TrainingLauncherPreferences> => ({
  sessions: [learnerSession, trainerSession],
  learnerScenarioSessionIds: { 'san-v2-prison': ['learner-1'] },
})

const sessionIdFromRedirect = (result: ForgeResult) =>
  new URL(`http://app${(result as { url: string }).url}`).searchParams.get('created')

describe('training launchpad journey', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('redirects the root to the home page', async () => {
    const result = await setup().get('/training-launchpad')

    expect(result).toMatchObject({ type: 'redirect', url: '/training-launchpad/home' })
  })

  it('renders the home page with both role cards and only the Home link in the navigation', async () => {
    const html = render(await setup().get('/training-launchpad/home'))

    expect(text(html)).toContain('ARNS Assess and plan Training environment')
    expect(text(html)).toContain('Welcome to the ARNS training environment.')
    expect(text(html)).toContain('Strengths and Needs (SAN)')
    expect(text(html)).toContain('Sentence Plan (SP)')
    expect(text(html)).toContain('Select a role to access a training space.')
    expect(html).toContain('href="/training-launchpad/learner/select-a-scenario"')
    expect(html).toContain('href="/training-launchpad/trainer/select-a-scenario"')
    expect(html).toContain('data-ai-id="hmpps-arns-header-link" href="/training-launchpad/home"')
    expect(html).toContain('/assets/css/forms/training-launchpad/assets/form.css')
    expect(html).toContain('/assets/js/forms/training-launchpad/assets/form.js')
    expect(html).toContain('preferences-1')
    expect(navLinks(html)).toEqual(['Home'])
    expect(html).toMatch(/data-ai-id="training-launchpad-nav-home"\s+aria-current="page"/)
    expectPrefixedSelectors(html)
  })

  describe.each(roles)('$caption', ({ role, caption }) => {
    const base = `/training-launchpad/${role}`

    describe('All scenarios', () => {
      it('lists every scenario in one table with its session count and collapsed details', async () => {
        const html = render(await setup(withBothRoles()).get(`${base}/select-a-scenario`))
        const page = text(html)

        expect(page).toContain(`${caption} All scenarios`)
        expect(page).toContain('Select a training scenario to start or continue a session.')
        expect(html).toContain('data-ai-id="training-launchpad-back-home"')
        expect(navLinks(html)).toEqual(['Home', 'Scenarios', 'Sessions'])
        expect(html).toMatch(/data-ai-id="training-launchpad-nav-scenarios"\s+aria-current="page"/)
        expect(html).not.toContain('launchpad-workspace')
        expect(html.match(/data-ai-id="training-launchpad-scenario-row"/g)).toHaveLength(7)
        expect(page).toContain('Sentence Plan · Random practice case')
        expect(page).toContain('Strengths and Needs & Sentence Plan · Private Beta')
        expect(page).toContain('Strengths and Needs v2 · Community')
        expect(page).toContain('POM Module 8')
        expect(page).toContain('Strengths and Needs (v2) and Sentence Plan · Prison')
        expect(html).toContain(`href="${base}/scenario?scenario=san-v2-prison"`)
        expect(page).toContain('View scenario details')
        expect(html).not.toMatch(/data-preview open/)

        const counts = [...html.matchAll(/data-ai-id="training-launchpad-scenario-session-count">([^<]+)</g)].map(
          match => match[1],
        )
        // Each role only counts its own sessions
        expect(counts.filter(count => count === '1 session')).toHaveLength(1)
        expect(counts.filter(count => count === '0 sessions')).toHaveLength(6)
        expectPrefixedSelectors(html)
      })

      it('opens one scenario on the tab in the query', async () => {
        const html = render(
          await setup().get(`${base}/select-a-scenario`, { query: { scenario: 'san-v2-prison', section: 'needs' } }),
        )

        expect(html.match(/data-preview open/g)).toHaveLength(1)
        expect(html).toContain('data-ai-id="training-launchpad-details-needs"')
        expect(html).toContain('aria-label="Strengths and Needs v2 · Prison scenario details"')
        expect(html).toContain(`href="${base}/select-a-scenario?scenario=san-v2-prison&amp;section=person`)
      })
    })

    describe('Scenario page', () => {
      it('shows the scenario with Start a new session and no sessions yet', async () => {
        const html = render(await setup().get(`${base}/scenario`, { query: { scenario: 'san-v2-community' } }))
        const page = text(html)

        expect(page).toContain('Scenario Strengths and Needs v2 · Community')
        expect(html).toContain('<title>Strengths and Needs v2 · Community - Training -')
        expect(html).toContain('data-ai-id="training-launchpad-back-to-scenarios"')
        expect(page).toContain('Back to all scenarios')
        expect(page).toContain('Start a new session')
        expect(page).toContain('There are no sessions for this scenario.')
        expect(page).not.toContain('Latest session')
        expect(html).not.toContain('data-ai-id="training-launchpad-delete-all-sessions"')
        expect(html).toMatch(/data-ai-id="training-launchpad-nav-scenarios"\s+aria-current="location"/)

        if (role === 'trainer') {
          expect(html).toContain(
            'href="/training-launchpad/trainer/customise-scenario?scenario=san-v2-community" data-ai-id="training-launchpad-customise-scenario"',
          )
        } else {
          expect(page).not.toContain('Customise scenario')
        }
        expectPrefixedSelectors(html)
      })

      it('goes back to All scenarios for a scenario that does not exist', async () => {
        const result = await setup().get(`${base}/scenario`, { query: { scenario: 'missing' } })

        expect(result).toMatchObject({ type: 'redirect', url: `${base}/select-a-scenario` })
      })

      it('creates a Not started session with reserved identifiers and shows it as the latest session', async () => {
        const harness = setup()
        const result = await harness.post(`${base}/scenario`, {
          query: { scenario: 'san-v2-community' },
          body: { action: 'create', scenarioId: 'san-v2-community' },
        })
        const sessionId = sessionIdFromRedirect(result)

        expect(result).toMatchObject({
          type: 'redirect',
          url: `${base}/scenario?scenario=san-v2-community&created=${sessionId}`,
        })

        const [stored] = harness.trainingLauncher().sessions
        expect(stored).toMatchObject({
          id: sessionId,
          scenarioId: 'san-v2-community',
          launchpadStatus: 'Not started',
          sentencePlanId: 'plan-1',
          values: { crn: 'X123456', oasysAssessmentPk: '7654321' },
        })
        expect(harness.deps.coordinatorApiClient.createOasysAssociation).toHaveBeenCalledTimes(1)
        expect(harness.trainingLauncher().learnerScenarioSessionIds).toEqual(
          role === 'learner' ? { 'san-v2-community': [sessionId] } : {},
        )

        const html = render(
          await harness.get(`${base}/scenario`, { query: { scenario: 'san-v2-community', created: sessionId! } }),
        )
        const page = text(html)

        expect(page).toContain('Latest session')
        expect(page).toContain('New session created. It is now the latest session.')
        expect(html).toContain('id="learner-latest-session" class="learner-history__just-created"')
        expect(page).toContain('Not started')
        expect(page).toContain('Charlie Patterson • X123456 • Community')
        expect(page).toContain('Created just now')
        expect(html).toContain('data-ai-id="training-launchpad-start-strengths-and-needs"')
        expect(html).toContain('data-ai-id="training-launchpad-start-sentence-plan"')
        expect(page).not.toContain('Continue session')
        expect(page).not.toContain('Reset session')
        expect(page).toContain('Delete session')
        expect(page).not.toContain('Session history')
        expect(html).toContain(`href="${base}/delete-all-sessions?scenario=san-v2-community"`)
        expectPrefixedSelectors(html)
      })

      it('moves older sessions into Session history, newest first', async () => {
        const harness = setup()
        const create = () =>
          harness.post(`${base}/scenario`, {
            query: { scenario: 'san-v2-community' },
            body: { action: 'create', scenarioId: 'san-v2-community' },
          })
        const now = jest.spyOn(Date, 'now')

        now.mockReturnValue(Date.UTC(2026, 0, 10, 9, 0))
        const first = sessionIdFromRedirect(await create())
        now.mockReturnValue(Date.UTC(2026, 0, 10, 9, 5))
        const second = sessionIdFromRedirect(await create())

        const html = render(await harness.get(`${base}/scenario`, { query: { scenario: 'san-v2-community' } }))
        now.mockRestore()

        const latest = html.slice(html.indexOf('id="learner-latest-session"'), html.indexOf('id="history-heading"'))
        const history = html.slice(html.indexOf('id="history-heading"'))

        expect(text(html)).toContain('Session history')
        expect(latest).toContain(`data-session-id="${second}"`)
        expect(history).toContain(`data-session-id="${first}"`)
        // The same person in both sessions, so the cards show the start of the session ID
        expect(text(html)).toContain(`Charlie Patterson • X123456 • Community • Session ${first!.slice(0, 8)}`)
      })

      it('shows the error and keeps no session when the Coordinator API fails', async () => {
        const harness = setup()
        ;(harness.deps.coordinatorApiClient.createOasysAssociation as jest.Mock).mockRejectedValueOnce(
          new Error('down'),
        )

        const html = render(
          await harness.post(`${base}/scenario`, {
            query: { scenario: 'san-v2-community' },
            body: { action: 'create', scenarioId: 'san-v2-community' },
          }),
        )

        expect(text(html)).toContain('The session could not be created.')
        expect(harness.trainingLauncher().sessions).toEqual([])
      })
    })

    describe('Start and Continue', () => {
      const notStarted = {
        ...learnerSession,
        id: 'session-1',
        scenarioId: 'san-v2-community',
        launchpadStatus: 'Not started',
      } as unknown as Session
      const initial = (): Partial<TrainingLauncherPreferences> => ({
        sessions: [notStarted],
        learnerScenarioSessionIds: role === 'learner' ? { 'san-v2-community': ['session-1'] } : {},
      })

      it('opens the session through the Handover service and marks it In progress', async () => {
        const harness = setup(initial())
        const returnPath = `${base}/scenario?scenario=san-v2-community&history=session-1`
        const result = await harness.post(`${base}/scenario`, {
          query: { scenario: 'san-v2-community' },
          body: { action: 'launch', sessionId: 'session-1', service: 'strengths-and-needs', returnPath },
        })

        expect(result).toMatchObject({ type: 'redirect', url: expect.stringContaining('http://handover/link') })
        expect(harness.deps.handoverApiClient.createHandoverLink).toHaveBeenCalledWith(
          expect.objectContaining({
            user: expect.objectContaining({ returnUrl: expect.stringMatching(/history=session-1$/) }),
          }),
        )
        expect(harness.trainingLauncher().sessions[0]).toMatchObject({
          launchpadStatus: 'In progress',
          launchpadService: 'strengths-and-needs',
        })

        const html = render(await harness.get(`${base}/scenario`, { query: { scenario: 'san-v2-community' } }))

        expect(text(html)).toContain('In progress')
        expect(html).toMatch(/value="strengths-and-needs" name="service"[^>]*\s+id="continue-session-session-1"/)
        expect(html).not.toContain('data-ai-id="training-launchpad-start-sentence-plan"')
        expect(text(html)).toContain('Reset session')
      })

      it('sends people back to All sessions when the return path is not a launchpad page', async () => {
        const harness = setup(initial())

        await harness.post(`${base}/your-sessions`, {
          body: {
            action: 'launch',
            sessionId: 'session-1',
            service: 'sentence-plan',
            returnPath: 'https://example.com',
          },
        })

        expect(harness.deps.handoverApiClient.createHandoverLink).toHaveBeenCalledWith(
          expect.objectContaining({
            user: expect.objectContaining({ returnUrl: expect.stringMatching(`${base}/your-sessions$`) }),
          }),
        )
      })

      it('shows an error when the handover link cannot be created', async () => {
        const harness = setup(initial())
        ;(harness.deps.handoverApiClient.createHandoverLink as jest.Mock).mockRejectedValueOnce(new Error('down'))

        const html = render(
          await harness.post(`${base}/your-sessions`, {
            body: {
              action: 'launch',
              sessionId: 'session-1',
              service: 'sentence-plan',
              returnPath: `${base}/your-sessions`,
            },
          }),
        )

        expect(text(html)).toContain('The session could not be opened.')
        expect(harness.trainingLauncher().sessions[0]).toMatchObject({ launchpadStatus: 'Not started' })
      })
    })

    describe('Reset and delete', () => {
      const started = {
        ...learnerSession,
        id: 'session-1',
        scenarioId: 'san-v2-community',
        launchpadStatus: 'In progress',
        launchpadService: 'sentence-plan',
        sentencePlanId: 'old-plan',
        values: { ...learnerSession.values, oasysAssessmentPk: '1111111' },
      } as unknown as Session
      const other = { ...started, id: 'session-2', scenarioId: 'san-v2-prison' } as unknown as Session
      const initial = (): Partial<TrainingLauncherPreferences> => ({
        sessions: [started, other],
        learnerScenarioSessionIds:
          role === 'learner' ? { 'san-v2-community': ['session-1'], 'san-v2-prison': ['session-2'] } : {},
      })

      it('confirms and resets a session to Not started with a fresh OASys assessment PK', async () => {
        const harness = setup(initial())
        const query = { session: 'session-1', scenario: 'san-v2-community' }
        const html = render(await harness.get(`${base}/reset-session`, { query }))

        expect(text(html)).toContain('Are you sure you want to reset this session?')
        expect(text(html)).toContain('Strengths and Needs v2 · Community, Sam Smith, X123456')
        expect(text(html)).toContain('This will mark this session as Not started.')
        expect(text(html)).toContain('Yes, reset session')
        expect(html).toContain(`href="${base}/scenario?scenario=san-v2-community&amp;history=session-1"`)
        expect(navLinks(html)).toEqual([])
        expectPrefixedSelectors(html)

        const result = await harness.post(`${base}/reset-session`, { query, body: { action: 'confirm', ...query } })

        expect(result).toMatchObject({
          type: 'redirect',
          url: `${base}/scenario?scenario=san-v2-community&history=session-1`,
        })
        expect(harness.trainingLauncher().sessions[0]).toMatchObject({
          id: 'session-1',
          launchpadStatus: 'Not started',
          sentencePlanId: 'plan-1',
          values: { oasysAssessmentPk: '2222222' },
        })
        expect(harness.trainingLauncher().sessions[0]).not.toHaveProperty('launchpadService', 'sentence-plan')
        expect(harness.trainingLauncher().sessions[1]).toMatchObject({ launchpadStatus: 'In progress' })

        const page = render(await harness.get(`${base}/scenario`, { query: { scenario: 'san-v2-community' } }))
        expect(text(page)).toContain('Session reset')
        expect(html).not.toContain('class="govuk-notification-banner')
      })

      it('keeps the session as it was when the reset fails', async () => {
        const harness = setup(initial())
        ;(harness.deps.coordinatorApiClient.createOasysAssociation as jest.Mock).mockRejectedValueOnce(
          new Error('down'),
        )
        const body = { action: 'confirm', session: 'session-1', scenario: 'san-v2-community' }

        const html = render(await harness.post(`${base}/reset-session`, { body }))

        expect(text(html)).toContain('The session could not be reset.')
        expect(harness.trainingLauncher().sessions[0]).toMatchObject({
          launchpadStatus: 'In progress',
          sentencePlanId: 'old-plan',
          values: { oasysAssessmentPk: '1111111' },
        })
      })

      it('confirms and deletes one session from All sessions', async () => {
        const harness = setup(initial())
        const query = { session: 'session-1', from: 'sessions' }
        const html = render(await harness.get(`${base}/delete-session`, { query }))

        expect(text(html)).toContain('Are you sure you want to delete this session?')
        expect(text(html)).toContain('This will permanently delete this session. No other sessions will change.')
        expect(html).toContain(`href="${base}/your-sessions?session=session-1"`)

        const result = await harness.post(`${base}/delete-session`, { body: { action: 'confirm', ...query } })

        expect(result).toMatchObject({ type: 'redirect', url: `${base}/your-sessions` })
        expect(harness.trainingLauncher().sessions.map(session => session.id)).toEqual(['session-2'])
        expect(harness.trainingLauncher().learnerScenarioSessionIds).toEqual(
          role === 'learner' ? { 'san-v2-prison': ['session-2'] } : {},
        )
        expect(text(render(await harness.get(`${base}/your-sessions`)))).toContain('Session deleted')
      })

      it('deletes all sessions for one scenario only', async () => {
        const harness = setup(initial())
        const html = render(
          await harness.get(`${base}/delete-all-sessions`, { query: { scenario: 'san-v2-community' } }),
        )

        expect(text(html)).toContain('Are you sure you want to delete all sessions for this scenario?')
        expect(text(html)).toContain('Yes, delete all sessions')

        const result = await harness.post(`${base}/delete-all-sessions`, {
          body: { action: 'confirm', scenario: 'san-v2-community' },
        })

        expect(result).toMatchObject({ type: 'redirect', url: `${base}/scenario?scenario=san-v2-community` })
        expect(harness.trainingLauncher().sessions.map(session => session.id)).toEqual(['session-2'])
        expect(
          text(render(await harness.get(`${base}/scenario`, { query: { scenario: 'san-v2-community' } }))),
        ).toContain('Sessions deleted')
      })

      it("resets all of this role's sessions and leaves the other role's sessions", async () => {
        const harness = setup(withBothRoles())
        const html = render(await harness.get(`${base}/reset-sessions`))

        expect(text(html)).toContain('Are you sure you want to reset all sessions?')

        const result = await harness.post(`${base}/reset-sessions`, { body: { action: 'confirm' } })

        expect(result).toMatchObject({ type: 'redirect', url: `${base}/your-sessions` })
        expect(harness.trainingLauncher().sessions.map(session => session.id)).toEqual([
          role === 'learner' ? 'trainer-1' : 'learner-1',
        ])
      })

      it('goes back when there is nothing to confirm', async () => {
        const harness = setup()

        expect(await harness.get(`${base}/delete-session`, { query: { session: 'missing' } })).toMatchObject({
          type: 'redirect',
          url: `${base}/your-sessions`,
        })
        expect(await harness.get(`${base}/reset-sessions`)).toMatchObject({
          type: 'redirect',
          url: `${base}/your-sessions`,
        })
        expect(
          await harness.get(`${base}/delete-all-sessions`, { query: { scenario: 'san-v2-community' } }),
        ).toMatchObject({ type: 'redirect', url: `${base}/scenario?scenario=san-v2-community` })
      })
    })

    describe('All sessions', () => {
      const sessions = (): Partial<TrainingLauncherPreferences> => {
        const make = (id: string, scenarioId: string, status: string, minutes: number) =>
          ({
            ...learnerSession,
            id,
            scenarioId,
            launchpadStatus: status,
            createdAt: Date.UTC(2026, 0, 10, 9, minutes),
          }) as unknown as Session

        return {
          sessions: [
            make('older', 'san-v2-prison', 'In progress', 0),
            make('newer', 'san-v2-community', 'Not started', 10),
          ],
          learnerScenarioSessionIds:
            role === 'learner' ? { 'san-v2-prison': ['older'], 'san-v2-community': ['newer'] } : {},
        }
      }

      it('lists the sessions newest first with the View filter', async () => {
        const html = render(await setup(sessions()).get(`${base}/your-sessions`))
        const page = text(html)

        expect(page).toContain(`${caption} All sessions`)
        expect(page).toContain('View and manage your training sessions from various scenarios.')
        expect(html).toContain(`href="${base}/select-a-scenario" role="button"`)
        expect(navLinks(html)).toEqual(['Home', 'Scenarios', 'Sessions'])
        expect(html).toMatch(/data-ai-id="training-launchpad-nav-sessions"\s+aria-current="page"/)
        expect(html).toContain('<option value="">All sessions</option>')
        expect(html).toContain('<option value="san-v2-prison">SAN v2 · Prison</option>')
        expect(html).toContain('<option value="default">SP · Random practice case</option>')
        expect(html).toContain('<option value="status:Not started">Not started</option>')
        expect(html.indexOf('data-session-id="newer"')).toBeLessThan(html.indexOf('data-session-id="older"'))
        expect(html).not.toContain('Latest session')
        expect(html).toContain(`href="${base}/reset-sessions"`)
        expect(html).toContain(`href="${base}/delete-session?session=newer&amp;from=sessions"`)
        expectPrefixedSelectors(html)
      })

      it('filters by scenario and by status, and hides Delete all sessions while filtered', async () => {
        const harness = setup(sessions())
        const byScenario = render(await harness.get(`${base}/your-sessions`, { query: { view: 'san-v2-prison' } }))

        expect(byScenario).toContain('data-session-id="older"')
        expect(byScenario).not.toContain('data-session-id="newer"')
        expect(byScenario).toContain('<option value="san-v2-prison" selected>')
        expect(byScenario).not.toContain('data-ai-id="training-launchpad-delete-all-sessions"')

        const byStatus = render(await harness.get(`${base}/your-sessions`, { query: { view: 'status:Not started' } }))
        expect(byStatus).toContain('data-session-id="newer"')
        expect(byStatus).not.toContain('data-session-id="older"')

        const none = render(await harness.get(`${base}/your-sessions`, { query: { view: 'status:Completed' } }))
        expect(text(none)).toContain('There are no sessions with this status.')

        const empty = render(await harness.get(`${base}/your-sessions`, { query: { view: 'default' } }))
        expect(text(empty)).toContain('There are no sessions for this scenario.')
      })

      it('says there are no sessions yet', async () => {
        const html = render(await setup().get(`${base}/your-sessions`))

        expect(text(html)).toContain('No sessions yet.')
        expect(html).not.toContain('data-ai-id="training-launchpad-delete-all-sessions"')
      })

      it('expands the session in the query', async () => {
        const html = render(await setup(sessions()).get(`${base}/your-sessions`, { query: { session: 'older' } }))

        expect(html).toContain('aria-expanded="true" aria-controls="learner-session-details-older"')
        expect(html).toContain('aria-expanded="false" aria-controls="learner-session-details-newer"')
        expect(html).toMatch(/id="learner-session-details-older" data-ai-id/)
        expect(html).toMatch(/id="learner-session-details-newer" hidden/)
      })
    })
  })

  describe('saved scenarios', () => {
    it('shows saved scenarios to both roles, with Delete scenario for trainers only', async () => {
      const trainer = render(
        await setup({ savedScenarios: [savedScenario] } as unknown as Partial<TrainingLauncherPreferences>).get(
          '/training-launchpad/trainer/select-a-scenario',
        ),
      )
      const learner = render(
        await setup({ savedScenarios: [savedScenario] } as unknown as Partial<TrainingLauncherPreferences>).get(
          '/training-launchpad/learner/select-a-scenario',
        ),
      )

      expect(text(trainer)).toContain('My custom case')
      expect(text(trainer)).toContain('Custom scenario based on Strengths and Needs v2.')
      expect(trainer).toContain('href="/training-launchpad/trainer/delete-scenario?scenario=saved-1"')
      expect(trainer.match(/data-ai-id="training-launchpad-delete-scenario"/g)).toHaveLength(1)
      expect(text(learner)).toContain('My custom case')
      expect(learner).not.toContain('data-ai-id="training-launchpad-delete-scenario"')
    })

    it('starts a session from a saved scenario with its fixed values', async () => {
      const harness = setup({ savedScenarios: [savedScenario] } as unknown as Partial<TrainingLauncherPreferences>)
      await harness.post('/training-launchpad/trainer/scenario', {
        query: { scenario: 'saved-1' },
        body: { action: 'create', scenarioId: 'saved-1' },
      })

      expect(harness.trainingLauncher().sessions[0]).toMatchObject({
        name: 'My custom case',
        scenarioId: 'saved-1',
        values: { givenName: 'Alex', familyName: 'Jones' },
      })
    })

    it('confirms and deletes a saved scenario', async () => {
      const harness = setup({ savedScenarios: [savedScenario] } as unknown as Partial<TrainingLauncherPreferences>)
      const html = render(
        await harness.get('/training-launchpad/trainer/delete-scenario', { query: { scenario: 'saved-1' } }),
      )

      expect(text(html)).toContain("Are you sure you want to delete 'My custom case'?")
      expect(text(html)).toContain('Yes, delete')
      expect(html).toContain('href="/training-launchpad/trainer/scenario?scenario=saved-1"')

      const result = await harness.post('/training-launchpad/trainer/delete-scenario', {
        body: { action: 'confirm', scenario: 'saved-1' },
      })

      expect(result).toMatchObject({ type: 'redirect', url: '/training-launchpad/trainer/select-a-scenario' })
      expect(harness.trainingLauncher().savedScenarios).toEqual([])
      expect(text(render(await harness.get('/training-launchpad/trainer/select-a-scenario')))).toContain(
        'Scenario deleted',
      )
    })

    it('does not offer built-in scenarios for deletion', async () => {
      const result = await setup().get('/training-launchpad/trainer/delete-scenario', {
        query: { scenario: 'default' },
      })

      expect(result).toMatchObject({ type: 'redirect', url: '/training-launchpad/trainer/select-a-scenario' })
    })
  })

  describe('Customise scenario', () => {
    const path = '/training-launchpad/trainer/customise-scenario'

    it('renders the customise form based on the scenario, without the navigation', async () => {
      const html = render(await setup().get(path, { query: { scenario: 'san-v2-prison' } }))
      const page = text(html)

      expect(page).toContain('Trainers Customise scenario')
      expect(page).toContain('Customise the settings of this new scenario to add it to your list.')
      expect(page).toContain('This new scenario is based on: Strengths and Needs v2 · Prison')
      expect(html).toContain('value="Strengths and Needs v2 · Prison (Customised)"')
      expect(page).toContain('Scenario settings')
      expect(page).toContain('Randomise all details')
      for (const label of ['Person details', 'Criminogenic needs', 'Scenario flags', 'Practitioner details']) {
        expect(page).toContain(label)
      }
      expect(page).toContain('Save as a new scenario')
      expect(html).toContain('href="/training-launchpad/trainer/scenario?scenario=san-v2-prison"')
      expect(page).not.toContain('Generate session')
      expect(navLinks(html)).toEqual([])
      expectPrefixedSelectors(html)
    })

    it('saves the form as a new scenario and shows it in All scenarios', async () => {
      const harness = setup()
      const result = await harness.post(path, {
        body: { action: 'save', basedOn: 'san-v2-prison', scenarioName: 'Prison case', givenName: 'Kim' },
      })
      const [saved] = harness.trainingLauncher().savedScenarios

      expect(result).toMatchObject({
        type: 'redirect',
        url: `/training-launchpad/trainer/select-a-scenario?scenario=${saved.id}`,
      })
      expect(saved).toMatchObject({ name: 'Prison case', basedOnPresetId: 'san-v2-prison' })

      const html = render(
        await harness.get('/training-launchpad/trainer/select-a-scenario', { query: { scenario: saved.id } }),
      )
      expect(text(html)).toContain('New scenario added')
      expect(text(html)).toContain('Prison case has been added to your scenarios list.')
      expect(html).toContain(`id="scenario-${saved.id}"`)
    })

    it('shows errors and keeps the form when the scenario name is missing', async () => {
      const html = render(await setup().post(path, { body: { action: 'save', basedOn: 'default', scenarioName: '' } }))

      expect(text(html)).toContain('There is a problem')
      expect(html).toContain('<title>Error: Customise scenario - Training -')
    })

    it('randomises the form without saving', async () => {
      const harness = setup()
      const html = render(
        await harness.post(path, { body: { action: 'randomise', basedOn: 'default', scenarioName: 'Random case' } }),
      )

      expect(html).toContain('value="Random case"')
      expect(harness.trainingLauncher().savedScenarios).toEqual([])
    })
  })
})
