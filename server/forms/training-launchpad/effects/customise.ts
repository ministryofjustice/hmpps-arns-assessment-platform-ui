import { TrainingScenarioFlag } from '../../training-session-launcher/constants'
import {
  applyRandomization,
  generateSeed,
  PartialScenarioValues,
  ScenarioFieldKey,
  scenarioFieldKeys,
} from '../../training-session-launcher/scenarios'
import { stubbedCrns } from '../../training-session-launcher/scenarios/stubbedCrns'
import { handoverGenderOptions } from '../../shared/constants/gender'
import { FLAG_OPTIONS, NEED_AREAS } from './scenarioDetails'

/** Form values keyed by input name. Radios and selects use an empty string for Random */
export type CustomiseFormValues = Record<string, string | string[]>

export interface FormError {
  text: string
  href: string
}

export interface ParsedCustomiseForm {
  errors: FormError[]
  fieldErrors: Record<string, string>
  name: string
  description: string
  basedOn: string
  flags: TrainingScenarioFlag[]
  mergeOldPk: string
  /** Values the trainer set. Every other field gets a random value for each session */
  fixedValues: PartialScenarioValues
  /** A shared stubbed CRN that replaces the CRN, if one was picked */
  stubbedCrn: string
}

const TEXT_FIELDS: ScenarioFieldKey[] = [
  'givenName',
  'familyName',
  'crn',
  'pnc',
  'oasysAssessmentPk',
  'sentencePlanVersion',
  'sanAssessmentVersion',
  'practitionerIdentifier',
  'practitionerDisplayName',
]

const CHOICE_FIELDS: ScenarioFieldKey[] = [
  'gender',
  'location',
  'sexuallyMotivatedOffenceHistory',
  'accessMode',
  'planAccessMode',
  ...NEED_AREAS.flatMap(area => [
    `${area.key}LinkedToHarm` as ScenarioFieldKey,
    `${area.key}LinkedToReoffending` as ScenarioFieldKey,
    `${area.key}Strengths` as ScenarioFieldKey,
    ...(area.maxScore !== undefined ? [`${area.key}Threshold` as ScenarioFieldKey] : []),
  ]),
]

const SCORE_FIELDS = NEED_AREAS.filter(area => area.maxScore !== undefined).map(area => ({
  key: `${area.key}OtherWeightedScore` as ScenarioFieldKey,
  area,
}))

const CHOICE_VALUES: Partial<Record<ScenarioFieldKey, string[]>> = {
  gender: handoverGenderOptions.map(option => option.value),
  location: ['COMMUNITY', 'PRISON'],
  accessMode: ['READ_WRITE', 'READ_ONLY'],
  planAccessMode: ['READ_WRITE', 'READ_ONLY'],
}

const FLAG_VALUES = FLAG_OPTIONS.map(option => option.value)

const asString = (value: unknown): string => {
  if (Array.isArray(value)) {
    return asString(value.at(-1))
  }

  return typeof value === 'string' ? value.trim() : ''
}

const asArray = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string')
  }

  return typeof value === 'string' && value !== '' ? [value] : []
}

/** Turns stored scenario values into form values. Fields without a value show as blank or Random */
export function toFormValues(
  values: PartialScenarioValues,
  meta: { name: string; description: string; basedOn: string; flags: TrainingScenarioFlag[] },
): CustomiseFormValues {
  const form: CustomiseFormValues = {
    scenarioName: meta.name,
    scenarioDescription: meta.description,
    basedOn: meta.basedOn,
    flags: [...meta.flags],
    mergeOldPk: '',
    stubbedCrn: stubbedCrns.some(stubbed => stubbed.crn === values.crn) ? (values.crn ?? '') : '',
    useMockedCriminogenicNeeds: values.useMockedCriminogenicNeeds === 'NO' ? '' : 'YES',
  }

  for (const key of [...TEXT_FIELDS, ...CHOICE_FIELDS, ...SCORE_FIELDS.map(field => field.key)]) {
    const value = values[key]

    form[key] = value === undefined || value === null ? '' : String(value)
  }

  if (form.stubbedCrn) {
    form.crn = ''
  }

  const [year = '', month = '', day = ''] = (values.dateOfBirth ?? '').split('-')

  form['dateOfBirth-day'] = day ? String(Number(day)) : ''
  form['dateOfBirth-month'] = month ? String(Number(month)) : ''
  form['dateOfBirth-year'] = year

  return form
}

/** Reads the posted customise form, keeping only the inputs the form has */
export function readFormValues(getPostData: (name: string) => unknown): CustomiseFormValues {
  const form: CustomiseFormValues = {
    scenarioName: asString(getPostData('scenarioName')),
    scenarioDescription: asString(getPostData('scenarioDescription')),
    basedOn: asString(getPostData('basedOn')),
    flags: asArray(getPostData('flags')).filter(flag => FLAG_VALUES.includes(flag as TrainingScenarioFlag)),
    mergeOldPk: asString(getPostData('mergeOldPk')),
    stubbedCrn: asString(getPostData('stubbedCrn')),
    useMockedCriminogenicNeeds: asArray(getPostData('useMockedCriminogenicNeeds')).includes('YES') ? 'YES' : '',
    'dateOfBirth-day': asString(getPostData('dateOfBirth-day')),
    'dateOfBirth-month': asString(getPostData('dateOfBirth-month')),
    'dateOfBirth-year': asString(getPostData('dateOfBirth-year')),
  }

  for (const key of [...TEXT_FIELDS, ...CHOICE_FIELDS, ...SCORE_FIELDS.map(field => field.key)]) {
    form[key] = asString(getPostData(key))
  }

  return form
}

/** Fills every field with a new random value, keeping the name, description, flags and base scenario */
export function randomiseFormValues(form: CustomiseFormValues): CustomiseFormValues {
  const values = applyRandomization({}, scenarioFieldKeys, generateSeed())

  return {
    ...toFormValues(values, {
      name: asString(form.scenarioName),
      description: asString(form.scenarioDescription),
      basedOn: asString(form.basedOn),
      flags: asArray(form.flags) as TrainingScenarioFlag[],
    }),
    mergeOldPk: asString(form.mergeOldPk),
  }
}

function parseDateOfBirth(form: CustomiseFormValues): { value?: string; error?: string } {
  const day = asString(form['dateOfBirth-day'])
  const month = asString(form['dateOfBirth-month'])
  const year = asString(form['dateOfBirth-year'])

  if (!day && !month && !year) {
    return {}
  }

  if (!/^\d{1,2}$/.test(day) || !/^\d{1,2}$/.test(month) || !/^\d{4}$/.test(year)) {
    return { error: 'Date of birth must be a real date' }
  }

  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)))

  if (date.getUTCFullYear() !== Number(year) || date.getUTCMonth() !== Number(month) - 1) {
    return { error: 'Date of birth must be a real date' }
  }

  if (date.getTime() >= Date.now()) {
    return { error: 'Date of birth must be in the past' }
  }

  return { value: `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}` }
}

/** Validates the customise form and turns it into scenario values */
export function parseCustomiseForm(form: CustomiseFormValues): ParsedCustomiseForm {
  const errors: FormError[] = []
  const fieldErrors: Record<string, string> = {}
  const addError = (field: string, text: string, href = `#${field}`) => {
    if (!fieldErrors[field]) {
      fieldErrors[field] = text
      errors.push({ text, href })
    }
  }

  const name = asString(form.scenarioName)
  const flags = asArray(form.flags) as TrainingScenarioFlag[]
  const mergeOldPk = asString(form.mergeOldPk)
  const stubbedCrn = stubbedCrns.some(stubbed => stubbed.crn === form.stubbedCrn) ? asString(form.stubbedCrn) : ''
  const fixedValues: Record<string, string> = {}

  if (!name) {
    addError('scenarioName', 'Enter a scenario name')
  } else if (name.length > 80) {
    addError('scenarioName', 'Scenario name must be 80 characters or less')
  }

  for (const key of TEXT_FIELDS) {
    const value = asString(form[key])

    if (value) {
      fixedValues[key] = value
    }
  }

  if (fixedValues.crn && !/^[A-Z]\d{6}$/.test(fixedValues.crn)) {
    addError('crn', 'CRN must be 1 capital letter followed by 6 numbers, like X123456')
  }

  if (fixedValues.oasysAssessmentPk && !/^\d{7}$/.test(fixedValues.oasysAssessmentPk)) {
    addError('oasysAssessmentPk', 'OASys assessment PK must be 7 numbers, like 1234567')
  }

  const dateOfBirth = parseDateOfBirth(form)

  if (dateOfBirth.error) {
    addError('dateOfBirth', dateOfBirth.error, '#dateOfBirth-day')
  } else if (dateOfBirth.value) {
    fixedValues.dateOfBirth = dateOfBirth.value
  }

  for (const key of CHOICE_FIELDS) {
    const value = asString(form[key])
    const allowed = CHOICE_VALUES[key] ?? ['YES', 'NO']

    if (allowed.includes(value)) {
      fixedValues[key] = value
    }
  }

  for (const { key, area } of SCORE_FIELDS) {
    const value = asString(form[key])

    if (value && (!/^\d+$/.test(value) || Number(value) > (area.maxScore ?? 0))) {
      addError(key, `${area.label} score must be a whole number from 0 to ${area.maxScore}`)
    } else if (value) {
      fixedValues[key] = String(Number(value))
    }
  }

  fixedValues.useMockedCriminogenicNeeds = form.useMockedCriminogenicNeeds === 'YES' ? 'YES' : 'NO'

  if (flags.includes('MERGED') && flags.includes('NEW_PERIOD_OF_SUPERVISION')) {
    addError('flags', 'Select Merged or New period of supervision, not both')
  }

  if (flags.includes('MERGED') && !/^\d{7}$/.test(mergeOldPk)) {
    addError('mergeOldPk', 'Enter the previous OASys assessment PK as 7 numbers, like 1234567')
  }

  if (stubbedCrn) {
    fixedValues.crn = stubbedCrn
  }

  return {
    errors,
    fieldErrors,
    name,
    description: asString(form.scenarioDescription),
    basedOn: asString(form.basedOn),
    flags,
    mergeOldPk,
    fixedValues: fixedValues as PartialScenarioValues,
    stubbedCrn,
  }
}

/** Options the customise template renders */
export const customiseOptions = {
  genders: handoverGenderOptions,
  stubbedCrns,
  needAreas: NEED_AREAS,
  flags: FLAG_OPTIONS,
}
