import { CommonOption } from '../versions/v2.0/constants/commonOption'
import { v1toV2Mappings } from './migrationMappings'
import { Option as EmploymentOption } from '../versions/v2.0/journeys/employment-and-education/constants/option'
import { SanMigration } from './sanMigration'
import { Properties } from '../../../interfaces/aap-api/dataModel'
import { goLiveDate } from '../versions/v2.0/constants/formConfig'
import { propertiesValueToDate } from '../../../utils/utils'
import { create } from 'node:domain'

export function shouldMigrate(
  migrationConfig: SanMigration,
  createdDate: string,
  properties: Properties,
  maxUpliftVersion: string,
  formVersion: string,
): boolean {
  if (!migrationConfig || !maxUpliftVersion) {
    return false
  }

  return compareDates(createdDate, properties) && compareVersions(maxUpliftVersion, formVersion)
}

function compareDates(createdDate: string, properties: Properties): boolean {
  const goLiveDateParsed = Date.parse(goLiveDate)

  if (Date.parse(createdDate) > goLiveDateParsed) {
    return true
  }

  return ['OASYS_CREATED', 'OASYS_LINKED', 'PATHWAY_CHANGED'].some(
    key => propertiesValueToDate(properties?.[key]) > goLiveDateParsed,
  )
}

function compareVersions(maxUpliftVersion: string, formVersion: string): boolean {
  // Separate versions into its parts:
  // e.g. v1.2.4 -> [1,2,4] and v1.2.5 -> [1,2,5]
  // Compare arrays with each other and see which one is newer
  const maxUpliftVersionParts = maxUpliftVersion.replace(/^v/i, '').split('.').map(Number)
  const formVersionParts = formVersion.replace(/^v/i, '').split('.').map(Number)
  const maxLength = Math.max(maxUpliftVersionParts.length, formVersionParts.length)

  for (let i = 0; i < maxLength; i++) {
    const maxUpliftVersionPart = maxUpliftVersionParts[i] ?? 0
    const formVersionPart = formVersionParts[i] ?? 0
    if (maxUpliftVersionPart > formVersionPart) return true
    if (maxUpliftVersionPart < formVersionPart) return false // If maxUpliftVersion is older than formVersion, do not migrate
  }

  return false // Versions are equal so don't migrate
}

export function migrateAnswers(answers: Record<string, unknown>): Record<string, unknown> {
  const mappedAnswers: Record<string, unknown> = {}

  for (const [key, value] of Object.entries(answers)) {
    handleMappings(key, value, mappedAnswers)
  }
  return mappedAnswers
}

type CustomHandler = (value: unknown, mappedAnswers: Record<string, unknown>) => void

// Use this for fields than needs special handling ( Not 1-1 mapping )
const customHandlers: Record<string, CustomHandler> = {
  current_accommodation: (value, mappedAnswers) => {
    if (value === 'SETTLED') {
      mappedAnswers.community_current_accommodation = CommonOption.yes
      mappedAnswers.community_current_accommodation_settled = CommonOption.yes
      return
    }

    if (value === 'TEMPORARY') {
      mappedAnswers.community_current_accommodation = CommonOption.yes
      mappedAnswers.community_current_accommodation_settled = CommonOption.no
      return
    }

    mappedAnswers.community_current_accommodation = value
  },
  employment_status: (value, mappedAnswers) => {
    if (value === 'EMPLOYED' || value === 'SELF_EMPLOYED') {
      mappedAnswers.community_employment_status = EmploymentOption.employed_or_self_employed
      return
    }

    if (value === 'RETIRED') {
      mappedAnswers.community_employment_status = EmploymentOption.retired
      return
    }

    if (value === 'CURRENTLY_UNAVAILABLE_FOR_WORK') {
      mappedAnswers.community_employment_status = EmploymentOption.currently_unavailable_for_work
      return
    }

    if (value === 'UNEMPLOYED_NOT_LOOKING_FOR_WORK' || value === 'UNEMPLOYED_LOOKING_FOR_WORK') {
      mappedAnswers.community_employment_status = EmploymentOption.unemployed
      return
    }

    mappedAnswers.community_current_accommodation = value
  },
}

function handleMappings(key: string, value: unknown, mappedAnswers: Record<string, unknown>) {
  if (Object.hasOwn(customHandlers, key)) {
    customHandlers[key](value, mappedAnswers)
    return
  }

  if (Object.hasOwn(v1toV2Mappings, key)) {
    const mappedKey = v1toV2Mappings[key]
    if (mappedKey) {
      mappedAnswers[mappedKey] = value
    }
    return
  }

  mappedAnswers[key] = value
}
