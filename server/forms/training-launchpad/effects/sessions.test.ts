import { Session, TrainingLauncherPreferences } from '../../training-session-launcher/types'
import { scenarioList } from './scenarios'
import { formatSessionCreatedAt, removeSessions, roleSessions, sessionScenario, sessionStatus } from './sessions'

jest.mock('@faker-js/faker', () => ({ fakerEN_GB: {}, faker: {} }))

const session = (id: string, createdAt: number, extra: Partial<Session> = {}) =>
  ({ id, name: 'Session', createdAt, flags: [], values: {}, ...extra }) as unknown as Session

describe('formatSessionCreatedAt', () => {
  const now = Date.UTC(2026, 0, 10, 15, 0)

  it.each([
    [now - 30 * 1000, 'Created just now'],
    [now - 60 * 1000, 'Created 1 min ago'],
    [now - 59 * 60 * 1000, 'Created 59 mins ago'],
    [now - 2 * 60 * 60 * 1000, 'Created 2 hours ago'],
    [Date.UTC(2026, 0, 9, 9, 5), 'Created yesterday at 09:05'],
    [Date.UTC(2025, 11, 18, 10, 30), 'Created on 18 Dec at 10:30'],
    [Number.NaN, 'Creation time unavailable'],
  ])('formats %p as %p', (createdAt, expected) => {
    expect(formatSessionCreatedAt(createdAt, now)).toBe(expected)
  })

  it('uses London time across the clocks change', () => {
    expect(formatSessionCreatedAt(Date.UTC(2026, 5, 1, 9, 0), Date.UTC(2026, 5, 3, 9, 0))).toBe(
      'Created on 1 Jun at 10:00',
    )
  })
})

describe('session ownership', () => {
  const preferences = {
    savedScenarios: [],
    sessions: [session('learner-old', 1), session('trainer', 2), session('learner-new', 3)],
    learnerScenarioSessionIds: { default: ['learner-old'], 'san-v2-prison': ['learner-new'] },
  } as unknown as TrainingLauncherPreferences

  it('splits sessions by role, newest first', () => {
    expect(roleSessions(preferences, 'learner').map(s => s.id)).toEqual(['learner-new', 'learner-old'])
    expect(roleSessions(preferences, 'trainer').map(s => s.id)).toEqual(['trainer'])
  })

  it('removes sessions and drops scenarios left with no learner sessions', () => {
    const result = removeSessions(preferences, ['learner-old', 'trainer'])

    expect(result.sessions.map(s => s.id)).toEqual(['learner-new'])
    expect(result.learnerScenarioSessionIds).toEqual({ 'san-v2-prison': ['learner-new'] })
  })

  it('treats sessions without a launchpad status as In progress', () => {
    expect(sessionStatus(session('legacy', 1))).toBe('In progress')
    expect(sessionStatus({ ...session('new', 1), launchpadStatus: 'Not started' } as never)).toBe('Not started')
  })
})

describe('sessionScenario', () => {
  const scenarios = scenarioList({ savedScenarios: [], sessions: [] } as unknown as TrainingLauncherPreferences)

  it('uses the scenario ID when the session has one', () => {
    expect(sessionScenario(session('a', 1, { scenarioId: 'pom-module-8' }), scenarios)?.id).toBe('pom-module-8')
  })

  it('matches older sessions by scenario name', () => {
    expect(sessionScenario(session('a', 1, { name: 'POM Module 8' }), scenarios)?.id).toBe('pom-module-8')
    expect(sessionScenario(session('a', 1, { name: 'Unknown' }), scenarios)).toBeUndefined()
  })
})
