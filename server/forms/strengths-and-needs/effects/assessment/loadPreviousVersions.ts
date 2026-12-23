import { InternalServerError, NotFound } from 'http-errors'
import { DateTime } from 'luxon'
import { VersionDetails, VersionsTable } from '../../../../interfaces/coordinator-api/previousVersions'
import { sanSession, StrengthsAndNeedsContext, StrengthsAndNeedsEffectsDeps, StrengthsAndNeedsSession } from '../types'

export interface PreviousVersionDisplay {
  assessmentUpdatedDate?: number
  assessmentVersionStatus?: string
  assessmentVersionId: string
  date: number
  description: string
  planUpdatedDate?: number
  planVersionId?: string
  planVersionStatus?: string
}

export const buildPreviousVersions = (versions: VersionsTable): PreviousVersionDisplay[] =>
  Object.entries(versions)
    .filter(([, entry]) => Boolean(entry.assessmentVersion))
    .sort(([timestampA], [timestampB]) => timestampB.localeCompare(timestampA))
    .map(([date, { description, assessmentVersion, planVersion }]): PreviousVersionDisplay => {
      // Coordinator timestamps are UTC; don't let an offset-less value be read in the server's time zone.
      const stringToMillis = (d: string) => DateTime.fromISO(d, { zone: 'utc' }).toMillis()
      const optionalToMillis = (d?: string) => (d ? stringToMillis(d) : undefined)
      return {
        assessmentUpdatedDate: optionalToMillis(assessmentVersion?.updatedAt),
        assessmentVersionStatus: assessmentVersion?.status,
        // Safe: the preceding filter() guarantees assessmentVersion is defined for every entry here.
        assessmentVersionId: assessmentVersion!.uuid,
        date: stringToMillis(date),
        description,
        planUpdatedDate: optionalToMillis(planVersion?.updatedAt),
        planVersionId: optionalToMillis(planVersion?.updatedAt)?.toString(),
        planVersionStatus: planVersion?.status,
      }
    })

/**
 * Finds the SAN version a handover asked for. OASys identifies it by its `createdAt` as UTC epoch millis
 * (Kotlin: `createdAt.toInstant(ZoneOffset.UTC).toEpochMilli()`), so parse `createdAt` as UTC too: an
 * offset-less value would otherwise be read in the server's time zone. Luxon, like `toEpochMilli()`,
 * truncates sub-millisecond digits, so the values compare exactly.
 */
export const findVersionCreatedAt = (versions: VersionDetails[], createdAtMillis: number): VersionDetails | undefined =>
  versions.find(
    version =>
      version.entityType === 'AAP_SAN' &&
      DateTime.fromISO(version.createdAt, { zone: 'utc' }).toMillis() === createdAtMillis,
  )

/**
 * Fetches the versions of the session's assessment and caches them in the session.
 * The only place SAN calls the coordinator for versions.
 */
export const fetchAssessmentVersions = async (
  deps: StrengthsAndNeedsEffectsDeps,
  session: StrengthsAndNeedsSession,
): Promise<VersionDetails[]> => {
  const san = sanSession(session)

  if (!san.assessmentUuid) {
    throw new InternalServerError('Assessment UUID is required to load previous versions')
  }

  const previousVersions = await deps.coordinatorApi.getVersionsByEntityId(san.assessmentUuid)

  if (!previousVersions) {
    throw new NotFound('Previous versions not found')
  }

  san.countersignedVersions = buildPreviousVersions(previousVersions.countersignedVersions)
  san.previousVersions = buildPreviousVersions(previousVersions.allVersions)
  san.unaggregatedVersions = previousVersions.unaggregatedVersions

  return san.unaggregatedVersions
}

/**
 * Finds a version of the session's assessment, using the versions cached in the session.
 * The cache may predate the version (e.g. it was created since), so refetch once before giving up.
 */
export const findAssessmentVersion = async (
  deps: StrengthsAndNeedsEffectsDeps,
  session: StrengthsAndNeedsSession,
  find: (versions: VersionDetails[]) => VersionDetails | undefined,
): Promise<VersionDetails | undefined> => {
  const { unaggregatedVersions } = sanSession(session)
  const cachedVersion = unaggregatedVersions && find(unaggregatedVersions)

  return cachedVersion ?? find(await fetchAssessmentVersions(deps, session))
}

export const loadPreviousVersions =
  (deps: StrengthsAndNeedsEffectsDeps) => async (context: StrengthsAndNeedsContext) => {
    await fetchAssessmentVersions(deps, context.getSession()!)
  }
