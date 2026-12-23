import { fakerEN_GB as faker } from '@faker-js/faker'
import { generateSeed, randomCrn } from './helpers'

// faker is ESM only, which Jest cannot load. This stand-in is a small seeded PRNG, with a queue
// for tests that need to script exact draws.
const mockScriptedDraws: number[] = []

jest.mock('@faker-js/faker', () => {
  let state = 1

  // Park-Miller minimal standard generator
  const next = () => {
    state = (state * 16807) % 2147483647
    return (state - 1) / 2147483646
  }

  return {
    fakerEN_GB: {
      seed: (value: number) => {
        state = (Math.abs(value) % 2147483646) + 1
      },
      number: {
        int: ({ min, max }: { min: number; max: number }) =>
          mockScriptedDraws.length > 0 ? mockScriptedDraws.shift() : min + Math.floor(next() * (max - min + 1)),
      },
    },
  }
})

describe('scenario helpers', () => {
  beforeEach(() => {
    mockScriptedDraws.length = 0
  })

  describe('generateSeed()', () => {
    it('should return unique positive 32-bit integers for concurrent calls', async () => {
      const seeds = await Promise.all(Array.from({ length: 200 }, async () => generateSeed()))

      seeds.forEach(seed => {
        expect(Number.isInteger(seed)).toBe(true)
        expect(seed).toBeGreaterThanOrEqual(1)
        expect(seed).toBeLessThan(2_147_483_647)
      })
      expect(new Set(seeds).size).toBe(seeds.length)
    })

    it('should not depend on the clock, so two users in the same millisecond get different seeds', () => {
      const nowSpy = jest.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000)

      const seeds = Array.from({ length: 50 }, () => generateSeed())

      expect(new Set(seeds).size).toBe(seeds.length)
      expect(nowSpy).not.toHaveBeenCalled()
      nowSpy.mockRestore()
    })
  })

  describe('randomCrn()', () => {
    it('should return a letter followed by six digits', () => {
      faker.seed(123)

      expect(randomCrn()).toMatch(/^[A-Z]\d{6}$/)
    })

    it('should re-roll past a stubbed Wiremock CRN', () => {
      // 23 is 'X', so the first draw is X444444, then X111111, then B234567
      mockScriptedDraws.push(23, 444444, 23, 111111, 1, 234567)

      expect(randomCrn()).toBe('B234567')
      expect(mockScriptedDraws).toHaveLength(0)
    })

    it('should give the same CRN for the same seed', () => {
      faker.seed(98765)
      const first = randomCrn()

      faker.seed(98765)
      const second = randomCrn()

      expect(second).toBe(first)
    })

    it('should throw if every draw lands on a stubbed CRN', () => {
      mockScriptedDraws.push(...Array.from({ length: 50 }, () => [23, 222222]).flat())

      expect(() => randomCrn()).toThrow('Could not generate a CRN outside the stubbed CRNs after 50 attempts')
    })
  })
})
