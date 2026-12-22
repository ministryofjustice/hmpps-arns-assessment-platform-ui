import { and, Answer, Condition, not, or, when } from '@ministryofjustice/hmpps-forge/core/authoring'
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
import { itemisedSummaryRow, optionalDetails, requiredDetails, yesNo } from '../../constants/questionContent'
import { CharacterLimit } from '../../../../constants/characterLimit'
import { CaseData } from '../../../../constants/common'
import { isSanAssessmentCustody } from '../../guards'

const drankAlcohol = Answer(Question.alcohol_current_issues).not.match(Condition.Equals(Option.has_never_drank))
export const someOrSignificantIssues = or(
  Answer(Question.alcohol_current_issues).match(Condition.Equals(Option.some_problems)),
  Answer(Question.alcohol_current_issues).match(Condition.Equals(Option.significant)),
)

const custodySomeOrSignificantIssues = and(someOrSignificantIssues, isSanAssessmentCustody)
const communitySomeOrSignificantIssues = and(someOrSignificantIssues, not(isSanAssessmentCustody))

export const noCurrentIssues = Answer(Question.alcohol_current_issues).match(
  Condition.Equals(Option.no_current_problems),
)
export const noPastIssues = Answer(Question.alcohol_past_issues).match(Condition.Equals(CommonOption.no))
export const noAlcoholIssues = or(not(drankAlcohol), and(noCurrentIssues, noPastIssues))

const currentIssues = question({
  content: {
    code: Question.alcohol_current_issues,
    format: QuestionFormat.RADIO,
    text: contentFor('question.alcohol_current_issues.text', CaseData.Forename),
    hint: contentFor('question.alcohol_current_issues.hint'),
    options: [
      {
        value: Option.significant,
        text: contentFor('question.alcohol_current_issues.option.SIGNIFICANT'),
      },
      {
        value: Option.some_problems,
        text: contentFor('question.alcohol_current_issues.option.SOME_PROBLEMS'),
      },
      {
        value: Option.no_current_problems,
        text: contentFor('question.alcohol_current_issues.option.NO_CURRENT_PROBLEMS'),
      },
      {
        value: Option.has_never_drank,
        text: contentFor('question.alcohol_current_issues.option.HAS_NEVER_DRANK'),
      },
    ],
    validationMessage: contentFor('question.alcohol_current_issues.validation'),
  },
  displayModes: {
    field: radioField({ legendClasses: 'govuk-fieldset__legend--l' }),
    summaryRow: itemisedSummaryRow({
      changeHref: Step.alcohol_use_current_issues.path,
    }),
  },
})

const evidenceOfExcessDrinking = question({
  content: {
    code: Question.community_alcohol_evidence_of_excess_drinking,
    format: QuestionFormat.RADIO,
    text: contentFor(`question.community_alcohol_evidence_of_excess_drinking.text`, CaseData.Forename),
    options: [
      {
        value: Option.no_evidence,
        text: contentFor('question.community_alcohol_evidence_of_excess_drinking.option.NO_EVIDENCE'),
      },
      {
        value: Option.yes_with_some_evidence,
        text: contentFor('question.community_alcohol_evidence_of_excess_drinking.option.YES_WITH_SOME_EVIDENCE.text'),
        hint: contentFor('question.community_alcohol_evidence_of_excess_drinking.option.YES_WITH_SOME_EVIDENCE.hint'),
      },
      {
        value: Option.yes_with_evidence,
        text: contentFor('question.community_alcohol_evidence_of_excess_drinking.option.YES_WITH_EVIDENCE.text'),
        hint: contentFor('question.community_alcohol_evidence_of_excess_drinking.option.YES_WITH_EVIDENCE.hint'),
      },
    ],
    validationMessage: contentFor('question.community_alcohol_evidence_of_excess_drinking.validation'),
  },
  displayModes: {
    field: radioField({
      dependentWhen: communitySomeOrSignificantIssues,
      visibleWhen: communitySomeOrSignificantIssues,
    }),
    summaryRow: itemisedSummaryRow({
      changeHref: Step.alcohol_use_excessive_drinking_past_issues.path,
      visibleWhen: communitySomeOrSignificantIssues,
    }),
  },
})

const custodyEvidenceOfExcessDrinking = question({
  content: {
    code: Question.custody_alcohol_evidence_of_excess_drinking,
    format: QuestionFormat.RADIO,
    text: contentFor(`question.custody_alcohol_evidence_of_excess_drinking.text`, CaseData.Forename),
    options: [
      {
        value: Option.no_evidence,
        text: contentFor('question.custody_alcohol_evidence_of_excess_drinking.option.NO_EVIDENCE'),
      },
      {
        value: Option.yes_with_some_evidence,
        text: contentFor('question.custody_alcohol_evidence_of_excess_drinking.option.YES_WITH_SOME_EVIDENCE.text'),
        hint: contentFor('question.custody_alcohol_evidence_of_excess_drinking.option.YES_WITH_SOME_EVIDENCE.hint'),
      },
      {
        value: Option.yes_with_evidence,
        text: contentFor('question.custody_alcohol_evidence_of_excess_drinking.option.YES_WITH_EVIDENCE.text'),
        hint: contentFor('question.custody_alcohol_evidence_of_excess_drinking.option.YES_WITH_EVIDENCE.hint'),
      },
    ],
    validationMessage: contentFor('question.custody_alcohol_evidence_of_excess_drinking.validation'),
  },
  displayModes: {
    field: radioField({
      dependentWhen: custodySomeOrSignificantIssues,
      visibleWhen: custodySomeOrSignificantIssues,
    }),
    summaryRow: itemisedSummaryRow({
      changeHref: Step.alcohol_use_excessive_drinking_past_issues.path,
      visibleWhen: custodySomeOrSignificantIssues,
    }),
  },
})

const pastIssues = question({
  content: {
    code: Question.alcohol_past_issues,
    format: QuestionFormat.RADIO,
    text: contentFor('question.alcohol_past_issues.text', CaseData.Forename),
    options: [
      {
        value: CommonOption.yes,
        text: commonContentFor('option.YES'),
        reveals: optionalDetails({
          code: Question.alcohol_past_issues_yes_details,
        }),
      },
      { value: CommonOption.no, text: commonContentFor('option.NO') },
    ],
    validationMessage: contentFor('question.alcohol_past_issues.validation'),
  },
  displayModes: {
    field: radioField({
      legendClasses: when(someOrSignificantIssues)
        .then('govuk-fieldset__legend--m')
        .else('govuk-fieldset__legend--l'),
    }),
    summaryRow: itemisedSummaryRow({
      changeHref: Step.alcohol_use_excessive_drinking_past_issues.path,
      visibleWhen: drankAlcohol,
    }),
  },
})

const stoppedOrReducedPast = question({
  content: {
    code: Question.alcohol_stopped_or_reduced_past,
    format: QuestionFormat.RADIO,
    text: contentFor('question.alcohol_stopped_or_reduced_past.text', CaseData.Forename),
    hint: contentFor('question.alcohol_stopped_or_reduced_past.hint'),
    options: [
      {
        value: CommonOption.yes,
        text: commonContentFor('option.YES'),
        reveals: optionalDetails({
          code: Question.alcohol_stopped_or_reduced_past_yes_details,
        }),
      },
      { value: CommonOption.no, text: commonContentFor('option.NO') },
    ],
    validationMessage: contentFor('question.alcohol_stopped_or_reduced_past.validation'),
  },
  displayModes: {
    field: radioField({
      legendClasses: 'govuk-fieldset__legend--l',
      dependentWhen: noCurrentIssues,
      visibleWhen: noCurrentIssues,
    }),
    summaryRow: itemisedSummaryRow({
      changeHref: Step.alcohol_use_stopped_or_reduced.path,
      visibleWhen: noCurrentIssues,
    }),
  },
})

const stoppedOrReduced = question({
  content: {
    code: Question.alcohol_stopped_or_reduced,
    format: QuestionFormat.RADIO,
    text: contentFor('question.alcohol_stopped_or_reduced.text', CaseData.Forename),
    hint: contentFor('question.alcohol_stopped_or_reduced.hint'),
    options: [
      {
        value: CommonOption.yes,
        text: commonContentFor('option.YES'),
        reveals: optionalDetails({
          code: Question.alcohol_stopped_or_reduced_yes_details,
        }),
      },
      { value: CommonOption.no, text: commonContentFor('option.NO') },
    ],
    validationMessage: contentFor('question.alcohol_stopped_or_reduced.validation'),
  },
  displayModes: {
    field: radioField({
      legendClasses: 'govuk-fieldset__legend--l',
      dependentWhen: someOrSignificantIssues,
      visibleWhen: someOrSignificantIssues,
    }),
    summaryRow: itemisedSummaryRow({
      changeHref: Step.alcohol_use_stopped_or_reduced.path,
      visibleWhen: someOrSignificantIssues,
    }),
  },
})

const changes = question({
  content: {
    code: Question.alcohol_use_changes,
    format: QuestionFormat.RADIO,
    text: contentFor('question.alcohol_use_changes.text', CaseData.Forename),
    hint: contentFor('question.alcohol_use_changes.hint', CaseData.Forename),
    options: [
      {
        value: CommonOption.made_changes,
        text: commonContentFor('option.MADE_CHANGES'),
        reveals: optionalDetails({ code: Question.alcohol_changes_made_changes_details }),
      },
      {
        value: CommonOption.making_changes,
        text: commonContentFor('option.MAKING_CHANGES'),
        reveals: optionalDetails({ code: Question.alcohol_changes_making_changes_details }),
      },
      {
        value: CommonOption.want_to_make_changes,
        text: commonContentFor('option.WANT_TO_MAKE_CHANGES'),
        reveals: optionalDetails({ code: Question.alcohol_changes_want_to_make_changes_details }),
      },
      {
        value: CommonOption.needs_help_to_make_changes,
        text: commonContentFor('option.NEEDS_HELP_TO_MAKE_CHANGES'),
        reveals: optionalDetails({ code: Question.alcohol_changes_needs_help_to_make_changes_details }),
      },
      {
        value: CommonOption.thinking_about_making_changes,
        text: commonContentFor('option.THINKING_ABOUT_MAKING_CHANGES'),
        reveals: optionalDetails({ code: Question.alcohol_changes_thinking_about_making_changes_details }),
      },
      {
        value: CommonOption.does_not_want_to_make_changes,
        text: commonContentFor('option.DOES_NOT_WANT_TO_MAKE_CHANGES'),
        reveals: optionalDetails({ code: Question.alcohol_changes_does_not_want_to_make_changes_details }),
      },
      {
        value: CommonOption.does_not_want_to_answer,
        text: commonContentFor('option.DOES_NOT_WANT_TO_ANSWER'),
        reveals: optionalDetails({ code: Question.alcohol_changes_does_not_want_to_answer_details }),
      },
      { divider: commonContentFor('or') },
      { value: CommonOption.not_present, text: commonContentFor('option.NOT_PRESENT', CaseData.Forename) },
      { value: CommonOption.not_applicable, text: commonContentFor('option.NOT_APPLICABLE') },
    ],
    validationMessage: contentFor('question.alcohol_use_changes.validation'),
  },
  displayModes: {
    field: radioField({ legendClasses: 'govuk-fieldset__legend--l' }),
    summaryRow: itemisedSummaryRow({
      changeHref: Step.alcohol_use_changes.path,
      visibleWhen: drankAlcohol,
    }),
  },
})

const strengthsOrProtectiveFactors = question({
  content: {
    code: Question.alcohol_use_practitioner_analysis_strengths_or_protective_factors,
    format: QuestionFormat.RADIO,
    text: contentFor(
      'question.alcohol_use_practitioner_analysis_strengths_or_protective_factors.text',
      CaseData.ForenamePossessive,
    ),
    hint: contentFor('question.alcohol_use_practitioner_analysis_strengths_or_protective_factors.hint'),
    options: yesNo({
      yes: requiredDetails({
        code: Question.alcohol_use_practitioner_analysis_strengths_or_protective_factors_yes_details,
        validationMessage: contentFor(
          'question.alcohol_use_practitioner_analysis_strengths_or_protective_factors_yes_details.validation',
        ),
        maxLength: CharacterLimit.c1425,
      }),
      no: optionalDetails({
        code: Question.alcohol_use_practitioner_analysis_strengths_or_protective_factors_no_details,
        maxLength: CharacterLimit.c1425,
      }),
    }),
    validationMessage: contentFor(
      'question.alcohol_use_practitioner_analysis_strengths_or_protective_factors.validation',
    ),
  },
  displayModes: {
    field: radioField({
      dependentWhen: not(noAlcoholIssues),
      visibleWhen: not(noAlcoholIssues),
    }),
    summaryRow: itemisedSummaryRow({
      changeHref: Step.alcohol_use_summary.path,
      visibleWhen: not(noAlcoholIssues),
    }),
  },
})

const riskOfSeriousHarm = question({
  content: {
    code: Question.alcohol_use_practitioner_analysis_risk_of_serious_harm,
    format: QuestionFormat.RADIO,
    text: contentFor(
      'question.alcohol_use_practitioner_analysis_risk_of_serious_harm.text',
      CaseData.ForenamePossessive,
    ),
    options: yesNo({
      yes: requiredDetails({
        code: Question.alcohol_use_practitioner_analysis_risk_of_serious_harm_yes_details,
        validationMessage: contentFor(
          'question.alcohol_use_practitioner_analysis_risk_of_serious_harm_yes_details.validation',
        ),
        maxLength: CharacterLimit.c1425,
      }),
      no: optionalDetails({
        code: Question.alcohol_use_practitioner_analysis_risk_of_serious_harm_no_details,
        maxLength: CharacterLimit.c1425,
      }),
    }),
    validationMessage: contentFor('question.alcohol_use_practitioner_analysis_risk_of_serious_harm.validation'),
  },
  displayModes: {
    field: radioField({
      dependentWhen: not(noAlcoholIssues),
      visibleWhen: not(noAlcoholIssues),
    }),
    summaryRow: itemisedSummaryRow({
      changeHref: Step.alcohol_use_summary.path,
      visibleWhen: not(noAlcoholIssues),
    }),
  },
})

const riskOfReoffending = question({
  content: {
    code: Question.alcohol_use_practitioner_analysis_risk_of_reoffending,
    format: QuestionFormat.RADIO,
    text: contentFor(
      'question.alcohol_use_practitioner_analysis_risk_of_reoffending.text',
      CaseData.ForenamePossessive,
    ),
    options: yesNo({
      yes: requiredDetails({
        code: Question.alcohol_use_practitioner_analysis_risk_of_reoffending_yes_details,
        validationMessage: contentFor(
          'question.alcohol_use_practitioner_analysis_risk_of_reoffending_yes_details.validation',
        ),
        maxLength: CharacterLimit.c1000,
      }),
      no: optionalDetails({
        code: Question.alcohol_use_practitioner_analysis_risk_of_reoffending_no_details,
        maxLength: CharacterLimit.c1000,
      }),
    }),
    validationMessage: contentFor('question.alcohol_use_practitioner_analysis_risk_of_reoffending.validation'),
  },
  displayModes: {
    field: radioField({
      dependentWhen: not(noAlcoholIssues),
      visibleWhen: not(noAlcoholIssues),
    }),
    summaryRow: itemisedSummaryRow({
      changeHref: Step.alcohol_use_summary.path,
      visibleWhen: not(noAlcoholIssues),
    }),
  },
})

export const alcoholUseSection = {
  code: Section.alcohol_use.code,
  questions: {
    currentIssues,
    evidenceOfExcessDrinking,
    custodyEvidenceOfExcessDrinking,
    pastIssues,
    hasStoppedOrReduced: stoppedOrReducedPast,
    doesStopOrReduce: stoppedOrReduced,
    changes,
  },
  practitionerAnalysis: {
    strengthsOrProtectiveFactors,
    riskOfSeriousHarm,
    riskOfReoffending,
  },
}
