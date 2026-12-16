import PreferencesStore from './preferencesStore'
import { RedisClient } from './redisClient'
import config from '../config'
import logger from '../../logger'

jest.mock('../config', () => ({
  __esModule: true,
  default: { redis: { enabled: true } },
}))

jest.mock('../../logger', () => ({
  __esModule: true,
  default: { warn: jest.fn(), error: jest.fn(), info: jest.fn() },
}))

jest.mock('./redisClient', () => ({ createRedisClient: jest.fn() }))

describe('PreferencesStore', () => {
  describe('reserve()', () => {
    let client: { connect: jest.Mock; set: jest.Mock }
    let store: PreferencesStore

    beforeEach(() => {
      jest.clearAllMocks()
      config.redis.enabled = true
      client = { connect: jest.fn().mockResolvedValue(undefined), set: jest.fn() }
      store = new PreferencesStore(client as unknown as RedisClient)
    })

    it('should claim a free key with SET NX EX and return true', async () => {
      client.set.mockResolvedValue('OK')

      const reserved = await store.reserve('training:reserved:crn:A123456', 2_592_000)

      expect(reserved).toBe(true)
      expect(client.connect).toHaveBeenCalledTimes(1)
      expect(client.set).toHaveBeenCalledWith('training:reserved:crn:A123456', '1', { NX: true, EX: 2_592_000 })
    })

    it('should return false when the key is already held', async () => {
      client.set.mockResolvedValue(null)

      const reserved = await store.reserve('training:reserved:pk:1234567', 60)

      expect(reserved).toBe(false)
    })

    it('should only connect once across calls', async () => {
      client.set.mockResolvedValue('OK')

      await store.reserve('a', 60)
      await store.reserve('b', 60)

      expect(client.connect).toHaveBeenCalledTimes(1)
    })

    it('should log and return true when Redis errors, so session creation is not blocked', async () => {
      client.set.mockRejectedValue(new Error('connection lost'))

      const reserved = await store.reserve('training:reserved:pk:1234567', 60)

      expect(reserved).toBe(true)
      expect(logger.error).toHaveBeenCalledWith(
        expect.objectContaining({ key: 'training:reserved:pk:1234567' }),
        'Failed to reserve key, continuing without a reservation',
      )
    })

    describe('when Redis is disabled', () => {
      beforeEach(() => {
        config.redis.enabled = false
      })

      it('should hold reservations in memory, returning true then false for a duplicate key', async () => {
        await expect(store.reserve('training:reserved:crn:A123456', 60)).resolves.toBe(true)
        await expect(store.reserve('training:reserved:crn:A123456', 60)).resolves.toBe(false)
        await expect(store.reserve('training:reserved:crn:B123456', 60)).resolves.toBe(true)

        expect(client.set).not.toHaveBeenCalled()
        expect(client.connect).not.toHaveBeenCalled()
      })

      it('should free a key once its TTL has passed', async () => {
        const nowSpy = jest.spyOn(Date, 'now').mockReturnValue(1_000_000)
        await store.reserve('key', 60)

        nowSpy.mockReturnValue(1_000_000 + 60_000)

        await expect(store.reserve('key', 60)).resolves.toBe(true)
        nowSpy.mockRestore()
      })

      it('should warn once that reservations are in memory only', async () => {
        await store.reserve('a', 60)
        await store.reserve('b', 60)

        expect(logger.warn).toHaveBeenCalledTimes(1)
        expect(logger.warn).toHaveBeenCalledWith(
          'Redis not enabled, reservations are held in memory for this process only',
        )
      })
    })
  })
})
