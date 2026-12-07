import { migrateAnswers, shouldMigrate } from './migrationUtils'
import { Question as AccommodationQuestion } from '../versions/v2.0/journeys/accommodation/constants/question'
import { Question as HealthQuestion } from '../versions/v2.0/journeys/health-wellbeing/constants/question'
import { Question as PersonalRelationshipsQuestion } from '../versions/v2.0/journeys/personal-relationships-and-community/constants/question'
import { Question as ThinkingBehavioursQuestion } from '../versions/v2.0/journeys/thinking-behaviours-and-attitudes/constants/question'
import { Question as EmploymentQuestion } from '../versions/v2.0/journeys/employment-and-education/constants/question'
import { Question as FinanceQuestion } from '../versions/v2.0/journeys/finance/constants/question'
import { Question as OffenceQuestion } from '../versions/v2.0/journeys/offence-analysis/constants/question'
import { Option as FinanceOption } from '../versions/v2.0/journeys/finance/constants/option'
import { Option as AccommodationOption } from '../versions/v2.0/journeys/accommodation/constants/option'
import { Option as AlcoholOption } from '../versions/v2.0/journeys/alcohol-use/constants/option'
import { Option as HealthOption } from '../versions/v2.0/journeys/health-wellbeing/constants/option'
import { Option as ThinkingBehavioursOption } from '../versions/v2.0/journeys/thinking-behaviours-and-attitudes/constants/option'
import { Option as EmploymentOption } from '../versions/v2.0/journeys/employment-and-education/constants/option'
import { Option as PersonalRelationshipsOption } from '../versions/v2.0/journeys/personal-relationships-and-community/constants/option'
import { Question as AlcoholQuestion } from '../versions/v2.0/journeys/alcohol-use/constants/question'
import { Question as DrugUseQuestion } from '../versions/v2.0/journeys/drug-use/constants/question'
import { Option as DrugUseOption } from '../versions/v2.0/journeys/drug-use/constants/option'
import { CommonOption } from '../versions/v2.0/constants/commonOption'
import { v1Answers } from '../../../testutils/sanV2TestAnswers'

describe('Migration utils', () => {
  describe('Should migrate version check', () => {
    it('should return true if maxUpliftVersion is newer than current form version', () => {
      // Arrange
      const maxUpliftVersion = 'v2.0'
      const formVersion = 'v1.0'

      // Act
      const result: boolean = shouldMigrate(maxUpliftVersion, formVersion)

      // Assert
      expect(result).toBeTruthy()
    })
    it('should return false if maxUpliftVersion is older than current formVersion', () => {
      // Arrange
      const maxUpliftVersion = 'v1.0'
      const formVersion = 'v2.0'

      // Act
      const result: boolean = shouldMigrate(maxUpliftVersion, formVersion)

      // Assert
      expect(result).toBeFalsy()
    })
    it('should return false if maxUpliftVersion is equal current formVersion', () => {
      // Arrange
      const maxUpliftVersion = 'v1.0'
      const formVersion = 'v1.0'

      // Act
      const result: boolean = shouldMigrate(maxUpliftVersion, formVersion)

      // Assert
      expect(result).toBeFalsy()
    })
  })
  describe('Migrate answers', () => {
    it('Should migrate v1 answers to v2', () => {
      // Arrange

      const expectedResults: Record<string, any> = {
        // Accommodation
        [AccommodationQuestion.accommodation_changes]: CommonOption.making_changes,
        [AccommodationQuestion.accommodation_changes_making_changes_details]:
          'actively making changings — free text answer.',
        [AccommodationQuestion.accommodation_practitioner_analysis_risk_of_reoffending]: CommonOption.yes,
        [AccommodationQuestion.accommodation_practitioner_analysis_risk_of_reoffending_yes_details]:
          'reoffending risk — free text answer.',
        [AccommodationQuestion.accommodation_practitioner_analysis_risk_of_serious_harm]: CommonOption.no,
        [AccommodationQuestion.accommodation_practitioner_analysis_risk_of_serious_harm_no_details]:
          'no serious harm — free text answer.',
        [AccommodationQuestion.accommodation_practitioner_analysis_strengths_or_protective_factors]: CommonOption.yes,
        [AccommodationQuestion.accommodation_practitioner_analysis_strengths_or_protective_factors_yes_details]:
          'reoffending risk — free text answer.',
        [AccommodationQuestion.community_current_accommodation]: CommonOption.yes,
        [AccommodationQuestion.community_current_accommodation_settled]: CommonOption.yes,
        [AccommodationQuestion.community_suitable_housing]: CommonOption.no,
        [AccommodationQuestion.community_suitable_housing_concerns]: [
          AccommodationOption.facilities,
          AccommodationOption.overcrowding,
          CommonOption.other,
        ],
        [AccommodationQuestion.community_suitable_housing_concerns_other_details]:
          'housing concerns other — free text answer.',
        [AccommodationQuestion.community_suitable_housing_location]: CommonOption.no,
        [AccommodationQuestion.community_suitable_housing_location_concerns]: [
          AccommodationOption.criminal_associates,
          AccommodationOption.victimisation,
          CommonOption.other,
        ],
        [AccommodationQuestion.community_suitable_housing_location_concerns_other_details]:
          'location concerns other — free text answer.',

        // Employment and education
        [EmploymentQuestion.community_employment_history]: EmploymentOption.stable,
        [EmploymentQuestion.community_employment_history_stable_details]:
          'Stable employment details — free text answer.',
        [EmploymentQuestion.community_employment_other_responsibilities]: [
          EmploymentOption.carer,
          EmploymentOption.child,
          CommonOption.other,
        ],
        [EmploymentQuestion.community_employment_other_responsibilities_carer_details]:
          'Carer responsibilities details — free text answer.',
        [EmploymentQuestion.community_employment_other_responsibilities_child_details]:
          'Child responsibilities details — free text answer.',
        [EmploymentQuestion.community_employment_other_responsibilities_other_details]:
          'Other responsibilities details — free text answer.',
        [EmploymentQuestion.community_employment_status]: EmploymentOption.employed_or_self_employed,
        [EmploymentQuestion.education_academic_professional_vocational_qualifications]: CommonOption.yes,
        [EmploymentQuestion.education_difficulties]: EmploymentOption.reading,
        [EmploymentQuestion.education_difficulties_reading_severity]: EmploymentOption.significant_difficulties,
        [EmploymentQuestion.education_transferable_skills]: CommonOption.yes,
        [EmploymentQuestion.education_transferable_skills_yes_details]:
          'Transferable skills details — free text answer.',
        [EmploymentQuestion.employment_education_changes]: CommonOption.made_changes,
        [EmploymentQuestion.employment_education_changes_made_changes_details]:
          'Made changes details — free text answer.',
        [EmploymentQuestion.employment_education_practitioner_analysis_risk_of_reoffending]: CommonOption.yes,
        [EmploymentQuestion.employment_education_practitioner_analysis_risk_of_reoffending_yes_details]:
          'education reoffending — free text answer.',
        [EmploymentQuestion.employment_education_practitioner_analysis_risk_of_serious_harm]: CommonOption.yes,
        [EmploymentQuestion.employment_education_practitioner_analysis_risk_of_serious_harm_yes_details]:
          'employment serious harm — free text answer.',
        [EmploymentQuestion.employment_education_practitioner_analysis_strengths_or_protective_factors]:
          CommonOption.no,
        [EmploymentQuestion.employment_education_practitioner_analysis_strengths_or_protective_factors_no_details]:
          'no education strengths — free text answer.',

        // Finance
        [FinanceQuestion.yes_type_of_debt]: [FinanceOption.debt_to_others, FinanceOption.formal_debt],
        [FinanceQuestion.yes_type_of_debt_debt_to_others_details]: 'debt to others — free text answer.',
        [FinanceQuestion.yes_type_of_debt_formal_debt_details]: 'formal debt — free text answer.',
        [FinanceQuestion.finance_changes]: CommonOption.thinking_about_making_changes,
        [FinanceQuestion.finance_changes_thinking_about_making_changes_details]:
          'thinking about it — free text answer.',
        [FinanceQuestion.finance_debt]: FinanceOption.yes_their_debt,
        [FinanceQuestion.community_finance_income]: [
          FinanceOption.employment,
          FinanceOption.family_or_friends,
          CommonOption.other,
        ],
        [FinanceQuestion.community_finance_income_other_details]: 'other income — free text answer.',
        [FinanceQuestion.finance_money_management]: FinanceOption.fairly_bad,
        [FinanceQuestion.finance_money_management_fairly_bad_details]: 'fairly bad with money — free text answer.',
        [FinanceQuestion.finance_practitioner_analysis_strengths_or_protective_factors]: CommonOption.no,
        [FinanceQuestion.finance_practitioner_analysis_strengths_or_protective_factors_no_details]:
          'no finance strengths — free text answer.',
        [FinanceQuestion.finance_practitioner_analysis_risk_of_reoffending]: CommonOption.no,
        [FinanceQuestion.finance_practitioner_analysis_risk_of_serious_harm]: CommonOption.no,

        // Drug use
        drug_last_used_cannabis: DrugUseOption.last_six,
        drug_last_used_cocaine: DrugUseOption.last_six,
        drug_last_used_heroin: DrugUseOption.more_than_six,
        drug_last_used_other_drug: DrugUseOption.last_six,
        [DrugUseQuestion.drug_use]: CommonOption.yes,
        [DrugUseQuestion.drug_use_changes]: CommonOption.making_changes,
        [DrugUseQuestion.drug_use_changes_making_changes_details]: 'making changes — free text answer.',
        [DrugUseQuestion.drug_use_practitioner_analysis_risk_of_reoffending]: CommonOption.yes,
        [DrugUseQuestion.drug_use_practitioner_analysis_risk_of_reoffending_yes_details]:
          'drug reoffending — free text answer.',
        [DrugUseQuestion.drug_use_practitioner_analysis_risk_of_serious_harm]: CommonOption.yes,
        [DrugUseQuestion.drug_use_practitioner_analysis_risk_of_serious_harm_yes_details]:
          'drug serious harm — free text answer.',
        [DrugUseQuestion.drug_use_practitioner_analysis_strengths_or_protective_factors]: CommonOption.yes,
        [DrugUseQuestion.drug_use_practitioner_analysis_strengths_or_protective_factors_yes_details]:
          'drug strengths — free text answer.',
        [DrugUseQuestion.drugs_anything_helped_stop_or_reduce_use]: CommonOption.yes,
        [DrugUseQuestion.drugs_anything_helped_stop_or_reduce_use_details]: 'in treatment — free text answer.',
        [DrugUseQuestion.drugs_injected]: [DrugUseOption.heroin, DrugUseOption.other_drug],
        [DrugUseQuestion.other_drug_name]: 'Ketamine',
        [DrugUseQuestion.select_misused_drugs]: ['CANNABIS', 'COCAINE', 'HEROIN', 'OTHER_DRUG'],
        drugs_injected_heroin: [DrugUseOption.more_than_six],
        drugs_injected_other_drug: [DrugUseOption.last_six, DrugUseOption.more_than_six],
        [DrugUseQuestion.drugs_motivated_to_stop_or_reduce_use]: DrugUseOption.partial_motivation,
        how_often_used_cannabis: DrugUseOption.daily,
        how_often_used_cannabis_details: 'cannabis frequency — free text answer.',
        how_often_used_cocaine: DrugUseOption.occasionally,
        how_often_used_heroin: DrugUseOption.monthly,
        how_often_used_heroin_details: 'heroin frequency — free text answer.',
        how_often_used_other_drug: DrugUseOption.weekly,

        // Alcohol
        [AlcoholQuestion.alcohol_current_issues]: AlcoholOption.significant,
        [AlcoholQuestion.community_alcohol_evidence_of_excess_drinking]: AlcoholOption.yes_with_evidence,
        [AlcoholQuestion.alcohol_past_issues]: CommonOption.yes,
        [AlcoholQuestion.alcohol_past_issues_yes_details]: 'past alcohol issues — free text answer.',
        [AlcoholQuestion.alcohol_stopped_or_reduced]: CommonOption.yes,
        [AlcoholQuestion.alcohol_stopped_or_reduced_past]: CommonOption.yes,
        [AlcoholQuestion.alcohol_stopped_or_reduced_past_yes_details]: 'has cut down before — free text answer.',
        [AlcoholQuestion.alcohol_stopped_or_reduced_yes_details]: 'has cut down before — free text answer.',
        [AlcoholQuestion.alcohol_use_changes]: CommonOption.does_not_want_to_make_changes,
        [AlcoholQuestion.alcohol_use_changes_does_not_want_to_make_changes_details]:
          'does not want to change — free text answer.',
        [AlcoholQuestion.alcohol_use_practitioner_analysis_risk_of_reoffending]: CommonOption.yes,
        [AlcoholQuestion.alcohol_use_practitioner_analysis_risk_of_reoffending_yes_details]:
          'alcohol reoffending — free text answer.',
        [AlcoholQuestion.alcohol_use_practitioner_analysis_risk_of_serious_harm]: CommonOption.yes,
        [AlcoholQuestion.alcohol_use_practitioner_analysis_risk_of_serious_harm_yes_details]:
          'alcohol serious harm — free text answer.',
        [AlcoholQuestion.alcohol_use_practitioner_analysis_strengths_or_protective_factors]: CommonOption.no,
        [AlcoholQuestion.alcohol_use_practitioner_analysis_strengths_or_protective_factors_no_details]:
          'no alcohol strengths — free text answer.',

        // Health and wellbeing
        [HealthQuestion.health_wellbeing_any_mental_health_conditions]: CommonOption.yes,
        [HealthQuestion.health_wellbeing_attempted_suicide_or_suicidal_thoughts]: CommonOption.yes,
        [HealthQuestion.health_wellbeing_attempted_suicide_or_suicidal_thoughts_yes_details]: 'suicidal thoughts',
        [HealthQuestion.health_wellbeing_attitude_towards_self]: HealthOption.some_negative_aspects,
        [HealthQuestion.health_wellbeing_changes]: CommonOption.made_changes,
        [HealthQuestion.health_wellbeing_changes_made_changes_details]: 'made changes',
        [HealthQuestion.health_wellbeing_coping_day_to_day_life]: HealthOption.yes_some_difficulties,
        [HealthQuestion.health_wellbeing_gambling]: HealthOption.yes_their_gambling,
        [HealthQuestion.health_wellbeing_gambling_yes_their_gambling_details]: 'their gambling',
        [HealthQuestion.health_wellbeing_learning_difficulties]: HealthOption.yes_some_difficulties,
        [HealthQuestion.health_wellbeing_learning_difficulties_yes_some_difficulties_details]: 'slight learning impact',
        [HealthQuestion.health_wellbeing_mental_health_condition]: HealthOption.yes_ongoing_severe,
        [HealthQuestion.health_wellbeing_mental_health_condition_yes_ongoing_severe_details]: 'severe mental health',
        [HealthQuestion.health_wellbeing_physical_health_condition]: CommonOption.yes,
        [HealthQuestion.health_wellbeing_physical_health_condition_yes_details]: 'health conditions',
        [HealthQuestion.health_wellbeing_psychiatric_treatment]: HealthOption.pending_treatment,
        [HealthQuestion.health_wellbeing_self_harmed]: CommonOption.yes,
        [HealthQuestion.health_wellbeing_self_harmed_yes_details]: 'self harm',
        [HealthQuestion.health_wellbeing_practitioner_analysis_strengths_or_protective_factors]: CommonOption.no,
        [HealthQuestion.health_wellbeing_practitioner_analysis_risk_of_reoffending]: CommonOption.no,
        [HealthQuestion.health_wellbeing_practitioner_analysis_risk_of_serious_harm]: CommonOption.no,

        // Personal relationships and community
        [PersonalRelationshipsQuestion.controlling_coercive_behaviour]: CommonOption.yes,
        [PersonalRelationshipsQuestion.controlling_coercive_behaviour_yes_details]:
          'coercive behaviour — free text answer.',
        [PersonalRelationshipsQuestion.community_personal_relationships_community_children_details]:
          PersonalRelationshipsOption.yes_children_not_living_with_pop,
        [PersonalRelationshipsQuestion.community_personal_relationships_community_children_details_yes_children_not_living_with_details]:
          'children not living with them — free text answer.',
        [PersonalRelationshipsQuestion.community_personal_relationships_community_manage_parental_responsibilities]:
          PersonalRelationshipsOption.sometimes,
        [PersonalRelationshipsQuestion.community_personal_relationships_community_manage_parental_responsibilities_sometimes_details]:
          'sometimes parental — free text answer.',
        [PersonalRelationshipsQuestion.community_personal_relationships_community_parental_responsibilities]:
          CommonOption.yes,
        [PersonalRelationshipsQuestion.evidence_of_strangulation]: CommonOption.yes,
        [PersonalRelationshipsQuestion.evidence_of_strangulation_yes_details]:
          'strangulation evidence — free text answer.',
        [PersonalRelationshipsQuestion.offence_analysis_perpetrator_of_domestic_abuse_victim]:
          PersonalRelationshipsOption.intimate_partner,
        [PersonalRelationshipsQuestion.offence_analysis_perpetrator_of_domestic_abuse_victim_intimate_partner_details]:
          'against intimate partner — free text answer.',
        [PersonalRelationshipsQuestion.offence_analysis_victim_of_domestic_abuse]: CommonOption.yes,
        [PersonalRelationshipsQuestion.offence_analysis_victim_of_domestic_abuse_intimate_partner_details]:
          'by intimate partner — free text answer.',
        [PersonalRelationshipsQuestion.offence_analysis_victim_of_domestic_abuse_who_committed_abuse]:
          PersonalRelationshipsOption.intimate_partner,
        [PersonalRelationshipsQuestion.personal_relationships_community_changes]: CommonOption.does_not_want_to_answer,
        [PersonalRelationshipsQuestion.personal_relationships_community_changes_does_not_want_to_answer_details]:
          'declined to answer — free text answer.',
        [PersonalRelationshipsQuestion.personal_relationships_community_childhood]:
          PersonalRelationshipsOption.negative_childhood,
        [PersonalRelationshipsQuestion.personal_relationships_community_childhood_behaviour]: CommonOption.yes,
        [PersonalRelationshipsQuestion.personal_relationships_community_childhood_behaviour_yes_details]:
          'childhood behaviour — free text answer.',
        [PersonalRelationshipsQuestion.personal_relationships_community_childhood_negative_childhood_details]:
          'childhood — free text answer.',
        [PersonalRelationshipsQuestion.personal_relationships_community_current_relationship]:
          PersonalRelationshipsOption.concerns_happy_relationship,
        [PersonalRelationshipsQuestion.personal_relationships_community_current_relationship_concerns_happy_relationship_details]:
          'happy but concerns — free text answer.',
        [PersonalRelationshipsQuestion.personal_relationships_community_family_relationship]:
          PersonalRelationshipsOption.mixed_relationship,
        [PersonalRelationshipsQuestion.personal_relationships_community_family_relationship_mixed_relationship_details]:
          'mixed family — free text answer.',
        [PersonalRelationshipsQuestion.personal_relationships_community_intimate_relationship]:
          PersonalRelationshipsOption.unstable_relationships,
        [PersonalRelationshipsQuestion.personal_relationships_community_intimate_relationship_unstable_relationships_details]:
          'unstable relationships — free text answer.',
        [PersonalRelationshipsQuestion.personal_relationships_community_practitioner_analysis_risk_of_reoffending]:
          CommonOption.no,
        [PersonalRelationshipsQuestion.personal_relationships_community_practitioner_analysis_risk_of_reoffending_no_details]:
          'no relationship reoffending — free text answer.',
        [PersonalRelationshipsQuestion.personal_relationships_community_practitioner_analysis_risk_of_serious_harm]:
          CommonOption.no,
        [PersonalRelationshipsQuestion.personal_relationships_community_practitioner_analysis_risk_of_serious_harm_no_details]:
          'no relationship serious harm — free text answer.',
        [PersonalRelationshipsQuestion.personal_relationships_community_practitioner_analysis_strengths_or_protective_factors]:
          CommonOption.yes,
        [PersonalRelationshipsQuestion.personal_relationships_community_practitioner_analysis_strengths_or_protective_factors_yes_details]:
          'relationship strengths — free text answer.',
        [PersonalRelationshipsQuestion.personal_relationships_community_relationship_status]:
          PersonalRelationshipsOption.in_relationship_living_together,
        [PersonalRelationshipsQuestion.personal_relationships_community_sense_of_belonging]:
          'belonging — free text answer.',

        // Thinking behaviours and attitudes
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_changes]: CommonOption.not_applicable,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_consequences]: ThinkingBehavioursOption.sometimes,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_criminal_behaviour]:
          ThinkingBehavioursOption.sometimes,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_emotional_intimacy]: CommonOption.unknown,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_hostile_orientation]: ThinkingBehavioursOption.some,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_impulsive_behaviour]: CommonOption.yes,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_manipulative_predatory_behaviour]:
          ThinkingBehavioursOption.some,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_offence_related_sexual_interest]:
          ThinkingBehavioursOption.some_offence_related_sexual_interest,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_offending_activities]:
          ThinkingBehavioursOption.yes_offending_activities,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_peer_pressure]: ThinkingBehavioursOption.some,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_peer_pressure_some_details]:
          'some peer pressure — free text answer.',
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_peoples_views]: ThinkingBehavioursOption.sometimes,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_practitioner_analysis_risk_of_reoffending]:
          CommonOption.yes,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_practitioner_analysis_risk_of_reoffending_yes_details]:
          'thinking reoffending — free text answer.',
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_practitioner_analysis_risk_of_serious_harm]:
          CommonOption.yes,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_practitioner_analysis_risk_of_serious_harm_yes_details]:
          'thinking serious harm — free text answer.',
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_practitioner_analysis_strengths_or_protective_factors]:
          CommonOption.yes,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_practitioner_analysis_strengths_or_protective_factors_yes_details]:
          'thinking strengths — free text answer.',
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_problem_solving]:
          ThinkingBehavioursOption.limited_problem_solving,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_risk_sexual_harm]: CommonOption.yes,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_sexual_preoccupation]:
          ThinkingBehavioursOption.sometimes,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_stable_behaviour]: CommonOption.no,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_supervision]:
          ThinkingBehavioursOption.unsure_supervision,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_temper_management]: CommonOption.no,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_violence_controlling_behaviour]:
          ThinkingBehavioursOption.sometimes,

        // Offence analysis
        [OffenceQuestion.offence_analysis_accept_responsibility]: 'NO',
        [OffenceQuestion.offence_analysis_description_of_offence]: 'e2e test',
        [OffenceQuestion.offence_analysis_elements]: ['ARSON'],
        [OffenceQuestion.offence_analysis_escalation]: 'NO',
        [OffenceQuestion.offence_analysis_how_many_involved]: 'NONE',
        [OffenceQuestion.offence_analysis_impact_on_victims]: 'NO',
        [OffenceQuestion.offence_analysis_motivations]: ['ADDICTIONS_OR_PERCEIVED_NEEDS'],
        [OffenceQuestion.offence_analysis_patterns_of_offending]: 'e2e test',
        [OffenceQuestion.offence_analysis_reason]: 'e2e test',
        [OffenceQuestion.offence_analysis_risk]: 'NO',
        [OffenceQuestion.offence_analysis_risk_no_details]: 'e2e test',
        [OffenceQuestion.offence_analysis_who_was_the_victim]: ['ONE_OR_MORE_PERSON'],
      }

      const answers: Record<string, string | string[]> = Object.fromEntries(
        v1Answers.map(answer => [answer.question, answer.value]),
      )

      // Act
      const result = migrateAnswers(answers)

      // Assert
      expect(result).toEqual(expectedResults)
    })
  })
})
