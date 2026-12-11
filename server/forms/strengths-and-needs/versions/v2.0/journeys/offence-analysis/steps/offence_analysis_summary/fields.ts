import { GovUKSummaryList, GovUKTabs } from '@ministryofjustice/hmpps-forge/govuk-components'
import { commonContentFor } from '../../../../locales'
import { offenceAnalysisSection } from '../../section'
import { questionsOf } from '../../../../steps/view-all-answers/sections'
import { victimCards } from '../offence-analysis-victim-summary/fields'
import { Section } from '../../../../constants/section'
import { practitionerAnalysisNotRequired } from '../../../../constants/content'
import { goToPractitionerAnalysisButton, markAsCompleteButton } from '../../../../constants/buttons'
import { Step } from '../../constants/step'

export const questions = questionsOf({
  section: Section.offence_analysis,
  config: offenceAnalysisSection,
})

export const offenceAnalysisSummary = GovUKSummaryList({
  rows: [
    offenceAnalysisSection.questions.indexOffenceDescription.displayModes.summaryRow,
    offenceAnalysisSection.questions.offenceElements.displayModes.summaryRow,
    offenceAnalysisSection.questions.whyOffenceHappened.displayModes.summaryRow,
    offenceAnalysisSection.questions.motivations.displayModes.summaryRow,
    offenceAnalysisSection.questions.offenceCommitedAgainst.displayModes.summaryRow,
    offenceAnalysisSection.questions.offenceAnalysisWhoWasTheOffenceCommittedAgainst.displayModes.summaryRow,
    offenceAnalysisSection.questions.offenceAnalysisLeader.displayModes.summaryRow,
    offenceAnalysisSection.questions.offenceImpactOnVictims.displayModes.summaryRow,
    offenceAnalysisSection.questions.offenceAnalysisAcceptResponsibility.displayModes.summaryRow,
    offenceAnalysisSection.questions.offenceAnalysisEscalation.displayModes.summaryRow,
    offenceAnalysisSection.questions.patternsOfOffending.displayModes.summaryRow,
    offenceAnalysisSection.questions.offenceAnalysisRisk.displayModes.summaryRow,
  ],
})

export const offenceAnalysisSummaryTab = GovUKTabs({
  id: 'summaries',
  items: [
    {
      id: 'summary',
      label: commonContentFor('summary'),
      panel: {
        blocks: [
          offenceAnalysisSummary,
          victimCards,
          goToPractitionerAnalysisButton(Step.offence_analysis_summary.path),
        ],
      },
    },
    {
      id: 'practitioner-analysis',
      label: commonContentFor('practitioner_analysis'),
      panel: {
        blocks: [practitionerAnalysisNotRequired(true), markAsCompleteButton],
      },
    },
  ],
})
