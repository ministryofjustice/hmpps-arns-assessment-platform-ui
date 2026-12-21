import { Answer, Condition, Data, when } from '@ministryofjustice/hmpps-forge/core/authoring'

import { CaseData } from '../../../../constants/common'
import { CommonOption } from '../../constants/commonOption'
import {
  question,
  QuestionFormat,
  radioField,

} from '../../../../constants/questionContent'
import { commonContentFor } from '../../locales'
import { contentFor } from './locales'
import { Question } from './constants/question'
import { Step } from './constants/step'
import { Option } from './constants/option'
import { Section } from '../../constants/section'
import { CharacterLimit } from '../../../../constants/characterLimit'
import { itemisedSummaryRow, optionalDetails, requiredDetails, yesNo } from '../../constants/questionContent'
import { characterCountField, textSummaryRow } from '../../../v1.0/constants/questionContent'
import { isSanAssessmentCustody } from '../../guards'

// The three sexual harm questions are only asked (and summarised) once a risk
// of sexual harm to others has been confirmed.
const riskOfSexualHarmConfirmed = Answer(Question.thinking_behaviours_attitudes_risk_sexual_harm).match(
  Condition.Equals(CommonOption.yes),
)

const consequences = question({
  content: {
    code: Question.thinking_behaviours_attitudes_consequences,
    format: QuestionFormat.RADIO,
    text: contentFor('question.thinking_behaviours_attitudes_consequences.text', CaseData.Forename),
    hint: contentFor('question.thinking_behaviours_attitudes_consequences.hint'),
    options: [
      {
        value: CommonOption.yes,
        text: contentFor('question.thinking_behaviours_attitudes_consequences.option.YES'),
      },
      {
        value: Option.sometimes,
        text: contentFor('question.thinking_behaviours_attitudes_consequences.option.SOMETIMES'),
      },
      {
        value: CommonOption.no,
        text: contentFor('question.thinking_behaviours_attitudes_consequences.option.NO'),
      },
    ],
    validationMessage: contentFor('question.thinking_behaviours_attitudes_consequences.validation'),
  },
  displayModes: {
    field: radioField(),
    summaryRow: itemisedSummaryRow({ changeHref: Step.thinking_behaviours_attitudes.path }),
  },
})

const stableBehaviour = question({
  content: {
    code: Question.thinking_behaviours_attitudes_stable_behaviour,
    format: QuestionFormat.RADIO,
    text: contentFor('question.thinking_behaviours_attitudes_stable_behaviour.text', CaseData.Forename),
    hint: contentFor('question.thinking_behaviours_attitudes_stable_behaviour.hint'),
    options: [
      {
        value: CommonOption.yes,
        text: contentFor('question.thinking_behaviours_attitudes_stable_behaviour.option.YES'),
      },
      {
        value: Option.sometimes,
        text: contentFor('question.thinking_behaviours_attitudes_stable_behaviour.option.SOMETIMES'),
      },
      {
        value: CommonOption.no,
        text: contentFor('question.thinking_behaviours_attitudes_stable_behaviour.option.NO'),
      },
    ],
    validationMessage: contentFor('question.thinking_behaviours_attitudes_stable_behaviour.validation'),
  },
  displayModes: {
    field: radioField(),
    summaryRow: itemisedSummaryRow({ changeHref: Step.thinking_behaviours_attitudes.path }),
  },
})

const offendingActivities = question({
  content: {
    code: Question.thinking_behaviours_attitudes_offending_activities,
    format: QuestionFormat.RADIO,
    text: contentFor('question.thinking_behaviours_attitudes_offending_activities.text', CaseData.Forename),
    options: [
      {
        value: Option.no_offending_activities,
        text: contentFor(
          'question.thinking_behaviours_attitudes_offending_activities.option.NO_OFFENDING_ACTIVITIES.text',
        ),
        hint: contentFor(
          'question.thinking_behaviours_attitudes_offending_activities.option.NO_OFFENDING_ACTIVITIES.hint',
        ),
      },
      {
        value: Option.sometimes_offending_activities,
        text: contentFor(
          'question.thinking_behaviours_attitudes_offending_activities.option.SOMETIMES_OFFENDING_ACTIVITIES.text',
        ),
        hint: contentFor(
          'question.thinking_behaviours_attitudes_offending_activities.option.SOMETIMES_OFFENDING_ACTIVITIES.hint',
        ),
      },
      {
        value: Option.yes_offending_activities,
        text: contentFor(
          'question.thinking_behaviours_attitudes_offending_activities.option.YES_OFFENDING_ACTIVITIES.text',
        ),
        hint: contentFor(
          'question.thinking_behaviours_attitudes_offending_activities.option.YES_OFFENDING_ACTIVITIES.hint',
        ),
      },
    ],
    validationMessage: contentFor('question.thinking_behaviours_attitudes_offending_activities.validation'),
  },
  displayModes: {
    field: radioField(),
    summaryRow: itemisedSummaryRow({ changeHref: Step.thinking_behaviours_attitudes.path }),
  },
})

const peerPressure = question({
  content: {
    code: Question.thinking_behaviours_attitudes_peer_pressure,
    format: QuestionFormat.RADIO,
    text: contentFor('question.thinking_behaviours_attitudes_peer_pressure.text', CaseData.Forename),
    options: [
      {
        value: CommonOption.yes,
        text: contentFor('question.thinking_behaviours_attitudes_peer_pressure.option.YES.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_peer_pressure.option.YES.hint'),
        reveals: optionalDetails({
          code: Question.thinking_behaviours_attitudes_peer_pressure_significant_influence_details,
        }),
      },
      {
        value: Option.some,
        text: contentFor('question.thinking_behaviours_attitudes_peer_pressure.option.SOME.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_peer_pressure.option.SOME.hint'),
        reveals: optionalDetails({ code: Question.thinking_behaviours_attitudes_peer_pressure_some_details }),
      },
      {
        value: CommonOption.no,
        text: contentFor('question.thinking_behaviours_attitudes_peer_pressure.option.NO.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_peer_pressure.option.NO.hint'),
        reveals: optionalDetails({
          code: Question.thinking_behaviours_attitudes_peer_pressure_no_significant_influence_details,
        }),
      },
    ],
    validationMessage: contentFor('question.thinking_behaviours_attitudes_peer_pressure.validation'),
  },
  displayModes: {
    field: radioField(),
    summaryRow: itemisedSummaryRow({ changeHref: Step.thinking_behaviours_attitudes.path }),
  },
})

const knownAssociates = question({
  content: {
    code: Question.custody_thinking_behaviours_attitudes_known_associates,
    format: QuestionFormat.TEXT,
    text: contentFor(
      'question.custody_thinking_behaviours_attitudes_known_associates.text',
      CaseData.ForenamePossessive,
    ),
    hint: contentFor('question.custody_thinking_behaviours_attitudes_known_associates.hint'),
  },
  displayModes: {
    field: characterCountField({ visibleWhen: isSanAssessmentCustody, maxLength: CharacterLimit.c2000 }),
    summaryRow: textSummaryRow({
      visibleWhen: isSanAssessmentCustody,
      changeHref: Step.thinking_behaviours_attitudes.path,
    }),
  },
})

const problemSolving = question({
  content: {
    code: Question.thinking_behaviours_attitudes_problem_solving,
    format: QuestionFormat.RADIO,
    text: contentFor('question.thinking_behaviours_attitudes_problem_solving.text', CaseData.Forename),
    options: [
      {
        value: CommonOption.yes,
        text: contentFor('question.thinking_behaviours_attitudes_problem_solving.option.YES'),
      },
      {
        value: Option.limited_problem_solving,
        text: contentFor('question.thinking_behaviours_attitudes_problem_solving.option.LIMITED_PROBLEM_SOLVING'),
      },
      {
        value: CommonOption.no,
        text: contentFor('question.thinking_behaviours_attitudes_problem_solving.option.NO'),
      },
    ],
    validationMessage: contentFor('question.thinking_behaviours_attitudes_problem_solving.validation'),
  },
  displayModes: {
    field: radioField(),
    summaryRow: itemisedSummaryRow({ changeHref: Step.thinking_behaviours_attitudes.path }),
  },
})

const peoplesViews = question({
  content: {
    code: Question.thinking_behaviours_attitudes_peoples_views,
    format: QuestionFormat.RADIO,
    text: contentFor('question.thinking_behaviours_attitudes_peoples_views.text', CaseData.Forename),
    options: [
      {
        value: CommonOption.yes,
        text: contentFor('question.thinking_behaviours_attitudes_peoples_views.option.YES'),
      },
      {
        value: Option.sometimes,
        text: contentFor('question.thinking_behaviours_attitudes_peoples_views.option.SOMETIMES'),
      },
      {
        value: CommonOption.no,
        text: contentFor('question.thinking_behaviours_attitudes_peoples_views.option.NO'),
      },
    ],
    validationMessage: contentFor('question.thinking_behaviours_attitudes_peoples_views.validation'),
  },
  displayModes: {
    field: radioField(),
    summaryRow: itemisedSummaryRow({ changeHref: Step.thinking_behaviours_attitudes.path }),
  },
})

const manipulativePredatoryBehaviour = question({
  content: {
    code: Question.thinking_behaviours_attitudes_manipulative_predatory_behaviour,
    format: QuestionFormat.RADIO,
    text: contentFor('question.thinking_behaviours_attitudes_manipulative_predatory_behaviour.text', CaseData.Forename),
    hint: contentFor('question.thinking_behaviours_attitudes_manipulative_predatory_behaviour.hint'),
    options: [
      {
        value: CommonOption.no,
        text: contentFor('question.thinking_behaviours_attitudes_manipulative_predatory_behaviour.option.NO.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_manipulative_predatory_behaviour.option.NO.hint'),
      },
      {
        value: Option.some,
        text: contentFor('question.thinking_behaviours_attitudes_manipulative_predatory_behaviour.option.SOME.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_manipulative_predatory_behaviour.option.SOME.hint'),
      },
      {
        value: CommonOption.yes,
        text: contentFor('question.thinking_behaviours_attitudes_manipulative_predatory_behaviour.option.YES.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_manipulative_predatory_behaviour.option.YES.hint'),
      },
    ],
    validationMessage: contentFor('question.thinking_behaviours_attitudes_manipulative_predatory_behaviour.validation'),
  },
  displayModes: {
    field: radioField(),
    summaryRow: itemisedSummaryRow({ changeHref: Step.thinking_behaviours_attitudes.path }),
  },
})

const temperManagement = question({
  content: {
    code: Question.thinking_behaviours_attitudes_temper_management,
    format: QuestionFormat.RADIO,
    text: contentFor('question.thinking_behaviours_attitudes_temper_management.text', CaseData.Forename),
    options: [
      {
        value: CommonOption.yes,
        text: contentFor('question.thinking_behaviours_attitudes_temper_management.option.YES.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_temper_management.option.YES.hint'),
      },
      {
        value: Option.sometimes,
        text: contentFor('question.thinking_behaviours_attitudes_temper_management.option.SOMETIMES.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_temper_management.option.SOMETIMES.hint'),
      },
      {
        value: CommonOption.no,
        text: contentFor('question.thinking_behaviours_attitudes_temper_management.option.NO.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_temper_management.option.NO.hint'),
      },
    ],
    validationMessage: contentFor('question.thinking_behaviours_attitudes_temper_management.validation'),
  },
  displayModes: {
    field: radioField(),
    summaryRow: itemisedSummaryRow({ changeHref: Step.thinking_behaviours_attitudes.path }),
  },
})

const violenceControllingBehaviour = question({
  content: {
    code: Question.thinking_behaviours_attitudes_violence_controlling_behaviour,
    format: QuestionFormat.RADIO,
    text: contentFor('question.thinking_behaviours_attitudes_violence_controlling_behaviour.text', CaseData.Forename),
    options: [
      {
        value: Option.no_violence,
        text: contentFor('question.thinking_behaviours_attitudes_violence_controlling_behaviour.option.NO_VIOLENCE'),
      },
      {
        value: Option.sometimes,
        text: contentFor('question.thinking_behaviours_attitudes_violence_controlling_behaviour.option.SOMETIMES'),
      },
      {
        value: Option.yes_violence,
        text: contentFor('question.thinking_behaviours_attitudes_violence_controlling_behaviour.option.YES_VIOLENCE'),
      },
    ],
    validationMessage: contentFor('question.thinking_behaviours_attitudes_violence_controlling_behaviour.validation'),
  },
  displayModes: {
    field: radioField(),
    summaryRow: itemisedSummaryRow({ changeHref: Step.thinking_behaviours_attitudes.path }),
  },
})

const impulsiveBehaviour = question({
  content: {
    code: Question.thinking_behaviours_attitudes_impulsive_behaviour,
    format: QuestionFormat.RADIO,
    text: contentFor('question.thinking_behaviours_attitudes_impulsive_behaviour.text', CaseData.Forename),
    options: [
      {
        value: CommonOption.no,
        text: contentFor('question.thinking_behaviours_attitudes_impulsive_behaviour.option.NO'),
      },
      {
        value: Option.sometimes,
        text: contentFor('question.thinking_behaviours_attitudes_impulsive_behaviour.option.SOMETIMES'),
      },
      {
        value: CommonOption.yes,
        text: contentFor('question.thinking_behaviours_attitudes_impulsive_behaviour.option.YES'),
      },
    ],
    validationMessage: contentFor('question.thinking_behaviours_attitudes_impulsive_behaviour.validation'),
  },
  displayModes: {
    field: radioField(),
    summaryRow: itemisedSummaryRow({ changeHref: Step.thinking_behaviours_attitudes.path }),
  },
})

const hostileOrientation = question({
  content: {
    code: Question.thinking_behaviours_attitudes_hostile_orientation,
    format: QuestionFormat.RADIO,
    text: contentFor('question.thinking_behaviours_attitudes_hostile_orientation.text', CaseData.Forename),
    options: [
      {
        value: CommonOption.no,
        text: contentFor('question.thinking_behaviours_attitudes_hostile_orientation.option.NO.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_hostile_orientation.option.NO.hint'),
      },
      {
        value: Option.some,
        text: contentFor('question.thinking_behaviours_attitudes_hostile_orientation.option.SOME.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_hostile_orientation.option.SOME.hint'),
      },
      {
        value: CommonOption.yes,
        text: contentFor('question.thinking_behaviours_attitudes_hostile_orientation.option.YES.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_hostile_orientation.option.YES.hint'),
      },
    ],
    validationMessage: contentFor('question.thinking_behaviours_attitudes_hostile_orientation.validation'),
  },
  displayModes: {
    field: radioField(),
    summaryRow: itemisedSummaryRow({ changeHref: Step.thinking_behaviours_attitudes.path }),
  },
})

const supervision = question({
  content: {
    code: Question.thinking_behaviours_attitudes_supervision,
    format: QuestionFormat.RADIO,
    text: contentFor('question.thinking_behaviours_attitudes_supervision.text', CaseData.Forename),
    options: [
      {
        value: Option.yes_supervision,
        text: contentFor('question.thinking_behaviours_attitudes_supervision.option.YES_SUPERVISION.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_supervision.option.YES_SUPERVISION.hint'),
      },
      {
        value: Option.unsure_supervision,
        text: contentFor('question.thinking_behaviours_attitudes_supervision.option.UNSURE_SUPERVISION.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_supervision.option.UNSURE_SUPERVISION.hint'),
      },
      {
        value: Option.no_supervision,
        text: contentFor('question.thinking_behaviours_attitudes_supervision.option.NO_SUPERVISION.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_supervision.option.NO_SUPERVISION.hint'),
      },
    ],
    validationMessage: contentFor('question.thinking_behaviours_attitudes_supervision.validation'),
  },
  displayModes: {
    field: radioField(),
    summaryRow: itemisedSummaryRow({ changeHref: Step.thinking_behaviours_attitudes.path }),
  },
})

const criminalBehaviour = question({
  content: {
    code: Question.thinking_behaviours_attitudes_criminal_behaviour,
    format: QuestionFormat.RADIO,
    text: contentFor('question.thinking_behaviours_attitudes_criminal_behaviour.text', CaseData.Forename),
    options: [
      {
        value: CommonOption.no,
        text: contentFor('question.thinking_behaviours_attitudes_criminal_behaviour.option.NO'),
      },
      {
        value: Option.sometimes,
        text: contentFor('question.thinking_behaviours_attitudes_criminal_behaviour.option.SOMETIMES'),
      },
      {
        value: CommonOption.yes,
        text: contentFor('question.thinking_behaviours_attitudes_criminal_behaviour.option.YES'),
      },
    ],
    validationMessage: contentFor('question.thinking_behaviours_attitudes_criminal_behaviour.validation'),
  },
  displayModes: {
    field: radioField(),
    summaryRow: itemisedSummaryRow({ changeHref: Step.thinking_behaviours_attitudes.path }),
  },
})

const changes = question({
  content: {
    code: Question.thinking_behaviours_attitudes_changes,
    format: QuestionFormat.RADIO,
    text: contentFor('question.thinking_behaviours_attitudes_changes.text', CaseData.Forename),
    hint: contentFor('question.thinking_behaviours_attitudes_changes.hint', CaseData.Forename),
    options: [
      {
        value: CommonOption.made_changes,
        text: commonContentFor('option.MADE_CHANGES'),
        reveals: optionalDetails({ code: Question.thinking_behaviours_attitudes_changes_made_changes_details }),
      },
      {
        value: CommonOption.making_changes,
        text: commonContentFor('option.MAKING_CHANGES'),
        reveals: optionalDetails({ code: Question.thinking_behaviours_attitudes_changes_making_changes_details }),
      },
      {
        value: CommonOption.want_to_make_changes,
        text: commonContentFor('option.WANT_TO_MAKE_CHANGES'),
        reveals: optionalDetails({
          code: Question.thinking_behaviours_attitudes_changes_want_to_make_changes_details,
        }),
      },
      {
        value: CommonOption.needs_help_to_make_changes,
        text: commonContentFor('option.NEEDS_HELP_TO_MAKE_CHANGES'),
        reveals: optionalDetails({
          code: Question.thinking_behaviours_attitudes_changes_needs_help_to_make_changes_details,
        }),
      },
      {
        value: CommonOption.thinking_about_making_changes,
        text: commonContentFor('option.THINKING_ABOUT_MAKING_CHANGES'),
        reveals: optionalDetails({
          code: Question.thinking_behaviours_attitudes_changes_thinking_about_making_changes_details,
        }),
      },
      {
        value: CommonOption.does_not_want_to_make_changes,
        text: commonContentFor('option.DOES_NOT_WANT_TO_MAKE_CHANGES'),
        reveals: optionalDetails({
          code: Question.thinking_behaviours_attitudes_changes_does_not_want_to_make_changes_details,
        }),
      },
      {
        value: CommonOption.does_not_want_to_answer,
        text: commonContentFor('option.DOES_NOT_WANT_TO_ANSWER'),
        reveals: optionalDetails({
          code: Question.thinking_behaviours_attitudes_changes_does_not_want_to_answer_details,
        }),
      },
      { divider: commonContentFor('or') },
      { value: CommonOption.not_present, text: commonContentFor('option.NOT_PRESENT', CaseData.Forename) },
      { value: CommonOption.not_applicable, text: commonContentFor('option.NOT_APPLICABLE') },
    ],
    validationMessage: contentFor('question.thinking_behaviours_attitudes_changes.validation'),
  },
  displayModes: {
    field: radioField({ legendClasses: 'govuk-fieldset__legend--l' }),
    summaryRow: itemisedSummaryRow({ changeHref: Step.thinking_behaviours_attitudes_changes.path }),
  },
})

const riskSexualHarm = question({
  content: {
    code: Question.thinking_behaviours_attitudes_risk_sexual_harm,
    format: QuestionFormat.RADIO,
    text: contentFor('question.thinking_behaviours_attitudes_risk_sexual_harm.text', CaseData.Forename),
    // The warning only shows when case data records no sexual or sexually
    // motivated offence history; with such a history the question is asked
    // plainly (and answering "No" is ruled out below).
    hint: {
      html: when(Data('caseData.sexuallyMotivatedOffenceHistory').match(Condition.Equals(CommonOption.no)))
        .then(contentFor('question.thinking_behaviours_attitudes_risk_sexual_harm.hint', CaseData.Forename))
        .else(''),
    },
    options: [
      {
        value: CommonOption.yes,
        text: commonContentFor('option.YES'),
        hint: contentFor('question.thinking_behaviours_attitudes_risk_sexual_harm.option.YES.hint'),
      },
      {
        value: CommonOption.no,
        text: commonContentFor('option.NO'),
        disabled: Data('caseData.sexuallyMotivatedOffenceHistory').match(Condition.Equals(CommonOption.yes)),
      },
    ],
    validationMessage: contentFor('question.thinking_behaviours_attitudes_risk_sexual_harm.validation'),
  },
  displayModes: {
    field: radioField(),
    summaryRow: itemisedSummaryRow({ changeHref: Step.thinking_behaviours_attitudes_risk_of_sexual_harm.path }),
  },
})

const sexualPreoccupation = question({
  content: {
    code: Question.thinking_behaviours_attitudes_sexual_preoccupation,
    format: QuestionFormat.RADIO,
    text: contentFor('question.thinking_behaviours_attitudes_sexual_preoccupation.text', CaseData.Forename),
    hint: contentFor('question.thinking_behaviours_attitudes_sexual_preoccupation.hint'),
    options: [
      {
        value: CommonOption.no,
        text: contentFor('question.thinking_behaviours_attitudes_sexual_preoccupation.option.NO.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_sexual_preoccupation.option.NO.hint'),
      },
      {
        value: Option.sometimes,
        text: contentFor('question.thinking_behaviours_attitudes_sexual_preoccupation.option.SOMETIMES.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_sexual_preoccupation.option.SOMETIMES.hint'),
      },
      {
        value: CommonOption.yes,
        text: contentFor('question.thinking_behaviours_attitudes_sexual_preoccupation.option.YES.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_sexual_preoccupation.option.YES.hint'),
      },
      { value: CommonOption.unknown, text: commonContentFor('option.UNKNOWN') },
    ],
    validationMessage: contentFor('question.thinking_behaviours_attitudes_sexual_preoccupation.validation'),
  },
  displayModes: {
    field: radioField(),
    summaryRow: itemisedSummaryRow({
      changeHref: Step.thinking_behaviours_attitudes_risk_of_sexual_harm_details.path,
      visibleWhen: riskOfSexualHarmConfirmed,
    }),
  },
})

const offenceRelatedSexualInterest = question({
  content: {
    code: Question.thinking_behaviours_attitudes_offence_related_sexual_interest,
    format: QuestionFormat.RADIO,
    text: contentFor('question.thinking_behaviours_attitudes_offence_related_sexual_interest.text', CaseData.Forename),
    options: [
      {
        value: Option.no_offence_related_sexual_interest,
        text: contentFor(
          'question.thinking_behaviours_attitudes_offence_related_sexual_interest.option.NO_OFFENCE_RELATED_SEXUAL_INTEREST.text',
        ),
        hint: contentFor(
          'question.thinking_behaviours_attitudes_offence_related_sexual_interest.option.NO_OFFENCE_RELATED_SEXUAL_INTEREST.hint',
        ),
      },
      {
        value: Option.some_offence_related_sexual_interest,
        text: contentFor(
          'question.thinking_behaviours_attitudes_offence_related_sexual_interest.option.SOME_OFFENCE_RELATED_SEXUAL_INTEREST.text',
        ),
        hint: contentFor(
          'question.thinking_behaviours_attitudes_offence_related_sexual_interest.option.SOME_OFFENCE_RELATED_SEXUAL_INTEREST.hint',
        ),
      },
      {
        value: Option.yes_offence_related_sexual_interest,
        text: contentFor(
          'question.thinking_behaviours_attitudes_offence_related_sexual_interest.option.YES_OFFENCE_RELATED_SEXUAL_INTEREST.text',
        ),
        hint: contentFor(
          'question.thinking_behaviours_attitudes_offence_related_sexual_interest.option.YES_OFFENCE_RELATED_SEXUAL_INTEREST.hint',
        ),
      },
      { value: CommonOption.unknown, text: commonContentFor('option.UNKNOWN') },
    ],
    validationMessage: contentFor('question.thinking_behaviours_attitudes_offence_related_sexual_interest.validation'),
  },
  displayModes: {
    field: radioField(),
    summaryRow: itemisedSummaryRow({
      changeHref: Step.thinking_behaviours_attitudes_risk_of_sexual_harm_details.path,
      visibleWhen: riskOfSexualHarmConfirmed,
    }),
  },
})

const emotionalIntimacy = question({
  content: {
    code: Question.thinking_behaviours_attitudes_emotional_intimacy,
    format: QuestionFormat.RADIO,
    text: contentFor('question.thinking_behaviours_attitudes_emotional_intimacy.text', CaseData.Forename),
    hint: contentFor('question.thinking_behaviours_attitudes_emotional_intimacy.hint'),
    options: [
      {
        value: CommonOption.no,
        text: contentFor('question.thinking_behaviours_attitudes_emotional_intimacy.option.NO.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_emotional_intimacy.option.NO.hint'),
      },
      {
        value: Option.sometimes,
        text: contentFor('question.thinking_behaviours_attitudes_emotional_intimacy.option.SOMETIMES.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_emotional_intimacy.option.SOMETIMES.hint'),
      },
      {
        value: CommonOption.yes,
        text: contentFor('question.thinking_behaviours_attitudes_emotional_intimacy.option.YES.text'),
        hint: contentFor('question.thinking_behaviours_attitudes_emotional_intimacy.option.YES.hint'),
      },
      { value: CommonOption.unknown, text: commonContentFor('option.UNKNOWN') },
    ],
    validationMessage: contentFor('question.thinking_behaviours_attitudes_emotional_intimacy.validation'),
  },
  displayModes: {
    field: radioField(),
    summaryRow: itemisedSummaryRow({
      changeHref: Step.thinking_behaviours_attitudes_risk_of_sexual_harm_details.path,
      visibleWhen: riskOfSexualHarmConfirmed,
    }),
  },
})

const strengthsOrProtectiveFactors = question({
  content: {
    code: Question.thinking_behaviours_attitudes_practitioner_analysis_strengths_or_protective_factors,
    format: QuestionFormat.RADIO,
    text: contentFor(
      'question.thinking_behaviours_attitudes_practitioner_analysis_strengths_or_protective_factors.text',
      CaseData.ForenamePossessive,
    ),
    hint: contentFor(
      'question.thinking_behaviours_attitudes_practitioner_analysis_strengths_or_protective_factors.hint',
    ),
    options: yesNo({
      yes: requiredDetails({
        code: Question.thinking_behaviours_attitudes_practitioner_analysis_strengths_or_protective_factors_yes_details,
        validationMessage: contentFor(
          'question.thinking_behaviours_attitudes_practitioner_analysis_strengths_or_protective_factors_yes_details.validation',
        ),
        maxLength: CharacterLimit.c1425,
      }),
      no: optionalDetails({
        code: Question.thinking_behaviours_attitudes_practitioner_analysis_strengths_or_protective_factors_no_details,
        maxLength: CharacterLimit.c1425,
      }),
    }),
    validationMessage: contentFor(
      'question.thinking_behaviours_attitudes_practitioner_analysis_strengths_or_protective_factors.validation',
    ),
  },
  displayModes: {
    field: radioField(),
    summaryRow: itemisedSummaryRow({
      changeHref: Step.thinking_behaviours_attitudes_summary.path,
    }),
  },
})

const linkedToSeriousHarm = question({
  content: {
    code: Question.thinking_behaviours_attitudes_practitioner_analysis_risk_of_serious_harm,
    format: QuestionFormat.RADIO,
    text: contentFor(
      'question.thinking_behaviours_attitudes_practitioner_analysis_risk_of_serious_harm.text',
      CaseData.ForenamePossessive,
    ),
    options: yesNo({
      yes: requiredDetails({
        code: Question.thinking_behaviours_attitudes_practitioner_analysis_risk_of_serious_harm_yes_details,
        validationMessage: contentFor(
          'question.thinking_behaviours_attitudes_practitioner_analysis_risk_of_serious_harm_yes_details.validation',
        ),
        maxLength: CharacterLimit.c1425,
      }),
      no: optionalDetails({
        code: Question.thinking_behaviours_attitudes_practitioner_analysis_risk_of_serious_harm_no_details,
        maxLength: CharacterLimit.c1425,
      }),
    }),
    validationMessage: contentFor(
      'question.thinking_behaviours_attitudes_practitioner_analysis_risk_of_serious_harm.validation',
    ),
  },
  displayModes: {
    field: radioField(),
    summaryRow: itemisedSummaryRow({
      changeHref: Step.thinking_behaviours_attitudes_summary.path,
    }),
  },
})

const linkedToReoffending = question({
  content: {
    code: Question.thinking_behaviours_attitudes_practitioner_analysis_risk_of_reoffending,
    format: QuestionFormat.RADIO,
    text: contentFor(
      'question.thinking_behaviours_attitudes_practitioner_analysis_risk_of_reoffending.text',
      CaseData.ForenamePossessive,
    ),
    options: yesNo({
      yes: requiredDetails({
        code: Question.thinking_behaviours_attitudes_practitioner_analysis_risk_of_reoffending_yes_details,
        validationMessage: contentFor(
          'question.thinking_behaviours_attitudes_practitioner_analysis_risk_of_reoffending_yes_details.validation',
        ),
        maxLength: CharacterLimit.c1000,
      }),
      no: optionalDetails({
        code: Question.thinking_behaviours_attitudes_practitioner_analysis_risk_of_reoffending_no_details,
        maxLength: CharacterLimit.c1000,
      }),
    }),
    validationMessage: contentFor(
      'question.thinking_behaviours_attitudes_practitioner_analysis_risk_of_reoffending.validation',
    ),
  },
  displayModes: {
    field: radioField(),
    summaryRow: itemisedSummaryRow({
      changeHref: Step.thinking_behaviours_attitudes_summary.path,
    }),
  },
})

export const thinkingBehavioursAttitudesSection = {
  code: Section.thinking_behaviours_and_attitudes.code,
  questions: {
    consequences,
    stableBehaviour,
    offendingActivities,
    peerPressure,
    knownAssociates,
    problemSolving,
    peoplesViews,
    manipulativePredatoryBehaviour,
    temperManagement,
    violenceControllingBehaviour,
    impulsiveBehaviour,
    hostileOrientation,
    supervision,
    criminalBehaviour,
    changes,
    riskSexualHarm,
    sexualPreoccupation,
    offenceRelatedSexualInterest,
    emotionalIntimacy,
  },
  practitionerAnalysis: {
    strengthsOrProtectiveFactors,
    linkedToSeriousHarm,
    linkedToReoffending,
  },
}
