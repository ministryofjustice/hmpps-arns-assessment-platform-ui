import { applyRandomization, generateSeed } from '../../scenarios'
import { applyCreateSessionModifiers, runBeforeCreateSessionHooks } from '../../flags/handlers'
import { OasysCreateRequest } from '../../../../interfaces/coordinator-api/oasysCreate'
import { Session, TrainingSessionLauncherContext } from '../../types'
import { TrainingSessionLauncherEffectsDeps } from '../types'
import {
  IdentifierReserver,
  MAX_RETRIES,
  RESERVATION_TTL_SECONDS,
  reserveUniqueIdentifiers,
  reserveUniqueOasysAssessmentPk,
} from './reserveUniqueIdentifiers'

jest.mock('../../../../config', () => ({
  handoverTargets: { 'sentence-plan': {}, 'strengths-and-needs': {} },
}))

jest.mock('../../../../../logger', () => ({
  __esModule: true,
  default: { warn: jest.fn(), error: jest.fn(), info: jest.fn() },
}))

// The scenarios modules pull in faker (ESM only), which Jest cannot load. Regenerated values
// are derived from the seed so tests can see which seed produced them.
jest.mock('../../scenarios', () => ({
  generateSeed: jest.fn(),
  applyRandomization: jest.fn((_fixed: unknown, fields: string[], seed: number) =>
    Object.fromEntries(fields.map(field => [field, field === 'crn' ? `R${seed}` : `${seed}`])),
  ),
  getFieldsByGroup: () => [] as string[],
}))

jest.mock('../../scenarios/helpers', () => ({
  randomOasysAssessmentPk: () => 'UNRESERVED',
}))

describe('reserveUniqueIdentifiers', () => {
  let reserver: IdentifierReserver & { reserve: jest.Mock }
  let held: Set<string>

  const givenHeld = (...keys: string[]) => keys.forEach(key => held.add(key))

  beforeEach(() => {
    jest.clearAllMocks()
    held = new Set()
    reserver = {
      reserve: jest.fn(async (key: string) => {
        if (held.has(key)) {
          return false
        }

        held.add(key)

        return true
      }),
    }

    let nextSeed = 100
    jest.mocked(generateSeed).mockImplementation(() => {
      nextSeed += 1
      return nextSeed
    })
  })

  it('should reserve a randomised CRN and PK on the first attempt', async () => {
    const reserved = await reserveUniqueIdentifiers(reserver, {
      crn: 'A123456',
      oasysAssessmentPk: '1234567',
      randomisedCrn: true,
      randomisedOasysAssessmentPk: true,
    })

    expect(reserved).toEqual({ crn: 'A123456', oasysAssessmentPk: '1234567' })
    expect(reserver.reserve.mock.calls).toEqual([
      ['training:reserved:crn:A123456', RESERVATION_TTL_SECONDS],
      ['training:reserved:pk:1234567', RESERVATION_TTL_SECONDS],
    ])
    expect(generateSeed).not.toHaveBeenCalled()
  })

  it('should regenerate a colliding CRN from a fresh seed', async () => {
    givenHeld('training:reserved:crn:A123456')

    const reserved = await reserveUniqueIdentifiers(reserver, {
      crn: 'A123456',
      oasysAssessmentPk: '1234567',
      randomisedCrn: true,
      randomisedOasysAssessmentPk: true,
    })

    expect(reserved).toEqual({ crn: 'R101', oasysAssessmentPk: '1234567' })
    expect(applyRandomization).toHaveBeenCalledWith({}, ['crn'], 101)
  })

  it('should keep a reserved CRN and regenerate only the PK when the PK collides', async () => {
    givenHeld('training:reserved:pk:1234567', 'training:reserved:pk:101')

    const reserved = await reserveUniqueIdentifiers(reserver, {
      crn: 'A123456',
      oasysAssessmentPk: '1234567',
      randomisedCrn: true,
      randomisedOasysAssessmentPk: true,
    })

    expect(reserved).toEqual({ crn: 'A123456', oasysAssessmentPk: '102' })
    expect(reserver.reserve).toHaveBeenCalledWith('training:reserved:crn:A123456', RESERVATION_TTL_SECONDS)
    expect(reserver.reserve.mock.calls.filter(([key]) => key.startsWith('training:reserved:crn:'))).toHaveLength(1)
  })

  it.each(['X111111', 'x444444', 'X888888'])('should never reserve or replace the stubbed CRN %s', async crn => {
    givenHeld(`training:reserved:crn:${crn.toUpperCase()}`)

    const reserved = await reserveUniqueIdentifiers(reserver, {
      crn,
      oasysAssessmentPk: '1234567',
      randomisedCrn: true,
      randomisedOasysAssessmentPk: false,
    })

    expect(reserved).toEqual({ crn, oasysAssessmentPk: '1234567' })
    expect(reserver.reserve).not.toHaveBeenCalled()
  })

  it('should leave typed CRNs and PKs alone, even when another session holds them', async () => {
    givenHeld('training:reserved:crn:A123456', 'training:reserved:pk:1234567')

    const reserved = await reserveUniqueIdentifiers(reserver, {
      crn: 'A123456',
      oasysAssessmentPk: '1234567',
      randomisedCrn: false,
      randomisedOasysAssessmentPk: false,
    })

    expect(reserved).toEqual({ crn: 'A123456', oasysAssessmentPk: '1234567' })
    expect(reserver.reserve).not.toHaveBeenCalled()
  })

  it(`should throw once the first value and ${MAX_RETRIES} retries all collide`, async () => {
    reserver.reserve.mockResolvedValue(false)

    await expect(
      reserveUniqueIdentifiers(reserver, {
        crn: 'A123456',
        oasysAssessmentPk: '1234567',
        randomisedCrn: true,
        randomisedOasysAssessmentPk: true,
      }),
    ).rejects.toThrow('Cannot create session: could not reserve a unique CRN after 10 retries')

    expect(reserver.reserve).toHaveBeenCalledTimes(MAX_RETRIES + 1)
    expect(generateSeed).toHaveBeenCalledTimes(MAX_RETRIES)
  })

  describe('reserveUniqueOasysAssessmentPk()', () => {
    it('should generate and reserve a PK from a fresh seed when none is given', async () => {
      await expect(reserveUniqueOasysAssessmentPk(reserver)).resolves.toBe('101')

      expect(applyRandomization).toHaveBeenCalledWith({}, ['oasysAssessmentPk'], 101)
      expect(reserver.reserve).toHaveBeenCalledWith('training:reserved:pk:101', RESERVATION_TTL_SECONDS)
    })

    it('should throw once every retry collides', async () => {
      reserver.reserve.mockResolvedValue(false)

      await expect(reserveUniqueOasysAssessmentPk(reserver, '1234567')).rejects.toThrow(
        'Cannot create session: could not reserve a unique OASys Assessment PK after 10 retries',
      )
    })
  })

  describe('New Period of Supervision secondary PK', () => {
    const context = {} as TrainingSessionLauncherContext
    const flags = ['NEW_PERIOD_OF_SUPERVISION'] as Session['flags']

    const sessionWithPk = (oasysAssessmentPk: string) => ({ flags, values: { oasysAssessmentPk } }) as Session
    const requestWithPk = (oasysAssessmentPk: string) => ({ oasysAssessmentPk }) as OasysCreateRequest

    const createSession = async (oasysAssessmentPk: string) => {
      const deps = { preferencesStore: reserver } as unknown as TrainingSessionLauncherEffectsDeps

      await runBeforeCreateSessionHooks(flags, deps, context, sessionWithPk(oasysAssessmentPk))
    }

    it('should send a reserved secondary PK, skipping one another session holds', async () => {
      givenHeld('training:reserved:pk:101')

      await createSession('1234567')
      const request = applyCreateSessionModifiers(flags, requestWithPk('1234567'))

      expect(request).toEqual(
        expect.objectContaining({
          newPeriodOfSupervision: 'Y',
          previousOasysSpPk: '1234567',
          oasysAssessmentPk: '102',
        }),
      )
    })

    it('should give concurrent sessions sharing a typed PK different reserved secondary PKs', async () => {
      await Promise.all([createSession('7654321'), createSession('7654321')])

      const first = applyCreateSessionModifiers(flags, requestWithPk('7654321'))
      const second = applyCreateSessionModifiers(flags, requestWithPk('7654321'))

      expect(new Set([first.oasysAssessmentPk, second.oasysAssessmentPk])).toEqual(new Set(['101', '102']))
    })

    it('should still build a request when no secondary PK was reserved', () => {
      const request = applyCreateSessionModifiers(flags, requestWithPk('1111111'))

      expect(request.oasysAssessmentPk).toBe('UNRESERVED')
    })
  })
})
