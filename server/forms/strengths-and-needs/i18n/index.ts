import {
  and,
  Answer,
  ChainableExpr,
  Condition,
  or,
  PredicateExpr,
  Request,
  ResolvableExpression,
  when,
} from '@ministryofjustice/hmpps-forge/core/authoring'
import { ResolvableString } from '@ministryofjustice/hmpps-forge/core/components'
import { GovUKBody } from '@ministryofjustice/hmpps-forge/govuk-components'
import { StrengthsAndNeedsTransformers } from '../transformers'
import { StrengthsAndNeedsConditions } from '../conditions'

export type Language = 'en-gb'

export type Locales = Record<Language, Record<string, any>>

export type Paths<T> = {
  [K in keyof T & string]: T[K] extends object ? `${K}.${Paths<T[K]>}` : K
}[keyof T & string]

export type Locale<T> = {
  [K in keyof T]: T[K] extends string ? string : T[K] extends object ? Locale<T[K]> : T[K]
}

export const contentFrom =
  <T>(locales: Locales) =>
  (code: Paths<T> | ResolvableExpression, ...replacements: any[]): ChainableExpr => {
    if (typeof code !== 'string') {
      return Request.Headers('accept-language').pipe(
        StrengthsAndNeedsTransformers.ContentFor(locales, code, ...replacements),
      )
    }

    const path = code.split('.')
    const translations = Object.fromEntries(
      Object.entries(locales).map(([language, content]): [string, string | null] => {
        const value = path.reduce((entry, segment) => entry?.[segment], content)
        return [language, typeof value === 'string' ? value : null]
      }),
    )

    const content = Request.Headers('accept-language').pipe(
      StrengthsAndNeedsTransformers.ContentValue(translations, ...replacements),
    )
    const englishText = translations['en-gb']
    if (englishText) {
      contentTemplates.set(content, { text: englishText, replacements })
    }
    return content
  }

export const getDisplayTextForItems = (fieldCode: string, items: any[], options: { size?: 's' | 'l' } = {}) =>
  items.filter(item => !item.divider)
    .map(item => getDisplayTextForItem(fieldCode, item, options))

export const getDisplayTextForSpecificItem = (
  fieldCode: string,
  items: any[],
  value: string,
  options: { size?: 's' | 'l' } = {},
) =>
  items.filter(item => !item.divider && item.value === value)
    .map(item => getDisplayTextForItem(fieldCode, item, options))

export const getDisplayTextForItem = (
  fieldCode: string,
  item: { text?: string; html?: string; value: string },
  options: { size?: 's' | 'l' } = {},
) =>
  GovUKBody({
    text: item.text ?? item.html?.replace(/<[^>]*>/g, ''),
    visibleWhen: or(
      and(
        Answer(fieldCode).match(StrengthsAndNeedsConditions.IsArray()),
        Answer(fieldCode).match(Condition.Array.Contains(item.value)),
      ),
      and(
        Answer(fieldCode).not.match(StrengthsAndNeedsConditions.IsArray()),
        Answer(fieldCode).match(Condition.Equals(item.value)),
      ),
    ),
    ...(options.size && { size: options.size }),
  })

export interface ContentTemplate {
  text: string
  replacements: unknown[]
}

const contentTemplates = new WeakMap<object, ContentTemplate>()

export const contentTemplateOf = (content: ResolvableString): ContentTemplate | undefined =>
  typeof content === 'string' ? { text: content, replacements: [] } : contentTemplates.get(content)

export interface ContentVariant {
  when: string
  text: string
}

export type QuestionText = string | ContentVariant[]

const contentVariants = new WeakMap<object, ContentVariant[]>()

const variantOf = (whenName: string, content: ChainableExpr): ContentVariant[] => {
  const template = contentTemplates.get(content)
  return template ? [{ when: whenName, text: template.text }] : []
}

// Use in place of when(...).then(contentFor(...)).else(contentFor(...)) for
// question text, so the config export can list every wording.
export const conditionalContent = (options: {
  condition: PredicateExpr
  conditionName: string
  whenTrue: ChainableExpr
  whenFalse: ChainableExpr
}) => {
  const content = when(options.condition).then(options.whenTrue).else(options.whenFalse)
  contentVariants.set(content, [
    ...variantOf(options.conditionName, options.whenTrue),
    ...variantOf(`not ${options.conditionName}`, options.whenFalse),
  ])
  return content
}

export const contentTextOf = (content: ResolvableString): QuestionText | undefined =>
  typeof content === 'string' ? content : (contentTemplates.get(content)?.text ?? contentVariants.get(content))
