import {
  Answer,
  Condition,
  Post,
  redirect,
  step,
  submit,
  validation,
} from '@ministryofjustice/hmpps-forge/core/authoring'
import { Step } from '../../constants/step'
import { saveButton } from '../../../../constants/buttons'
import { StrengthsAndNeedsEffects } from '../../../../../../effects'
import { Section, SectionComplete } from '../../../../constants/section'
import { sectionTitleClassV2 } from '../../../../constants/formVersion'
import { personalRelationshipsCommunitySection } from '../../section'
import { sectionPageTitle } from '../../../../locales'
import { auditPageAction, auditPageView, SanAuditEvent } from '../../../../audit'
import { autosaveSubmit } from '../../../../autosave'
import { isUserSubmittedCondition, IsUserSubmitted } from '../../../../constants/userSubmitted'
import { Question } from '../../constants/question'
import { Option } from '../../constants/option'

export const personalRelationshipsChildrenInformationStep = step({
  path: `/${Step.personal_relationships_children_information.path}`,
  title: sectionPageTitle(Section.personal_relationships_and_community),
  reachability: { entryWhen: true },
  view: {
    locals: {
      sectionTitleClass: sectionTitleClassV2,
    },
  },
  blocks: [personalRelationshipsCommunitySection.questions.childrenDetails.displayModes.field, saveButton],
  onAccess: [
    auditPageView(
      SanAuditEvent.VIEW_QUESTION_PAGE,
      Section.personal_relationships_and_community,
      Step.personal_relationships_children_information,
    ),
  ],
  validWhen: [
    validation({
      condition: isUserSubmittedCondition(Step.personal_relationships_children_information.code),
      message: 'This step is not user submitted',
    }),
  ],
  onSubmission: [
    autosaveSubmit(Step.personal_relationships_children_information.code, Section.personal_relationships_and_community),
    submit({
      when: Post('action').match(Condition.Equals('save')),
      validate: true,
      onAlways: {
        effects: [StrengthsAndNeedsEffects.setUserSubmitted(Step.personal_relationships_children_information.code)],
      },
      onValid: {
        effects: [
          // Partner status is independent of the children answers, so keep its OASys prefill.
          StrengthsAndNeedsEffects.saveCurrentStepAnswers(true, false, [
            Question.personal_relationships_community_relationship_status,
          ]),
          StrengthsAndNeedsEffects.setSectionProgressV2(
            Section.personal_relationships_and_community,
            SectionComplete.no,
          ),
          StrengthsAndNeedsEffects.setUserSubmitted(
            Step.personal_relationships_community_summary.code,
            IsUserSubmitted.false,
          ),
          StrengthsAndNeedsEffects.commitPendingCommands(),
          auditPageAction(
            SanAuditEvent.SAVE_QUESTION_PAGE,
            Section.personal_relationships_and_community,
            Step.personal_relationships_children_information,
          ),
        ],
        next: [
          redirect({
            when: Answer(Question.community_personal_relationships_community_children_details).match(
              Condition.Array.Contains(Option.no_children),
            ),
            goto: Step.personal_relationships_community.path,
          }),
          redirect({ goto: Step.personal_relationships_any_parenting_responsibilities.path }),
        ],
      },
      onInvalid: {
        effects: [
          StrengthsAndNeedsEffects.saveCurrentStepAnswers(false),
          StrengthsAndNeedsEffects.setSectionProgressV2(
            Section.personal_relationships_and_community,
            SectionComplete.no,
          ),
          StrengthsAndNeedsEffects.setUserSubmitted(
            Step.personal_relationships_community_summary.code,
            IsUserSubmitted.false,
          ),
          StrengthsAndNeedsEffects.commitPendingCommands(),
          auditPageAction(
            SanAuditEvent.SAVE_QUESTION_PAGE,
            Section.personal_relationships_and_community,
            Step.personal_relationships_children_information,
          ),
        ],
      },
    }),
  ],
})
