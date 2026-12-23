import { RedisClient, createRedisClient } from './redisClient'
import logger from '../../logger'
import config from '../config'

const KEY_PREFIX = 'preferences:'
const DEFAULT_TTL_SECONDS = 60 * 60 * 24 * 365 // 1 year

/**
 * Generic preferences data structure.
 * Can be extended to store any user preferences keyed by preferencesId.
 */
export interface PreferencesData {
  [key: string]: unknown
}

/**
 * Store for persisting user preferences to Redis.
 * Uses a long-lived TTL (1 year) to maintain preferences across sessions.
 */
export default class PreferencesStore {
  private client: RedisClient

  private connected = false

  /** Reservations held in memory when Redis is disabled, keyed by key with the expiry time in ms */
  private localReservations = new Map<string, number>()

  private warnedLocalReservations = false

  constructor(client?: RedisClient) {
    this.client = client ?? createRedisClient()
  }

  private async ensureConnected(): Promise<void> {
    if (!this.connected) {
      await this.client.connect()
      this.connected = true
    }
  }

  private getKey(preferencesId: string): string {
    return `${KEY_PREFIX}${preferencesId}`
  }

  async get<T extends PreferencesData>(preferencesId: string): Promise<T | null> {
    if (!config.redis.enabled) {
      logger.warn('Redis not enabled, returning null for preferences')

      return null
    }

    try {
      await this.ensureConnected()

      const data = await this.client.get(this.getKey(preferencesId))

      if (!data) {
        return null
      }

      return JSON.parse(data.toString()) as T
    } catch (error) {
      logger.error({ err: error, preferencesId }, 'Failed to get preferences data')

      return null
    }
  }

  async set<T extends PreferencesData>(preferencesId: string, data: T): Promise<void> {
    if (!config.redis.enabled) {
      logger.warn('Redis not enabled, preferences data not persisted')

      return
    }

    try {
      await this.ensureConnected()

      await this.client.set(this.getKey(preferencesId), JSON.stringify(data), {
        EX: DEFAULT_TTL_SECONDS,
      })
    } catch (error) {
      logger.error({ err: error, preferencesId }, 'Failed to set preferences data')
    }
  }

  async delete(preferencesId: string): Promise<void> {
    if (!config.redis.enabled) {
      return
    }

    try {
      await this.ensureConnected()

      await this.client.del(this.getKey(preferencesId))
    } catch (error) {
      logger.error({ err: error, preferencesId }, 'Failed to delete preferences data')
    }
  }

  async update<T extends PreferencesData>(preferencesId: string, updater: (current: T | null) => T): Promise<void> {
    const current = await this.get<T>(preferencesId)
    const updated = updater(current)

    await this.set(preferencesId, updated)
  }

  /**
   * Atomically claim a key for ttlSeconds. Returns true if this call claimed it,
   * false if someone else already holds it.
   *
   * Uses Redis SET NX EX so concurrent callers across pods cannot both win. When Redis
   * is disabled (local runs and tests) reservations are held in memory for this process.
   * If Redis errors, the error is logged and the call returns true, so an outage does not
   * stop trainers creating sessions; collision protection is lost for that call only.
   */
  async reserve(key: string, ttlSeconds: number): Promise<boolean> {
    if (!config.redis.enabled) {
      return this.reserveLocally(key, ttlSeconds)
    }

    try {
      await this.ensureConnected()

      const result = await this.client.set(key, '1', { NX: true, EX: ttlSeconds })

      return result === 'OK'
    } catch (error) {
      logger.error({ err: error, key }, 'Failed to reserve key, continuing without a reservation')

      return true
    }
  }

  private reserveLocally(key: string, ttlSeconds: number): boolean {
    if (!this.warnedLocalReservations) {
      logger.warn('Redis not enabled, reservations are held in memory for this process only')
      this.warnedLocalReservations = true
    }

    const now = Date.now()
    const expiresAt = this.localReservations.get(key)

    if (expiresAt !== undefined && expiresAt > now) {
      return false
    }

    this.localReservations.set(key, now + ttlSeconds * 1000)

    return true
  }
}
