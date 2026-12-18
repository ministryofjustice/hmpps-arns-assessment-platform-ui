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
  name: 'POM module 8',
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

describe('training launchpad journey', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('redirects the root to the home page', async () => {
    const result = await setup().get('/training-launchpad')

    expect(result).toMatchObject({ type: 'redirect', url: '/training-launchpad/home' })
  })

  it('renders the home page with both role cards and a header link that stays on the launchpad', async () => {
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
    expect(html).toContain('Preferences ID')
    expect(html).toContain('preferences-1')
    expect(navLinks(html)).toEqual([])
    expectPrefixedSelectors(html)
  })

  describe('learners', () => {
    it('lists the SAN v2 scenarios with a Training, Home and Scenarios nav', async () => {
      const launchpad = setup({
        sessions: [learnerSession],
        learnerScenarioSessionIds: { 'san-v2-prison': ['learner-1'] },
      })
      const html = render(
        await launchpad.get('/training-launchpad/learner/select-a-scenario', {
          query: { scenario: 'san-v2-prison', section: 'needs' },
        }),
      )
      const page = text(html)

      expect(navLinks(html)).toEqual(['Home', 'Scenarios'])
      expect(html).toContain('<strong>Training</strong>')
      expect(html).toContain('aria-current="page">Scenarios</a>')
      expect(page).toContain('Back home')
      expect(page).toContain('Learners Start or continue a scenario')
      expect(page).toContain('Strengths and Needs v2 · Community')
      expect(page).toContain('Start Strengths and Needs')
      expect(page).toContain('Start Sentence Plan')
      expect(page).toContain('Continue Strengths and Needs')
      expect(page).toContain('Continue Sentence Plan')
      expect(html.match(/govuk-tag--light-blue[^>]*>In progress/g)).toHaveLength(1)
      expect(html.match(/>Reset scenario</g)).toHaveLength(1)
      expect(html).toContain('href="/training-launchpad/learner/reset-scenario?scenario=san-v2-prison"')
      expect(html.match(/View scenario details/g)).toHaveLength(2)
      expect(page).toContain('Criminogenic need Score')
      expect(html).toContain('name="_csrf" value="csrf-token"')
      expectPrefixedSelectors(html)
    })

    it('redirects to the handover link when a learner starts a scenario they already have', async () => {
      const launchpad = setup({
        sessions: [learnerSession],
        learnerScenarioSessionIds: { 'san-v2-prison': ['learner-1'] },
      })

      const result = await launchpad.post('/training-launchpad/learner/select-a-scenario', {
        body: { action: 'launch', scenarioId: 'san-v2-prison', service: 'sentence-plan' },
      })

      expect(result).toMatchObject({ type: 'redirect', url: 'http://handover/link?clientId=sentence-plan' })
    })

    it('asks before resetting, then resets and shows the banner on the list', async () => {
      const launchpad = setup({
        sessions: [learnerSession, trainerSession],
        learnerScenarioSessionIds: { 'san-v2-prison': ['learner-1'] },
      })

      const confirm = render(
        await launchpad.get('/training-launchpad/learner/reset-scenario', { query: { scenario: 'san-v2-prison' } }),
      )
      expect(text(confirm)).toContain("Are you sure you want to reset the 'Strengths and Needs v2 · Prison' scenario?")
      expect(text(confirm)).toContain('Yes, reset this scenario')
      expect(confirm).toContain('govuk-button--warning')
      expect(confirm).toContain('href="/training-launchpad/learner/select-a-scenario"')
      expectPrefixedSelectors(confirm)

      const reset = await launchpad.post('/training-launchpad/learner/reset-scenario', {
        body: { action: 'reset', scenarioId: 'san-v2-prison' },
      })
      expect(reset).toMatchObject({ type: 'redirect', url: '/training-launchpad/learner/select-a-scenario' })
      expect(launchpad.trainingLauncher().sessions).toEqual([trainerSession])
      expect(launchpad.trainingLauncher().learnerScenarioSessionIds).toEqual({})

      const list = render(await launchpad.get('/training-launchpad/learner/select-a-scenario'))
      expect(list).toContain('govuk-notification-banner--success')
      expect(text(list)).toContain('Scenario reset')
      expect(text(list)).toContain('Strengths and Needs v2 · Prison has been reset.')
      expect(text(list)).toContain('Dismiss')
      expect(list).not.toContain('In progress')

      // The banner shows once
      const again = render(await launchpad.get('/training-launchpad/learner/select-a-scenario'))
      expect(again).not.toContain('govuk-notification-banner')
    })

    it('sends the reset page back to the list when there is nothing to reset', async () => {
      const result = await setup().get('/training-launchpad/learner/reset-scenario', {
        query: { scenario: 'san-v2-community' },
      })

      expect(result).toMatchObject({ type: 'redirect', url: '/training-launchpad/learner/select-a-scenario' })
    })
  })

  describe('trainers', () => {
    it('lists every scenario with Generate, Customise and Delete for a saved scenario', async () => {
      const launchpad = setup({ savedScenarios: [savedScenario] as never })
      const html = render(
        await launchpad.get('/training-launchpad/trainer/select-a-scenario', { query: { scenario: 'saved-1' } }),
      )
      const page = text(html)

      expect(navLinks(html)).toEqual(['Home', 'Scenarios', 'Your sessions'])
      expect(page).toContain('Trainers Select or customise a scenario')
      expect(page).toContain('Your scenarios')
      expect(page).toContain('Generate session')
      expect(page).toContain('Customise scenario')
      expect(page).toContain('Delete scenario')
      expect(html).toContain('href="/training-launchpad/trainer/customise-scenario?scenario=saved-1"')
      expect(html).toContain('href="/training-launchpad/trainer/delete-scenario?scenario=saved-1"')
      expectPrefixedSelectors(html)
    })

    it('generates a session and opens it on Your sessions with a banner', async () => {
      const launchpad = setup()
      const result = await launchpad.post('/training-launchpad/trainer/select-a-scenario', {
        body: { action: 'generate', scenarioId: 'san-v2-community' },
      })
      const [created] = launchpad.trainingLauncher().sessions

      expect(created).toMatchObject({
        values: { crn: 'X123456', oasysAssessmentPk: '7654321' },
        sentencePlanId: 'plan-1',
      })
      expect(created.scenarioId).toBeUndefined()
      expect(result).toMatchObject({
        type: 'redirect',
        url: `/training-launchpad/trainer/your-sessions?session=${created.id}`,
      })

      const html = render(
        await launchpad.get('/training-launchpad/trainer/your-sessions', { query: { session: created.id } }),
      )
      expect(html).toContain('govuk-notification-banner--success')
      expect(text(html)).toContain('Session created')
      expect(html).toMatch(new RegExp(`id="session-${created.id}" open`))
    })

    it('renders the customise page from the chosen scenario', async () => {
      const html = render(
        await setup().get('/training-launchpad/trainer/customise-scenario', {
          query: { scenario: 'san-v2-community' },
        }),
      )
      const page = text(html)

      expect(navLinks(html)).toEqual(['Home', 'Scenarios', 'Your sessions'])
      expect(html).toContain('aria-current="location">Scenarios</a>')
      expect(page).toMatch(/This scenario is based on .+/)
      expect(page).toContain('Scenario name')
      expect(page).toContain('Scenario description')
      expect(page).toContain('Randomise all settings')
      expect(html).toContain('launchpad-button--blue')
      expect(html).toContain('name="dateOfBirth-day"')
      expect(page).toContain('Person Criminogenic needs Scenario flags Practitioner')
      expect(page).toContain('Save as a new scenario')
      expect(page).toContain('Generate session')
      expectPrefixedSelectors(html)
    })

    it('randomises every setting but keeps the name and shows the form again', async () => {
      const html = render(
        await setup().post('/training-launchpad/trainer/customise-scenario', {
          body: {
            action: 'randomise',
            basedOn: 'san-v2-community',
            scenarioName: 'Night shift case',
            givenName: 'Ann',
          },
        }),
      )

      expect(html).toContain('value="Night shift case"')
      expect(html).toContain('name="givenName" type="text" spellcheck="false" value="Sam"')
      expect(html).not.toContain('govuk-error-summary')
    })

    it('shows the error summary when a new scenario has no name', async () => {
      const launchpad = setup()
      const html = render(
        await launchpad.post('/training-launchpad/trainer/customise-scenario', {
          body: { action: 'save', basedOn: 'san-v2-community', scenarioName: '' },
        }),
      )

      expect(html).toContain('govuk-error-summary')
      expect(text(html)).toContain('Enter a scenario name')
      expect(html).toContain('id="scenarioName-error"')
      expect(launchpad.deps.preferencesStore.update).not.toHaveBeenCalled()
    })

    it('saves a new scenario and goes back to it on the scenarios page', async () => {
      const launchpad = setup()
      const result = await launchpad.post('/training-launchpad/trainer/customise-scenario', {
        body: { action: 'save', basedOn: 'san-v2-community', scenarioName: 'Night shift case' },
      })
      const [saved] = launchpad.trainingLauncher().savedScenarios

      expect(saved).toMatchObject({ name: 'Night shift case' })
      expect(result).toMatchObject({
        type: 'redirect',
        url: `/training-launchpad/trainer/select-a-scenario?scenario=${saved.id}`,
      })
    })

    it('lists sessions with the service picker, start, delete and reset all', async () => {
      const launchpad = setup({ sessions: [trainerSession, learnerSession] })
      const html = render(
        await launchpad.get('/training-launchpad/trainer/your-sessions', { query: { session: 'trainer-1' } }),
      )
      const page = text(html)

      expect(navLinks(html)).toEqual(['Home', 'Scenarios', 'Your sessions'])
      expect(html).toContain('aria-current="page">Your sessions</a>')
      expect(page).toContain('Trainers Your sessions')
      expect(html.match(/<details class="launchpad-session"/g)).toHaveLength(2)
      expect(html).toMatch(/id="session-trainer-1" open/)
      expect(page).toContain('Service to open')
      expect(html).toContain('<option value="strengths-and-needs" selected>Strengths and Needs</option>')
      expect(html).toContain('<option value="sentence-plan">Sentence Plan</option>')
      expect(page).toContain('Start session')
      expect(html).toContain('href="/training-launchpad/trainer/delete-session?session=trainer-1"')
      expect(page).toContain('Reset all sessions')
      expectPrefixedSelectors(html)
    })

    it('starts a session in the chosen service', async () => {
      const result = await setup({ sessions: [trainerSession] }).post('/training-launchpad/trainer/your-sessions', {
        body: { action: 'start', trainingSessionId: 'trainer-1', service: 'sentence-plan' },
      })

      expect(result).toMatchObject({ type: 'redirect', url: 'http://handover/link?clientId=sentence-plan' })
    })

    it('confirms before resetting all sessions, then clears learner sessions too', async () => {
      const launchpad = setup({
        sessions: [trainerSession, learnerSession],
        learnerScenarioSessionIds: { 'san-v2-prison': ['learner-1'] },
      })

      const confirm = render(await launchpad.get('/training-launchpad/trainer/reset-sessions'))
      expect(text(confirm)).toContain('Are you sure you want to reset all sessions?')
      expect(text(confirm)).toContain('Yes, reset all sessions')
      expectPrefixedSelectors(confirm)

      const result = await launchpad.post('/training-launchpad/trainer/reset-sessions', { body: { action: 'confirm' } })
      expect(result).toMatchObject({ type: 'redirect', url: '/training-launchpad/trainer/your-sessions' })
      expect(launchpad.trainingLauncher().sessions).toEqual([])
      expect(launchpad.trainingLauncher().learnerScenarioSessionIds).toEqual({})
    })

    it('confirms before deleting one session', async () => {
      const launchpad = setup({ sessions: [trainerSession] })
      const confirm = render(
        await launchpad.get('/training-launchpad/trainer/delete-session', { query: { session: 'trainer-1' } }),
      )

      expect(text(confirm)).toContain("Are you sure you want to delete the 'POM module 8' session?")
      expect(text(confirm)).toContain('Yes, delete this session')
      expect(confirm).toContain('name="trainingSessionId" value="trainer-1"')
    })

    it('confirms before deleting a saved scenario', async () => {
      const launchpad = setup({ savedScenarios: [savedScenario] as never })
      const confirm = render(
        await launchpad.get('/training-launchpad/trainer/delete-scenario', { query: { scenario: 'saved-1' } }),
      )

      expect(text(confirm)).toContain("Are you sure you want to delete the 'My custom case' scenario?")
      expect(text(confirm)).toContain('Yes, delete this scenario')
      expect(confirm).toContain('name="scenarioId" value="saved-1"')
    })
  })
})
