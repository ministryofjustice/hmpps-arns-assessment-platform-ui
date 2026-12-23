import { applyRandomization, generateSeed } from '../../scenarios'
import { isStubbedCrn } from '../../scenarios/stubbedCrns'

/** Reservations outlive any training session, 30 days */
export const RESERVATION_TTL_SECONDS = 2_592_000

/** How many fresh values to try after the first one collides */
export const MAX_RETRIES = 10

/**
 * Anything that can atomically claim a key, PreferencesStore in practice
 */
export interface IdentifierReserver {
  reserve(key: string, ttlSeconds: number): Promise<boolean>
}

export const crnReservationKey = (crn: string): string => `training:reserved:crn:${crn.toUpperCase()}`

export const oasysAssessmentPkReservationKey = (pk: string): string => `training:reserved:pk:${pk}`

export interface UniqueIdentifierRequest {
  crn?: string
  oasysAssessmentPk?: string

  /** True only when the CRN was randomised. Typed and stubbed CRNs are never reserved */
  randomisedCrn: boolean

  /** True only when the PK was randomised. Typed PKs are never reserved */
  randomisedOasysAssessmentPk: boolean
}

export interface ReservedIdentifiers {
  crn?: string
  oasysAssessmentPk?: string
}

const regenerateCrn = (seed: number): string => applyRandomization({}, ['crn'], seed).crn

const regenerateOasysAssessmentPk = (seed: number): string =>
  applyRandomization({}, ['oasysAssessmentPk'], seed).oasysAssessmentPk

/**
 * Claim `initial`, or on collision a value regenerated from a fresh crypto seed, trying the
 * initial value plus up to MAX_RETRIES regenerated values before giving up.
 */
async function reserveWithRetries(
  reserver: IdentifierReserver,
  initial: string,
  keyFor: (value: string) => string,
  regenerate: (seed: number) => string,
  label: string,
): Promise<string> {
  let candidate = initial

  for (let retry = 0; retry <= MAX_RETRIES; retry += 1) {
    // eslint-disable-next-line no-await-in-loop -- Each attempt depends on the previous one colliding
    if (await reserver.reserve(keyFor(candidate), RESERVATION_TTL_SECONDS)) {
      return candidate
    }

    if (retry < MAX_RETRIES) {
      candidate = regenerate(generateSeed())
    }
  }

  throw new Error(`Cannot create session: could not reserve a unique ${label} after ${MAX_RETRIES} retries`)
}

/**
 * Reserve the randomised CRN and OASys Assessment PK of a new training session, so two
 * learners or trainers can never be handed the same randomised identifier.
 *
 * - Only randomised values are reserved. Stubbed Wiremock CRNs (X111111 to X888888) are
 *   shared by design and typed CRNs and PKs are the trainer's choice, so they pass through
 *   untouched and are never blocked.
 * - The CRN and PK are reserved independently, CRN first. If the PK collides, only the PK is
 *   regenerated; a CRN already claimed is kept, so no claim is thrown away.
 * - A colliding value is replaced with one regenerated from a fresh crypto seed, up to
 *   MAX_RETRIES times. When retries run out this throws, and any CRN already claimed stays
 *   reserved until its TTL expires, which only costs one unused CRN.
 * - A regenerated value differs from the one the user previewed on the browse page. That only
 *   happens on a collision, which is the case where the previewed value is unusable anyway.
 */
export async function reserveUniqueIdentifiers(
  reserver: IdentifierReserver,
  request: UniqueIdentifierRequest,
): Promise<ReservedIdentifiers> {
  let { crn, oasysAssessmentPk } = request

  if (request.randomisedCrn && crn && !isStubbedCrn(crn.toUpperCase())) {
    crn = await reserveWithRetries(reserver, crn, crnReservationKey, regenerateCrn, 'CRN')
  }

  if (request.randomisedOasysAssessmentPk && oasysAssessmentPk) {
    oasysAssessmentPk = await reserveUniqueOasysAssessmentPk(reserver, oasysAssessmentPk)
  }

  return { crn, oasysAssessmentPk }
}

/**
 * Reserve a randomised OASys Assessment PK, such as the secondary PK New Period of Supervision
 * creates. Without `initial`, a PK is generated from a fresh crypto seed. Retries and throws
 * as reserveUniqueIdentifiers does.
 */
export async function reserveUniqueOasysAssessmentPk(reserver: IdentifierReserver, initial?: string): Promise<string> {
  return reserveWithRetries(
    reserver,
    initial ?? regenerateOasysAssessmentPk(generateSeed()),
    oasysAssessmentPkReservationKey,
    regenerateOasysAssessmentPk,
    'OASys Assessment PK',
  )
}
