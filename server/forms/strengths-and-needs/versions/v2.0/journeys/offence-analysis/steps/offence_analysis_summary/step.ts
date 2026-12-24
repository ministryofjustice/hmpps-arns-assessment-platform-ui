import {
  and,
  Answer,
  Condition,
  Data,
  Post,
  redirect,
  step,
  submit,
  Transformer,
  validation,
} from '@ministryofjustice/hmpps-forge/core/authoring'
import { SanAuditEvent, StrengthsAndNeedsEffects } from '../../../../../../effects'
import { offenceAnalysisSummaryTab } from './fields'
import { Step } from '../../constants/step'
import { victimsCollection } from '../../constants/collections'
import { Section, SectionComplete } from '../../../../constants/section'
import { auditPageAction, auditPageView } from '../../../../audit'
import { summaryPageTitle } from '../../../../locales'
import { Question } from '../../constants/question'
import { Option } from '../../constants/option'
import { isUserSubmittedCondition, IsUserSubmitted } from '../../../../constants/userSubmitted'
import { autosaveSubmit } from '../../../../autosave'

export const offenceAnalysisSummaryStep = step({
  path: `/${Step.offence_analysis_summary.path}`,
  title: summaryPageTitle(Section.offence_analysis),
  blocks: [offenceAnalysisSummaryTab],
  onAccess: [
    auditPageView(SanAuditEvent.VIEW_SECTION_SUMMARY, Section.offence_analysis, Step.offence_analysis_summary),
  ],
  validWhen: [
    validation({
      condition: isUserSubmittedCondition(Step.offence_analysis_summary.code),
      message: 'This step is not user submitted',
    }),
  ],
  onSubmission: [
    autosaveSubmit(Step.offence_analysis_summary.code, Section.offence_analysis),
    submit({
      when: Post('action').match(Condition.Equals('save')),
      validate: true,
      onAlways: {
        effects: [StrengthsAndNeedsEffects.setUserSubmitted(Step.offence_analysis_summary.code)],
      },
      onValid: {
        effects: [
          StrengthsAndNeedsEffects.saveCurrentStepAnswers(),
          StrengthsAndNeedsEffects.setSectionProgressV2(Section.offence_analysis, SectionComplete.yes),
          StrengthsAndNeedsEffects.commitPendingCommands(),
          auditPageAction(SanAuditEvent.MARK_SECTION_COMPLETE, Section.offence_analysis, Step.offence_analysis_summary),
        ],
        next: [redirect({ goto: `${Step.offence_analysis_summary.path}#practitioner-analysis` })],
      },
      onInvalid: {
        effects: [
          StrengthsAndNeedsEffects.saveCurrentStepAnswers(false),
          StrengthsAndNeedsEffects.setSectionProgressV2(Section.offence_analysis, SectionComplete.no),
          StrengthsAndNeedsEffects.commitPendingCommands(),
          auditPageAction(SanAuditEvent.SAVE_QUESTION_PAGE, Section.offence_analysis, Step.offence_analysis_summary),
        ],
      },
    }),
    submit({
      when: Post('delete').match(Condition.IsRequired()),
      validate: false,
      onValid: {
        effects: [
          StrengthsAndNeedsEffects.removeItemFromCollection(victimsCollection, Post('delete')),
          StrengthsAndNeedsEffects.setUserSubmitted(Step.offence_analysis_summary.code, IsUserSubmitted.false),
          StrengthsAndNeedsEffects.setSectionProgressV2(Section.offence_analysis, SectionComplete.no),
          StrengthsAndNeedsEffects.commitPendingCommands(),
        ],
        next: [
          redirect({
            when: and(
              Answer(Question.offence_analysis_who_was_the_victim).match(
                Condition.Array.Contains(Option.one_or_more_person),
              ),
              Data(victimsCollection.name)
                .pipe(Transformer.Array.Length())
                .match(Condition.Number.GreaterThan(1)),
            ),
            goto: Step.offence_analysis_victim_summary.path,
          }),
          redirect({
            when: Answer(Question.offence_analysis_who_was_the_victim).match(
              Condition.Array.Contains(Option.one_or_more_person),
            ),
            goto: Step.offence_analysis_victim.path,
          }),
        ],
      },
    }),
  ],
})
