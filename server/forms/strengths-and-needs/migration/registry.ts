import { SanMigration } from './sanMigration'
import { Section, SectionComplete } from '../versions/v2.0/constants/section'
import { migrateAnswers } from './migrationUtils'

/**
 * Every SAN migration, one per hop between consecutive form versions.
 *
 * Like formConfigRegistry, this stays clear of the journey and effects module
 * graph so effects can read it without a circular import.
 */
export const v1ToV2Migration: SanMigration = {
  from: 'v1.0',
  to: 'v2.0',
  migrate: ({ answers, properties }) => ({
    answers: { ...migrateAnswers(answers) },
    properties: {
      ...properties,
      [Section.accommodation.statusKey]: SectionComplete.no,
      [Section.employment_and_education.statusKey]: SectionComplete.no,
      [Section.finance.statusKey]: SectionComplete.no,
      [Section.drug_use.statusKey]: SectionComplete.no,
      [Section.alcohol_use.statusKey]: SectionComplete.no,
      [Section.health_and_wellbeing.statusKey]: SectionComplete.no,
      [Section.personal_relationships_and_community.statusKey]: SectionComplete.no,
      [Section.thinking_behaviours_and_attitudes.statusKey]: SectionComplete.no,
      [Section.offence_analysis.statusKey]: SectionComplete.no,
    },
  }),
}

export const sanMigrations: SanMigration[] = [v1ToV2Migration]
