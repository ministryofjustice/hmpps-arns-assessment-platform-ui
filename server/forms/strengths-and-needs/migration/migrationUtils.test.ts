import { migrateAnswers, shouldMigrate } from './migrationUtils'
import { v1toV2Mappings } from './migrationMappings'
import { Question as AccommodationQuestion } from '../versions/v2.0/journeys/accommodation/constants/question'
import { Question as HealthQuestion } from '../versions/v2.0/journeys/health-wellbeing/constants/question'
import { Question as PersonalRelationshipsQuestion } from '../versions/v2.0/journeys/personal-relationships-and-community/constants/question'
import { Question as ThinkingBehavioursQuestion } from '../versions/v2.0/journeys/thinking-behaviours-and-attitudes/constants/question'
import { Question as EmploymentQuestion } from '../versions/v2.0/journeys/employment-and-education/constants/question'
import { Question as FinanceQuestion } from '../versions/v2.0/journeys/finance/constants/question'
import { Question as OffenceQuestion } from '../versions/v2.0/journeys/offence-analysis/constants/question'
import { Option as FinanceOption } from '../versions/v2.0/journeys/finance/constants/option'
import { Option as AlcoholOption } from '../versions/v2.0/journeys/alcohol-use/constants/option'
import { Option as HealthOption } from '../versions/v2.0/journeys/health-wellbeing/constants/option'
import { Option as OffenceOption } from '../versions/v2.0/journeys/offence-analysis/constants/option'
import { Option as ThinkingBehavioursOption } from '../versions/v2.0/journeys/thinking-behaviours-and-attitudes/constants/option'
import { Option as EmploymentOption } from '../versions/v2.0/journeys/employment-and-education/constants/option'
import { Option as PersonalRelationshipsOption } from '../versions/v2.0/journeys/personal-relationships-and-community/constants/option'
import { Question as AlcoholQuestion } from '../versions/v2.0/journeys/alcohol-use/constants/question'
import { Question as DrugUseQuestion } from '../versions/v2.0/journeys/drug-use/constants/question'
import { Option as DrugUseOption } from '../versions/v2.0/journeys/drug-use/constants/option'
import { CommonOption } from '../versions/v2.0/constants/commonOption'
import { customHandlerCases, v1Answers } from '../../../testutils/sanV2TestAnswers'
import { v1ToV2Migration } from './registry'
import { Properties } from '../../../interfaces/aap-api/dataModel'

describe('Migration utils', () => {
  describe('Should migrate version check', () => {
    const dateBeforeGoLiveDate = '2026-12-11T09:30:45.951Z'
    const dateAfterGoLiveDate = '2028-12-11T09:30:45.951Z'

    const oasysCreated: Properties = {
      OASYS_CREATED: {
        type: 'Single',
        value: dateAfterGoLiveDate,
      },
    }

    const oasysLinked: Properties = {
      OASYS_LINKED: {
        type: 'Single',
        value: dateAfterGoLiveDate,
      },
    }

    const pathwayChanged: Properties = {
      PATHWAY_CHANGED: {
        type: 'Single',
        value: dateAfterGoLiveDate,
      },
    }

    const allBeforeGoLiveDateProperties: Properties = {
      OASYS_CREATED: {
        type: 'Single',
        value: dateBeforeGoLiveDate,
      },
      OASYS_LINKED: {
        type: 'Single',
        value: dateBeforeGoLiveDate,
      },
      PATHWAY_CHANGED: {
        type: 'Single',
        value: dateBeforeGoLiveDate,
      },
    }

    const oneAfterGoLiveDateProperties: Properties = {
      OASYS_CREATED: {
        type: 'Single',
        value: dateAfterGoLiveDate,
      },
      OASYS_LINKED: {
        type: 'Single',
        value: dateBeforeGoLiveDate,
      },
      PATHWAY_CHANGED: {
        type: 'Single',
        value: dateBeforeGoLiveDate,
      },
    }

    test.each([
      {
        // No sanMigration
        sanMigration: undefined,
        properties: oneAfterGoLiveDateProperties,
        maxUpliftVersion: 'v2.0',
        formVersion: 'v1.0',
        expected: false,
      },
      {
        // No maxUpliftVersion, formVersion === latestVersion
        sanMigration: v1ToV2Migration,
        properties: oneAfterGoLiveDateProperties,
        maxUpliftVersion: undefined,
        formVersion: 'v2.0',
        expected: false,
      },
      {
        // No maxUpliftVersion, formVersion > latestVersion
        sanMigration: v1ToV2Migration,
        properties: oneAfterGoLiveDateProperties,
        maxUpliftVersion: undefined,
        formVersion: 'v3.0',
        expected: false,
      },
      {
        // maxUpliftVersion < formVersion
        sanMigration: v1ToV2Migration,
        properties: oneAfterGoLiveDateProperties,
        maxUpliftVersion: 'v1.0',
        formVersion: 'v2.0',
        expected: false,
      },
      {
        // maxUpliftVersion === formVersion
        sanMigration: v1ToV2Migration,
        properties: oneAfterGoLiveDateProperties,
        maxUpliftVersion: 'v1.0',
        formVersion: 'v1.0',
        expected: false,
      },
      {
        // all properties' dates < goLiveDate
        sanMigration: v1ToV2Migration,
        properties: allBeforeGoLiveDateProperties,
        maxUpliftVersion: 'v2.0',
        formVersion: 'v1.0',
        expected: false,
      },
      {
        // No properties
        sanMigration: v1ToV2Migration,
        properties: {},
        maxUpliftVersion: 'v2.0',
        formVersion: 'v1.0',
        expected: false,
      },
      {
        // oasysCreated >  goLiveDate but rest before goLiveDate
        sanMigration: v1ToV2Migration,
        properties: oneAfterGoLiveDateProperties,
        maxUpliftVersion: 'v2.0',
        formVersion: 'v1.0',
        expected: true,
      },
      {
        // oasysCreated > goLiveDate
        sanMigration: v1ToV2Migration,
        properties: oasysCreated,
        maxUpliftVersion: 'v2.0',
        formVersion: 'v1.0',
        expected: true,
      },
      {
        // oasysCreated > goLiveDate
        sanMigration: v1ToV2Migration,
        properties: oasysLinked,
        maxUpliftVersion: 'v2.0',
        formVersion: 'v1.0',
        expected: true,
      },
      {
        // oasysCreated > goLiveDate
        sanMigration: v1ToV2Migration,
        properties: pathwayChanged,
        maxUpliftVersion: 'v2.0',
        formVersion: 'v1.0',
        expected: true,
      },
    ])(
      'shouldMigrate(%j, %j, %s, %s) returns %s ',
      ({ sanMigration, properties, maxUpliftVersion, formVersion, expected }) => {
        // Act

        const result: boolean = shouldMigrate(sanMigration, properties, maxUpliftVersion, formVersion)

        // Assert
        expect(result).toEqual(expected)
      },
    )
  })
  describe('should handle custom cases', () => {
    test.each(
      Object.entries(customHandlerCases).flatMap(([field, cases]) =>
        cases.map(({ value, expected }) => ({
          input: { [field]: value },
          expected,
        })),
      ),
    )('Should migrate custom handler $input to $expected', ({ input, expected }) => {
      // Act
      const result = migrateAnswers(input)

      // Assert
      expect(result).toEqual(expected)
    })
  })
  describe('Migrate answers', () => {
    it('Should migrate v1 answers to v2', () => {
      // Arrange

      const expectedResults: Record<string, any> = {
        // Accommodation
        [AccommodationQuestion.accommodation_changes]: CommonOption.made_changes,
        [AccommodationQuestion.accommodation_practitioner_analysis_risk_of_reoffending]: CommonOption.yes,
        [AccommodationQuestion.accommodation_practitioner_analysis_risk_of_reoffending_yes_details]: 'e2e test',
        [AccommodationQuestion.accommodation_practitioner_analysis_risk_of_serious_harm]: CommonOption.yes,
        [AccommodationQuestion.accommodation_practitioner_analysis_risk_of_serious_harm_yes_details]: 'e2e test',
        [AccommodationQuestion.accommodation_practitioner_analysis_strengths_or_protective_factors]: CommonOption.yes,
        [AccommodationQuestion.accommodation_practitioner_analysis_strengths_or_protective_factors_yes_details]:
          'e2e test',
        [AccommodationQuestion.community_current_accommodation]: CommonOption.yes,
        [AccommodationQuestion.community_current_accommodation_settled]: CommonOption.yes,
        [AccommodationQuestion.community_suitable_housing]: CommonOption.yes,
        [AccommodationQuestion.community_suitable_housing_location]: CommonOption.yes,

        // Employment and education
        [EmploymentQuestion.community_employment_history]: EmploymentOption.stable,
        [EmploymentQuestion.community_employment_other_responsibilities]: [CommonOption.none],
        [EmploymentQuestion.community_employment_status]: EmploymentOption.employed_or_self_employed,
        [EmploymentQuestion.education_difficulties]: [CommonOption.none],
        [EmploymentQuestion.education_transferable_skills]: CommonOption.no,
        [EmploymentQuestion.employment_education_changes]: CommonOption.does_not_want_to_answer,
        [EmploymentQuestion.employment_education_practitioner_analysis_risk_of_reoffending]: CommonOption.yes,
        [EmploymentQuestion.employment_education_practitioner_analysis_risk_of_reoffending_yes_details]: 'e2e test',
        [EmploymentQuestion.employment_education_practitioner_analysis_risk_of_serious_harm]: CommonOption.yes,
        [EmploymentQuestion.employment_education_practitioner_analysis_risk_of_serious_harm_yes_details]: 'e2e test',
        [EmploymentQuestion.employment_education_practitioner_analysis_strengths_or_protective_factors]:
          CommonOption.yes,
        [EmploymentQuestion.employment_education_practitioner_analysis_strengths_or_protective_factors_yes_details]:
          'e2e test',

        // Finance
        [FinanceQuestion.finance_changes]: CommonOption.does_not_want_to_make_changes,
        [FinanceQuestion.finance_debt]: [CommonOption.unknown],
        [FinanceQuestion.community_finance_income]: [CommonOption.unknown],
        [FinanceQuestion.finance_money_management]: FinanceOption.bad,
        [FinanceQuestion.finance_practitioner_analysis_strengths_or_protective_factors]: CommonOption.no,
        [FinanceQuestion.finance_practitioner_analysis_risk_of_reoffending]: CommonOption.no,
        [FinanceQuestion.finance_practitioner_analysis_risk_of_serious_harm]: CommonOption.no,

        // Drug use
        drug_last_used_amphetamines: DrugUseOption.last_six,
        drug_last_used_other_drug: DrugUseOption.last_six,
        [DrugUseQuestion.drug_use]: CommonOption.yes,
        [DrugUseQuestion.drug_use_changes]: CommonOption.made_changes,
        [DrugUseQuestion.drug_use_practitioner_analysis_risk_of_reoffending]: CommonOption.no,
        [DrugUseQuestion.drug_use_practitioner_analysis_risk_of_serious_harm]: CommonOption.no,
        [DrugUseQuestion.drug_use_practitioner_analysis_strengths_or_protective_factors]: CommonOption.no,
        // was an optional text field in v1, now its a radio, if yes selected then textbox
        [DrugUseQuestion.drugs_anything_helped_stop_or_reduce_use]: CommonOption.yes,
        [DrugUseQuestion.drugs_anything_helped_stop_or_reduce_use_yes_details]: 'test',
        [DrugUseQuestion.drugs_injected]: [DrugUseOption.amphetamines, DrugUseOption.other_drug],
        [DrugUseQuestion.other_drug_name]: 'other',
        [DrugUseQuestion.select_misused_drugs]: [DrugUseOption.amphetamines, DrugUseOption.other_drug],
        drugs_injected_amphetamines: [DrugUseOption.last_six],
        drugs_injected_other_drug: [DrugUseOption.more_than_six],
        how_often_used_last_six_months_amphetamines: DrugUseOption.daily,
        how_often_used_last_six_months_amphetamines_details: 'test',
        how_often_used_last_six_months_other_drug: DrugUseOption.daily,
        how_often_used_last_six_months_other_drug_details: 'test',

        // Alcohol
        [AlcoholQuestion.community_alcohol_evidence_of_excess_drinking]: AlcoholOption.no_evidence,
        [AlcoholQuestion.alcohol_past_issues]: CommonOption.yes,
        [AlcoholQuestion.alcohol_past_issues_yes_details]: 'test',
        [AlcoholQuestion.alcohol_stopped_or_reduced]: CommonOption.yes,
        [AlcoholQuestion.alcohol_stopped_or_reduced_yes_details]: 'test',
        [AlcoholQuestion.alcohol_use_changes]: CommonOption.does_not_want_to_answer,
        [AlcoholQuestion.alcohol_changes_does_not_want_to_answer_details]: 'test',
        [AlcoholQuestion.alcohol_use_practitioner_analysis_risk_of_reoffending]: CommonOption.no,
        [AlcoholQuestion.alcohol_use_practitioner_analysis_risk_of_serious_harm]: CommonOption.no,
        [AlcoholQuestion.alcohol_use_practitioner_analysis_strengths_or_protective_factors]: CommonOption.no,

        // Health and wellbeing
        [HealthQuestion.health_wellbeing_attempted_suicide_or_suicidal_thoughts]: CommonOption.no,
        [HealthQuestion.health_wellbeing_attitude_towards_self]: HealthOption.negative,
        [HealthQuestion.health_wellbeing_changes]: CommonOption.thinking_about_making_changes,
        [HealthQuestion.health_wellbeing_coping_day_to_day_life]: CommonOption.no,
        [HealthQuestion.health_wellbeing_learning_difficulties]: CommonOption.no,
        [HealthQuestion.health_wellbeing_mental_health_condition]: CommonOption.no,
        [HealthQuestion.health_wellbeing_physical_health_condition]: CommonOption.no,
        [HealthQuestion.health_wellbeing_self_harmed]: CommonOption.no,
        [HealthQuestion.health_wellbeing_practitioner_analysis_strengths_or_protective_factors]: CommonOption.no,
        [HealthQuestion.health_wellbeing_practitioner_analysis_risk_of_reoffending]: CommonOption.no,
        [HealthQuestion.health_wellbeing_practitioner_analysis_risk_of_serious_harm]: CommonOption.no,

        // Personal relationships and community
        [PersonalRelationshipsQuestion.community_personal_relationships_community_children_details]: [
          PersonalRelationshipsOption.no_children,
        ],
        [PersonalRelationshipsQuestion.offence_analysis_victim_of_domestic_abuse]: CommonOption.no,
        [PersonalRelationshipsQuestion.personal_relationships_community_changes]:
          CommonOption.needs_help_to_make_changes,
        [PersonalRelationshipsQuestion.personal_relationships_community_childhood]:
          PersonalRelationshipsOption.negative_childhood,
        [PersonalRelationshipsQuestion.personal_relationships_community_childhood_behaviour]: CommonOption.no,
        [PersonalRelationshipsQuestion.personal_relationships_community_current_relationship]:
          PersonalRelationshipsOption.unhappy_relationship,
        [PersonalRelationshipsQuestion.personal_relationships_community_family_relationship]: CommonOption.unknown,
        [PersonalRelationshipsQuestion.personal_relationships_community_intimate_relationship]:
          PersonalRelationshipsOption.unstable_relationships,
        [PersonalRelationshipsQuestion.personal_relationships_community_practitioner_analysis_risk_of_reoffending]:
          CommonOption.no,
        [PersonalRelationshipsQuestion.personal_relationships_community_practitioner_analysis_risk_of_serious_harm]:
          CommonOption.no,
        [PersonalRelationshipsQuestion.personal_relationships_community_practitioner_analysis_strengths_or_protective_factors]:
          CommonOption.no,

        // Thinking behaviours and attitudes
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_changes]: CommonOption.want_to_make_changes,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_consequences]: CommonOption.no,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_criminal_behaviour]: CommonOption.yes,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_hostile_orientation]: CommonOption.yes,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_impulsive_behaviour]: CommonOption.yes,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_manipulative_predatory_behaviour]: CommonOption.yes,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_offending_activities]:
          ThinkingBehavioursOption.yes_offending_activities,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_peer_pressure]: CommonOption.no,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_peoples_views]: CommonOption.no,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_practitioner_analysis_risk_of_reoffending]:
          CommonOption.no,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_practitioner_analysis_risk_of_serious_harm]:
          CommonOption.no,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_practitioner_analysis_strengths_or_protective_factors]:
          CommonOption.no,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_problem_solving]: CommonOption.no,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_risk_sexual_harm]: CommonOption.no,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_stable_behaviour]: CommonOption.no,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_supervision]: ThinkingBehavioursOption.no_supervision,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_temper_management]: CommonOption.no,
        [ThinkingBehavioursQuestion.thinking_behaviours_attitudes_violence_controlling_behaviour]:
          ThinkingBehavioursOption.yes_violence,

        // Offence analysis
        [OffenceQuestion.offence_analysis_accept_responsibility]: CommonOption.no,
        [OffenceQuestion.offence_analysis_description_of_offence]: 'e2e test',
        [OffenceQuestion.offence_analysis_elements]: [OffenceOption.arson],
        [OffenceQuestion.offence_analysis_escalation]: CommonOption.no,
        [OffenceQuestion.offence_analysis_how_many_involved]: CommonOption.none,
        [OffenceQuestion.offence_analysis_impact_on_victims]: CommonOption.no,
        [OffenceQuestion.offence_analysis_motivations]: [OffenceOption.addictions_or_perceived_needs],
        [OffenceQuestion.offence_analysis_patterns_of_offending]: 'e2e test',
        [OffenceQuestion.offence_analysis_reason]: 'e2e test',
        [OffenceQuestion.offence_analysis_risk]: CommonOption.no,
        [OffenceQuestion.offence_analysis_risk_no_details]: 'e2e test',
        [OffenceQuestion.offence_analysis_who_was_the_victim]: [OffenceOption.one_or_more_person],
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

describe('finance debt mappings', () => {
  it.each([
    ['yes_type_of_debt', 'finance_yes_their_type_of_debt'],
    ['yes_type_of_debt_debt_to_others_details', 'finance_yes_their_type_of_debt_to_others_details'],
    ['yes_type_of_debt_formal_debt_details', 'finance_yes_their_type_of_formal_debt_details'],
    ['yes_someone_elses_type_of_debt', 'finance_yes_someone_else_type_of_debt'],
    [
      'yes_someone_elses_type_of_debt_debt_to_others_details',
      'finance_yes_someone_else_type_of_debt_to_others_details',
    ],
    [
      'yes_someone_elses_type_of_debt_formal_debt_details',
      'finance_yes_someone_elses_type_of_debt_formal_debt_details',
    ],
  ])('maps %s to %s', (v1Code, v2Code) => {
    expect(v1toV2Mappings[v1Code]).toBe(v2Code)
  })
})
