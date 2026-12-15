import {
  and,
  Answer,
  ChainableExpr,
  Condition,
  Data,
  Format,
  Item,
  Iterator,
  not,
  or,
  Transformer,
  when,
} from '@ministryofjustice/hmpps-forge/core/authoring'
import { GovUKBody, GovUKHeading, GovUKSummaryList, GovUKTabs } from '@ministryofjustice/hmpps-forge/govuk-components'
import { CollectionBlock, HtmlBlock, TemplateWrapper } from '@ministryofjustice/hmpps-forge/core/components'
import { MOJBanner } from '@ministryofjustice/hmpps-forge/moj-components'

import { commonContentFor } from '../../../../locales'
import { goToPractitionerAnalysisButton, markAsCompleteButton } from '../../../../constants/buttons'
import { Step } from '../../constants/step'
import {
  drugHowOftenUsedLast6Months,
  drugHowOftenUsedLast6MonthsDetails,
  drugHowOftenUsedMoreThan6MonthsAgo,
  drugHowOftenUsedMoreThan6MonthsAgoDetails,
  drugLastUsed,
  drugUseSection,
  noDrugUse,
} from '../../section'
import { questionsOf } from '../../../../steps/view-all-answers/sections'
import { anyAnswered } from '../../../../steps/view-all-answers/fields'
import { Section } from '../../../../constants/section'
import { CommonOption } from '../../../../constants/commonOption'
import { Question } from '../../constants/question'
import { SANGenerators } from '../../../../../../generators'
import { contentFor } from '../../locales'
import { Option } from '../../constants/option'
import { changeLinkActions } from '../../../../constants/questionContent'
import { practitionerAnalysisNotRequired } from '../../../../constants/content'

export const questions = questionsOf({
  section: Section.drug_use,
  config: drugUseSection,
})

export const drugsSummaryPartOne = GovUKSummaryList({
  rows: [drugUseSection.questions.drugUse.displayModes.summaryRow],
})

export const drugsSummaryCards = (drugValue: ChainableExpr) => {
  const drugValueLower = drugValue.pipe(Transformer.String.ToLowerCase())
  const isInjected = Answer(Question.drugs_injected).match(Condition.Array.Contains(drugValue))
  const injectedInLastSix = Data('drugsInjectedInLastSix')
    .pipe(Transformer.Array.Map('value'))
    .match(Condition.Array.Contains(drugValue))
  const injectedMoreThanSix = Data('drugsInjectedMoreThanSix')
    .pipe(Transformer.Array.Map('value'))
    .match(Condition.Array.Contains(drugValue))

  return GovUKSummaryList({
    card: {
      title: {
        text: when(drugValue.match(Condition.Equals(Option.other_drug)))
          .then(Answer(Question.other_drug_name))
          .else(
            SANGenerators.getTextFromListDefinition(
              drugUseSection.questions.selectMisusedDrugs.content.options,
              drugValue,
            ),
          ),
      },
      actions: changeLinkActions(Step.drug_use_types.path, drugUseSection.questions.selectMisusedDrugs.content),
    },
    rows: [
      drugLastUsed.summaryRowOver(drugValueLower),
      drugHowOftenUsedLast6Months.summaryRowOver(drugValueLower),
      drugHowOftenUsedMoreThan6MonthsAgo.summaryRowOver(drugValueLower),
      {
        ...drugHowOftenUsedLast6MonthsDetails.summaryRowOver(drugValueLower),
        key: { text: commonContentFor('required_details') },
      },
      {
        ...drugHowOftenUsedMoreThan6MonthsAgoDetails.summaryRowOver(drugValueLower),
        key: { text: commonContentFor('required_details') },
      },
      {
        key: { text: contentFor('text.injected.text') },
        value: {
          blocks: [
            GovUKBody({
              text: when(isInjected).then(commonContentFor('option.YES')),
              visibleWhen: isInjected,
            }),
          ],
        },
        actions: changeLinkActions(Step.drug_use_details.path, {
          code: Question.drugs_injected,
          text: contentFor('text.injected.text'),
        }),
        visibleWhen: and(
          Data('injectableSelectedDrugs').match(Condition.IsRequired()),
          Answer(Question.drugs_injected).match(Condition.Array.Contains(drugValue)),
        ),
      },
      {
        key: { text: contentFor('text.when') },
        value: {
          blocks: [
            GovUKBody({
              text: contentFor('option.IN_THE_LAST_SIX'),
              visibleWhen: injectedInLastSix,
            }),
            GovUKBody({
              text: contentFor('option.MORE_THAN_SIX'),
              visibleWhen: injectedMoreThanSix,
            }),
          ],
        },
        actions: changeLinkActions(Step.drug_use_last_injected.path, {
          code: Format(Question.drugs_injected_value, drugValueLower),
          text: contentFor('text.when'),
        }),
        visibleWhen: and(
          or(
            Data('drugsInjectedInLastSix').match(Condition.IsRequired()),
            Data('drugsInjectedMoreThanSix').match(Condition.IsRequired()),
          ),
          isInjected,
        ),
      },
    ],
  })
}

export const usedInLastSixMonthsSummarySection = TemplateWrapper({
  template: '<h2 class="govuk-heading-m">{{slot:heading}}</h2>{{slot:content}}',
  slots: {
    heading: [
      GovUKHeading({
        text: contentFor('option.LAST_SIX'),
        size: 'm',
        visibleWhen: Data('drugsUsedInLastSix').match(Condition.IsRequired()),
      }),
    ],
    content: [
      CollectionBlock({
        collection: Data('drugsUsedInLastSix').each(Iterator.Map(drugsSummaryCards(Item().path('value')))),
      }),
    ],
  },
})

export const notUsedInLastSixMonthsSummarySection = TemplateWrapper({
  template: '<h2 class="govuk-heading-m">{{slot:heading}}</h2>{{slot:content}}',
  slots: {
    heading: [
      GovUKHeading({
        text: contentFor('heading.not_used_in_last_six_months'),
        size: 'm',
        visibleWhen: Data('drugsUsedMoreThanSix').match(Condition.IsRequired()),
      }),
    ],
    content: [
      CollectionBlock({
        collection: Data('drugsUsedMoreThanSix').each(Iterator.Map(drugsSummaryCards(Item().path('value')))),
      }),
    ],
  },
})

export const moreInformationHeading = GovUKHeading({
  text: contentFor('text.more_information'),
  size: 'm',
  visibleWhen: Answer(Question.drug_use).match(Condition.Equals(CommonOption.yes)),
})

export const drugsSummaryPartThree = GovUKSummaryList({
  rows: [
    drugUseSection.questions.anythingHelpedStopOrReduce.displayModes.summaryRow,
    drugUseSection.questions.motivatedToStopOrReduce.displayModes.summaryRow,
    drugUseSection.questions.drugUseChanges.displayModes.summaryRow,
  ],
})

export const summary = HtmlBlock({
  content: [
    drugsSummaryPartOne,
    usedInLastSixMonthsSummarySection,
    notUsedInLastSixMonthsSummarySection,
    moreInformationHeading,
    drugsSummaryPartThree,
  ],
})

const summaryPanel = [summary, goToPractitionerAnalysisButton(Step.drug_use_summary.path)]

export const summaryTab = HtmlBlock({
  content: [
    MOJBanner({
      bannerType: 'information',
      text: commonContentFor('section_has_not_been_started'),
      visibleWhen: not(anyAnswered(questions)),
    }),
    GovUKTabs({
      id: 'summaries',
      items: [
        {
          id: 'summary',
          label: commonContentFor('summary'),
          panel: {
            blocks: summaryPanel,
          },
        },
        {
          id: 'practitioner-analysis',
          label: commonContentFor('practitioner_analysis'),
          panel: {
            blocks: [
              drugUseSection.practitionerAnalysis.strengthsOrProtectiveFactors.displayModes.field,
              drugUseSection.practitionerAnalysis.riskOfSeriousHarm.displayModes.field,
              drugUseSection.practitionerAnalysis.riskOfReoffending.displayModes.field,
              practitionerAnalysisNotRequired(noDrugUse),
              markAsCompleteButton,
            ],
          },
        },
      ],
      visibleWhen: anyAnswered(questions),
    }),
  ],
})
