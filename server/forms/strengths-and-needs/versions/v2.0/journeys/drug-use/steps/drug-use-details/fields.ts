import {
  Answer,
  Condition,
  Item,
  Iterator,
  Literal,
  Transformer,
  when,
} from '@ministryofjustice/hmpps-forge/core/authoring'
import { GovUKDetails } from '@ministryofjustice/hmpps-forge/govuk-components'
import { CollectionBlock, TemplateWrapper } from '@ministryofjustice/hmpps-forge/core/components'

import { SANGenerators } from '../../../../../../generators'
import {
  drugHowOftenUsedLast6Months,
  drugHowOftenUsedLast6MonthsDetails,
  drugHowOftenUsedMoreThan6MonthsAgo,
  drugHowOftenUsedMoreThan6MonthsAgoDetails,
  drugUseSection,
} from '../../section'
import { contentFor } from '../../locales'
import { Question } from '../../constants/question'
import { drugsList } from '../../constants'
import { Option } from '../../constants/option'

const drugValueLower = Item().path('value').pipe(Transformer.String.ToLowerCase())

export const drugUseDetailsSection = TemplateWrapper({
  template: '{{slot:content}}',
  slots: {
    content: [
      GovUKDetails({
        summaryText: contentFor('question.how_often_used_last_six_months.summaryText'),
        html: contentFor('question.how_often_used_last_six_months.summaryHtml'),
      }),
      CollectionBlock({
        collection: Literal(drugsList).each(
          Iterator.Map(
            TemplateWrapper({
              template: '<h2 class="govuk-heading-m">{{heading}}</h2>{{slot:fields}}',
              values: {
                heading: when(
                  Item()
                    .path('value')
                    .pipe(Transformer.String.EscapeHtml())
                    .match(Condition.Equals(Option.other_drug)),
                )
                  .then(Answer(Question.other_drug_name).pipe(Transformer.String.EscapeHtml()))
                  .else(
                    SANGenerators.getTextFromListDefinition(
                      drugUseSection.questions.selectMisusedDrugs.content.options,
                      Item().path('value').pipe(Transformer.String.EscapeHtml()),
                    ),
                  ),
              },
              slots: {
                fields: [
                  drugHowOftenUsedLast6Months.over(drugValueLower),
                  drugHowOftenUsedLast6MonthsDetails.over(drugValueLower),
                  drugHowOftenUsedMoreThan6MonthsAgo.over(drugValueLower),
                  drugHowOftenUsedMoreThan6MonthsAgoDetails.over(drugValueLower),
                ],
              },
              visibleWhen: Answer(Question.select_misused_drugs).match(Condition.Array.Contains(Item().path('value'))),
            }),
          ),
        ),
      }),
    ],
  },
  visibleWhen: Answer(Question.select_misused_drugs).match(Condition.IsRequired()),
})
