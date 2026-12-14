import { convertToTitleCase, escapeHtml, formatDate, initialiseName, possessive, propertiesValueToDate } from './utils'
import { Values } from '../interfaces/aap-api/dataModel'

describe('convert to title case', () => {
  it.each([
    [null, null, ''],
    ['empty string', '', ''],
    ['Lower case', 'robert', 'Robert'],
    ['Upper case', 'ROBERT', 'Robert'],
    ['Mixed case', 'RoBErT', 'Robert'],
    ['Multiple words', 'RobeRT SMiTH', 'Robert Smith'],
    ['Leading spaces', '  RobeRT', '  Robert'],
    ['Trailing spaces', 'RobeRT  ', 'Robert  '],
    ['Hyphenated', 'Robert-John SmiTH-jONes-WILSON', 'Robert-John Smith-Jones-Wilson'],
  ])('%s convertToTitleCase(%s, %s)', (_: string, a: string, expected: string) => {
    expect(convertToTitleCase(a)).toEqual(expected)
  })
})

describe('initialise name', () => {
  it.each([
    [null, null, null],
    ['Empty string', '', null],
    ['One word', 'robert', 'r. robert'],
    ['Two words', 'Robert James', 'R. James'],
    ['Three words', 'Robert James Smith', 'R. Smith'],
    ['Double barrelled', 'Robert-John Smith-Jones-Wilson', 'R. Smith-Jones-Wilson'],
  ])('%s initialiseName(%s, %s)', (_: string, a: string, expected: string) => {
    expect(initialiseName(a)).toEqual(expected)
  })
})

describe('possessive', () => {
  it.each([
    ['Name not ending in s', 'John', "John's"],
    ['Name ending in s', 'James', "James'"],
    ['Name ending in S (uppercase)', 'JAMES', "JAMES'"],
    ['Single character', 'S', "S'"],
    ['Single character not s', 'A', "A's"],
    ['Empty string', '', ''],
  ])('%s possessive(%s) = %s', (_: string, input: string, expected: string) => {
    expect(possessive(input)).toEqual(expected)
  })

  it('should return null when input is null', () => {
    const result = possessive(null)
    expect(result).toEqual(null)
  })
})

describe('formatDate', () => {
  it('returns ISO format for valid date with "iso" format', () => {
    expect(formatDate('1990-01-01', 'iso')).toBe('1990-01-01')
  })

  it('returns simple format for valid date with "simple" format', () => {
    expect(formatDate('1990-01-01', 'simple')).toBe('1 January 1990')
  })

  it('returns simple format for valid date with "simple" format', () => {
    expect(formatDate(null, 'simple')).toBe('')
  })

  it('returns empty string for invalid date', () => {
    expect(formatDate('invalid-date', 'iso')).toBe('')
  })

  it('returns empty string for empty date string', () => {
    expect(formatDate('', 'iso')).toBe('')
  })

  it('returns simple format for valid date with default format', () => {
    // @ts-expect-error we expect a linting error here, the second argument is intentionally invalid
    expect(formatDate('1990-01-01', 'unknown')).toBe('1 January 1990')
  })
})

describe('propertiesValueToDate', () => {
  it.each<[Values | undefined, number]>([
    [{ type: 'Single', value: '2026-12-11T09:30:45.951Z' }, 1796981445951],
    [{ type: 'Single', value: 'Not a date' }, NaN],
    [{ type: 'Multi', values: ['2026-12-11T09:30:45.951Z'] }, NaN],
  ])('propertiesValueToDate($value) should return $expected', (value: Values, expected: number) => {
    expect(propertiesValueToDate(value)).toEqual(expected)
  })
})

describe('escapeHtml()', () => {
  it('should escape HTML special characters when given unsafe input', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;')
  })
})
