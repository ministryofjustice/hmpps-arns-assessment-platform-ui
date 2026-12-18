import { parseCustomiseForm } from './customise'

jest.mock('@faker-js/faker', () => ({ fakerEN_GB: {}, faker: {} }))

const form = (values: Record<string, string | string[]> = {}) =>
  parseCustomiseForm({ scenarioName: 'Night shift case', basedOn: 'san-v2-community', flags: [], ...values })

describe('parseCustomiseForm', () => {
  it('keeps the fields the trainer set and leaves blank ones random', () => {
    const parsed = form({ accOtherWeightedScore: '04', accThreshold: 'YES', drugOtherWeightedScore: '', gender: '' })

    expect(parsed.errors).toEqual([])
    expect(parsed.fixedValues).toMatchObject({ accOtherWeightedScore: '4', accThreshold: 'YES' })
    expect(parsed.fixedValues).not.toHaveProperty('drugOtherWeightedScore')
    expect(parsed.fixedValues).not.toHaveProperty('gender')
  })

  it.each([
    ['that is above the maximum', '7'],
    ['that is not a whole number', '2.5'],
  ])('rejects a score %s', (_label, score) => {
    const parsed = form({ accOtherWeightedScore: score })

    expect(parsed.fieldErrors.accOtherWeightedScore).toBe('Accommodation score must be a whole number from 0 to 6')
    expect(parsed.fixedValues).not.toHaveProperty('accOtherWeightedScore')
  })

  it('needs a name, a valid date of birth and a previous PK for Merged', () => {
    const parsed = form({
      scenarioName: '',
      'dateOfBirth-day': '31',
      'dateOfBirth-month': '2',
      'dateOfBirth-year': '1990',
      flags: ['MERGED'],
    })

    expect(Object.keys(parsed.fieldErrors)).toEqual(['scenarioName', 'dateOfBirth', 'mergeOldPk'])
    expect(parsed.errors.find(error => error.href === '#dateOfBirth-day')).toBeDefined()
  })

  it('does not allow Merged with New period of supervision', () => {
    const parsed = form({ flags: ['MERGED', 'NEW_PERIOD_OF_SUPERVISION'], mergeOldPk: '1234567' })

    expect(parsed.fieldErrors.flags).toBe('Select Merged or New period of supervision, not both')
  })
})
