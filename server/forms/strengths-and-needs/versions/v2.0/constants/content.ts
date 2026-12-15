import { HtmlBlock, ResolvableBoolean } from '@ministryofjustice/hmpps-forge/core/components'
import { Format } from '@ministryofjustice/hmpps-forge/core/authoring'
import { commonContentFor } from '../locales'

export const practitionerAnalysisNotRequired = (visibleWhen: ResolvableBoolean) =>
  HtmlBlock({
    content: Format('<p class="govuk-body">%1</p>', commonContentFor('practitioner_analysis_not_required')),
    visibleWhen,
  })
