import { TrainingScenarioFlag } from '../../training-session-launcher/constants'
import { PartialScenarioValues, ScenarioFieldKey } from '../../training-session-launcher/scenarios'
import { handoverGenderLabel } from '../../shared/constants/gender'

export interface DetailRow {
  label: string
  value: string
}

export interface NeedDetail {
  key: string
  label: string
  score: string | null
  scoreClass: 'high' | 'low' | 'unknown'
  facts: DetailRow[]
}

export interface ScenarioDetails {
  person: DetailRow[]
  flags: TrainingScenarioFlag[]
  needs: NeedDetail[]
}

export interface NeedArea {
  key: string
  label: string
  /** Highest score, for need areas that have a score */
  maxScore?: number
}

export const NEED_AREAS: NeedArea[] = [
  { key: 'acc', label: 'Accommodation', maxScore: 6 },
  { key: 'ete', label: 'Education, training and employability', maxScore: 4 },
  { key: 'finance', label: 'Finance' },
  { key: 'drug', label: 'Drug use', maxScore: 8 },
  { key: 'alcohol', label: 'Alcohol use', maxScore: 4 },
  { key: 'emo', label: 'Health and wellbeing' },
  { key: 'rel', label: 'Personal relationships and community', maxScore: 6 },
  { key: 'think', label: 'Thinking, behaviours and attitudes', maxScore: 10 },
  { key: 'lifestyle', label: 'Lifestyle and associates', maxScore: 6 },
]

export const FLAG_OPTIONS: { value: TrainingScenarioFlag; text: string; hint: string }[] = [
  {
    value: 'SAN_BETA',
    text: 'SAN Private Beta',
    hint: 'Enables Strengths and Needs private beta features and criminogenic needs',
  },
  {
    value: 'NEW_PERIOD_OF_SUPERVISION',
    text: 'New period of supervision',
    hint: 'Simulates a new period of supervision. The session will be created with the plan in a reset state.',
  },
  {
    value: 'MERGED',
    text: 'Merged',
    hint: 'Simulates an OASys merge. The plan will be created then merged to a new PK. Do not combine with New period of supervision.',
  },
  {
    value: 'TIERING_ASSESSMENT',
    text: 'Tiering Assessment Private Beta',
    hint: 'Enables Tiering Assessment Private Beta features',
  },
]

const LOCATION_LABELS: Record<string, string> = { COMMUNITY: 'Community', PRISON: 'Prison' }

const YES_NO_LABELS: Record<string, string> = { YES: 'Yes', NO: 'No' }

export const ACCESS_MODE_LABELS: Record<string, string> = { READ_WRITE: 'Read and write', READ_ONLY: 'Read only' }

export function formatDate(isoDate: string | undefined): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return isoDate ?? ''
  }

  const date = new Date(`${isoDate}T00:00:00Z`)

  return Number.isNaN(date.getTime())
    ? isoDate
    : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}

/**
 * Builds the Person and Criminogenic needs tables for a scenario or session.
 * Fields in `randomisedFields` show `randomText`, as their values are only picked when a session starts.
 */
export function buildScenarioDetails(
  values: PartialScenarioValues,
  flags: TrainingScenarioFlag[],
  randomisedFields: ScenarioFieldKey[] = [],
  randomText = 'Random for each session',
): ScenarioDetails {
  const randomised = new Set<string>(randomisedFields)
  const read = (key: ScenarioFieldKey, format: (value: string) => string = value => value): string => {
    if (randomised.has(key)) {
      return randomText
    }

    const value = values[key]

    return value === undefined || value === null || String(value).trim() === '' ? 'Not set' : format(String(value))
  }

  // Versions are never randomised: a blank version means the current one
  const version = (key: 'sentencePlanVersion' | 'sanAssessmentVersion'): string => {
    const value = values[key]

    return value === undefined || value === null || String(value).trim() === '' ? 'Current version' : String(value)
  }

  const name =
    randomised.has('givenName') || randomised.has('familyName')
      ? randomText
      : [values.givenName, values.familyName].filter(Boolean).join(' ') || 'Not set'

  const person: DetailRow[] = [
    { label: 'Name', value: name },
    { label: 'Date of birth', value: read('dateOfBirth', formatDate) },
    { label: 'Gender', value: read('gender', handoverGenderLabel) },
    { label: 'Location', value: read('location', value => LOCATION_LABELS[value] ?? value) },
    { label: 'CRN', value: read('crn') },
    { label: 'PNC', value: read('pnc') },
    { label: 'OASys', value: read('oasysAssessmentPk') },
    { label: 'Sentence plan version', value: version('sentencePlanVersion') },
    { label: 'SAN assessment version', value: version('sanAssessmentVersion') },
  ]

  const yesNo = (key: string) => read(key as ScenarioFieldKey, value => YES_NO_LABELS[value] ?? value)

  const needs: NeedDetail[] = NEED_AREAS.map(area => {
    const scoreKey = `${area.key}OtherWeightedScore` as ScenarioFieldKey
    const thresholdKey = `${area.key}Threshold` as ScenarioFieldKey
    const rawScore = area.maxScore !== undefined && !randomised.has(scoreKey) ? values[scoreKey] : undefined
    const score = rawScore === undefined || rawScore === null || String(rawScore) === '' ? null : String(rawScore)
    let scoreClass: NeedDetail['scoreClass'] = 'unknown'

    if (score !== null) {
      scoreClass = values[thresholdKey] === 'YES' ? 'high' : 'low'
    }

    const facts: DetailRow[] = [
      ...(area.maxScore !== undefined
        ? [
            { label: 'Score', value: randomised.has(scoreKey) ? randomText : (score ?? 'Not provided') },
            { label: 'Above threshold', value: yesNo(thresholdKey) },
          ]
        : []),
      { label: 'Linked to harm', value: yesNo(`${area.key}LinkedToHarm`) },
      { label: 'Linked to reoffending', value: yesNo(`${area.key}LinkedToReoffending`) },
      { label: 'Strengths identified', value: yesNo(`${area.key}Strengths`) },
    ]

    return { key: area.key, label: area.label, score, scoreClass, facts }
  })

  return { person, flags, needs }
}
