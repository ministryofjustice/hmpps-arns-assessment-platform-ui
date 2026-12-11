import {
  Answer,
  Condition,
  Data,
  Format,
  Item,
  Iterator,
  Loop,
  Transformer,
  when,
} from '@ministryofjustice/hmpps-forge/core/authoring'
import { GovUKBody, GovUKInsetText, GovUKSummaryList } from '@ministryofjustice/hmpps-forge/govuk-components'
import { CollectionBlock, HtmlBlock } from '@ministryofjustice/hmpps-forge/core/components'
import { Question } from '../../constants/question'
import { contentFor } from '../../locales'
import { SANGenerators } from '../../../../../../generators'
import { victimQuestions } from '../../section'
import { Step } from '../../constants/step'
import { Modal } from '../../../../../../components/modal/modalComponent'
import { commonContentFor } from '../../../../locales'
import { Option } from '../../constants/option'
import { victimsCollection } from '../../constants/collections'
import { CommonOption } from '../../../../constants/commonOption'
import { isEditMode, isReadOnlyMode } from '../../../../guards'
import { changeHrefOf } from '../../../../constants/questionContent'

const victimCardActions = {
  items: [
    {
      href: '#',
      text: contentFor('victim_summary.options.delete.text'),
      attributes: {
        'data-toggle': 'modal',
        'data-target': Loop.Index(),
      },
    },
  ],
}

const victimCardTitle = {
  text: contentFor('victim_summary.text', commonContentFor(Format('ordinals.%1', Loop.Index()))).pipe(
    Transformer.String.Capitalize(),
  ),
}

const victimCardRows = [
  {
    key: { text: contentFor('question.offence_analysis_victim_relationship.text') },
    actions: when(isEditMode)
      .then({
        items: [
          {
            href: changeHrefOf(
              Format(Step.offence_analysis_victim_edit.path, Loop.Index0()),
              Question.offence_analysis_victim_relationship,
            ),
            text: commonContentFor('change'),
            visuallyHiddenText: contentFor('question.offence_analysis_victim_relationship.text'),
          },
        ],
      })
      .else({}),
    value: {
      blocks: [
        GovUKBody({
          text: SANGenerators.getTextFromListDefinition(
            victimQuestions.victimType.content.options,
            Item().path('answers')
              .path(Question.offence_analysis_victim_relationship)
              .path('value'),
          ),
        }),
        GovUKBody({
          text: Item().path('answers')
            .path(Question.offence_analysis_victim_relationship_other_details)
            .path('value'),
          size: 's',
          visibleWhen: Item().path('answers')
            .path(Question.offence_analysis_victim_relationship)
            .path('value').match(Condition.Equals(CommonOption.other)),
        }),
      ],
    },
  },
  {
    key: { text: contentFor('question.offence_analysis_victim_age.text') },
    actions: when(isEditMode)
      .then({
        items: [
          {
            href: changeHrefOf(
              Format(Step.offence_analysis_victim_edit.path, Loop.Index0()),
              Question.offence_analysis_victim_age,
            ),
            text: commonContentFor('change'),
            visuallyHiddenText: contentFor('question.offence_analysis_victim_age.text'),
          },
        ],
      })
      .else({}),
    value: {
      text: SANGenerators.getTextFromListDefinition(
        victimQuestions.victimAge.content.options,
        Item().path('answers').path(Question.offence_analysis_victim_age).path('value'),
      ),
    },
  },
  {
    key: { text: contentFor('question.offence_analysis_victim_sex.text') },
    actions: when(isEditMode)
      .then({
        items: [
          {
            href: changeHrefOf(
              Format(Step.offence_analysis_victim_edit.path, Loop.Index0()),
              Question.offence_analysis_victim_sex,
            ),
            text: commonContentFor('change'),
            visuallyHiddenText: contentFor('question.offence_analysis_victim_sex.text'),
          },
        ],
      })
      .else({}),
    value: {
      text: SANGenerators.getTextFromListDefinition(
        victimQuestions.victimSex.content.options,
        Item().path('answers').path(Question.offence_analysis_victim_sex).path('value'),
      ),
    },
  },
  {
    key: { text: contentFor('question.offence_analysis_victim_race.text') },
    actions: when(isEditMode)
      .then({
        items: [
          {
            href: changeHrefOf(
              Format(Step.offence_analysis_victim_edit.path, Loop.Index0()),
              Question.offence_analysis_victim_race,
            ),
            text: commonContentFor('change'),
            visuallyHiddenText: contentFor('question.offence_analysis_victim_race.text'),
          },
        ],
      })
      .else({}),
    value: {
      text: SANGenerators.getTextFromListDefinition(
        victimQuestions.victimEthnicity.content.options,
        Item().path('answers').path(Question.offence_analysis_victim_race).path('value'),
      ),
    },
  },
]

const modal = Modal({
  id: Loop.Index(),
  title: contentFor('victim_summary.options.delete.confirm_message'),
  buttonText: commonContentFor('delete'),
})

export const victimCards = CollectionBlock({
  collection: Data(victimsCollection.name).each(
    Iterator.Map(
      when(isEditMode)
        .then(
          HtmlBlock({
            visibleWhen: isEditMode,
            content: [
              modal,
              GovUKSummaryList({
                card: {
                  title: victimCardTitle,
                  actions: victimCardActions,
                },
                rows: victimCardRows,
              }),
            ],
          }),
        )
        .else(
          HtmlBlock({
            visibleWhen: isReadOnlyMode,
            content: [
              modal,
              GovUKSummaryList({
                card: {
                  title: victimCardTitle,
                },
                rows: victimCardRows,
              }),
            ],
          }),
        ),
    ),
  ),
  fallback: [GovUKInsetText({ text: contentFor('fallback.there_are_no_victims') })],
  visibleWhen: Answer(Question.offence_analysis_who_was_the_victim).match(
    Condition.Array.Contains(Option.one_or_more_person),
  ),
})
