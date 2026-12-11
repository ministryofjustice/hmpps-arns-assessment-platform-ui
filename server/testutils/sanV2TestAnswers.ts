import { Question as AccommodationQuestion } from '../forms/strengths-and-needs/versions/v2.0/journeys/accommodation/constants/question'
import { CommonOption } from '../forms/strengths-and-needs/versions/v2.0/constants/commonOption'
import { Option as AccommodationOption } from '../forms/strengths-and-needs/versions/v2.0/journeys/accommodation/constants/option'
import { Question as FinanceQuestion } from '../forms/strengths-and-needs/versions/v1.0/journeys/finance/constants/question'
import { Question as EmploymentQuestion } from '../forms/strengths-and-needs/versions/v2.0/journeys/employment-and-education/constants/question'
import { Option as EmploymentOption } from '../forms/strengths-and-needs/versions/v2.0/journeys/employment-and-education/constants/option'
import { Question as HealthQuestion } from '../forms/strengths-and-needs/versions/v2.0/journeys/health-wellbeing/constants/question'
import { Option as HealthOption } from '../forms/strengths-and-needs/versions/v2.0/journeys/health-wellbeing/constants/option'
import { Question as PersonalRelationshipsQuestion } from '../forms/strengths-and-needs/versions/v2.0/journeys/personal-relationships-and-community/constants/question'
import { Option as PersonalRelationshipsOption } from '../forms/strengths-and-needs/versions/v2.0/journeys/personal-relationships-and-community/constants/option'
import { Question as AlcoholQuestion } from '../forms/strengths-and-needs/versions/v2.0/journeys/alcohol-use/constants/question'
import { Option as AlcoholOption } from '../forms/strengths-and-needs/versions/v2.0/journeys/alcohol-use/constants/option'
import { Question as ThinkingBehavioursQuestion } from '../forms/strengths-and-needs/versions/v2.0/journeys/thinking-behaviours-and-attitudes/constants/question'
import { Option as ThinkingBehavioursOption } from '../forms/strengths-and-needs/versions/v2.0/journeys/thinking-behaviours-and-attitudes/constants/option'

export type Answer = { question: string; value: string | string[] }
export const details = (label: string) => `${label} — free text answer.`

const accommodationAnswers: Answer[] = [
  { question: AccommodationQuestion.community_current_accommodation, value: CommonOption.yes },
  { question: AccommodationQuestion.community_current_accommodation_settled, value: CommonOption.yes },
  { question: AccommodationQuestion.community_suitable_housing_location, value: CommonOption.no },
  {
    question: AccommodationQuestion.community_suitable_housing_location_concerns,
    value: [AccommodationOption.criminal_associates, AccommodationOption.victimisation, CommonOption.other],
  },
  {
    question: AccommodationQuestion.community_suitable_housing_location_concerns_other_details,
    value: details('location concerns other'),
  },
  { question: AccommodationQuestion.community_suitable_housing, value: CommonOption.no },
  {
    question: AccommodationQuestion.community_suitable_housing_concerns,
    value: [AccommodationOption.facilities, AccommodationOption.overcrowding, CommonOption.other],
  },
  {
    question: AccommodationQuestion.community_suitable_housing_concerns_other_details,
    value: details('housing concerns other'),
  },
  { question: AccommodationQuestion.accommodation_changes, value: CommonOption.making_changes },
  {
    question: AccommodationQuestion.accommodation_changes_making_changes_details,
    value: details('actively making changings'),
  },

  {
    question: AccommodationQuestion.accommodation_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.yes,
  },
  {
    question: AccommodationQuestion.accommodation_practitioner_analysis_strengths_or_protective_factors_yes_details,
    value: details('accommodation strengths'),
  },
  { question: AccommodationQuestion.accommodation_practitioner_analysis_risk_of_serious_harm, value: CommonOption.no },
  {
    question: AccommodationQuestion.accommodation_practitioner_analysis_risk_of_serious_harm_no_details,
    value: details('no serious harm'),
  },
  { question: AccommodationQuestion.accommodation_practitioner_analysis_risk_of_reoffending, value: CommonOption.yes },
  {
    question: AccommodationQuestion.accommodation_practitioner_analysis_risk_of_reoffending_yes_details,
    value: details('reoffending risk'),
  },

  {
    question: AccommodationQuestion.accommodation_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.yes,
  },
  {
    question: AccommodationQuestion.accommodation_practitioner_analysis_strengths_or_protective_factors_yes_details,
    value: details('accommodation strengths'),
  },
  { question: AccommodationQuestion.accommodation_practitioner_analysis_risk_of_serious_harm, value: CommonOption.no },
  {
    question: AccommodationQuestion.accommodation_practitioner_analysis_risk_of_serious_harm_no_details,
    value: details('no serious harm'),
  },
  { question: AccommodationQuestion.accommodation_practitioner_analysis_risk_of_reoffending, value: CommonOption.yes },
  {
    question: AccommodationQuestion.accommodation_practitioner_analysis_strengths_or_protective_factors_yes_details,
    value: details('reoffending risk'),
  },
]
const employmentAnswers: Answer[] = [
  { question: EmploymentQuestion.community_employment_status, value: EmploymentOption.employed_or_self_employed },
  { question: EmploymentQuestion.community_employment_history, value: EmploymentOption.stable },
  {
    question: EmploymentQuestion.community_employment_history_stable_details,
    value: details('Stable employment details'),
  },
  {
    question: EmploymentQuestion.community_employment_other_responsibilities,
    value: [EmploymentOption.carer, EmploymentOption.child, CommonOption.other],
  },
  {
    question: EmploymentQuestion.community_employment_other_responsibilities_carer_details,
    value: details('Carer responsibilities details'),
  },
  {
    question: EmploymentQuestion.community_employment_other_responsibilities_child_details,
    value: details('Child responsibilities details'),
  },
  {
    question: EmploymentQuestion.community_employment_other_responsibilities_other_details,
    value: details('Other responsibilities details'),
  },
  { question: EmploymentQuestion.education_academic_professional_vocational_qualifications, value: CommonOption.yes },
  { question: EmploymentQuestion.education_transferable_skills, value: CommonOption.yes },
  {
    question: EmploymentQuestion.education_transferable_skills_yes_details,
    value: details('Transferable skills details'),
  },
  {
    question: EmploymentQuestion.education_difficulties,
    value: EmploymentOption.reading,
  },
  {
    question: EmploymentQuestion.education_difficulties_reading_severity,
    value: EmploymentOption.significant_difficulties,
  },
  {
    question: EmploymentQuestion.employment_education_changes,
    value: CommonOption.made_changes,
  },
  {
    question: EmploymentQuestion.employment_changes_made_changes_details,
    value: details('Made changes details'),
  },
  {
    question: EmploymentQuestion.employment_education_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.no,
  },
  {
    question: EmploymentQuestion.employment_education_practitioner_analysis_strengths_or_protective_factors_no_details,
    value: details('no education strengths'),
  },
  {
    question: EmploymentQuestion.employment_education_practitioner_analysis_risk_of_serious_harm,
    value: CommonOption.yes,
  },
  {
    question: EmploymentQuestion.employment_education_practitioner_analysis_risk_of_serious_harm_yes_details,
    value: details('employment serious harm'),
  },
  {
    question: EmploymentQuestion.employment_education_practitioner_analysis_risk_of_reoffending,
    value: CommonOption.yes,
  },
  {
    question: EmploymentQuestion.employment_education_practitioner_analysis_risk_of_reoffending_yes_details,
    value: details('education reoffending'),
  },
]
const financeAnswers: Answer[] = [
  { question: FinanceQuestion.finance_income, value: ['EMPLOYMENT', 'FAMILY_OR_FRIENDS', 'OTHER'] },
  // An optioned reveal inside a multi-select option.
  { question: FinanceQuestion.family_or_friends_details, value: 'YES' },
  { question: FinanceQuestion.finance_income_other_details, value: details('other income') },
  { question: FinanceQuestion.finance_bank_account, value: 'NO' },
  { question: FinanceQuestion.finance_money_management, value: 'FAIRLY_BAD' },
  { question: FinanceQuestion.finance_money_management_fairly_bad_details, value: details('fairly bad with money') },
  { question: FinanceQuestion.finance_gambling, value: 'YES_THEIR_GAMBLING' },
  { question: FinanceQuestion.finance_gambling_yes_their_gambling_details, value: details('their gambling') },
  // Two levels of reveal: radio -> checkbox -> details.
  { question: FinanceQuestion.finance_debt, value: 'YES_THEIR_DEBT' },
  { question: FinanceQuestion.yes_type_of_debt, value: ['DEBT_TO_OTHERS', 'FORMAL_DEBT'] },
  { question: FinanceQuestion.yes_type_of_debt_debt_to_others_details, value: details('debt to others') },
  { question: FinanceQuestion.yes_type_of_debt_formal_debt_details, value: details('formal debt') },
  { question: FinanceQuestion.finance_changes, value: 'THINKING_ABOUT_MAKING_CHANGES' },
  {
    question: FinanceQuestion.finance_changes_thinking_about_making_changes_details,
    value: details('thinking about it'),
  },
  // Analysis left deliberately partial.
  { question: FinanceQuestion.finance_practitioner_analysis_strengths_or_protective_factors, value: 'NO' },
  {
    question: FinanceQuestion.finance_practitioner_analysis_strengths_or_protective_factors_no_details,
    value: details('no finance strengths'),
  },
]
const drugUseAnswers: Answer[] = [
  { question: 'drug_use', value: 'YES' },
  { question: 'select_misused_drugs', value: ['CANNABIS', 'COCAINE', 'HEROIN', 'OTHER_DRUG'] },
  { question: 'drug_last_used_cannabis', value: 'LAST_SIX' },
  { question: 'drug_last_used_cocaine', value: 'LAST_SIX' },
  // Used more than 6 months ago, so it is never asked when it was injected.
  { question: 'drug_last_used_heroin', value: 'MORE_THAN_SIX' },
  { question: 'other_drug_name', value: 'Ketamine' },
  { question: 'drug_last_used_other_drug', value: 'LAST_SIX' },
  // Asked once per drug on a later step, so they read under the drug itself.
  { question: 'how_often_used_cannabis', value: 'DAILY' },
  { question: 'how_often_used_cannabis_details', value: details('cannabis frequency') },
  { question: 'how_often_used_cocaine', value: 'OCCASIONALLY' },
  { question: 'how_often_used_heroin', value: 'MONTHLY' },
  { question: 'how_often_used_heroin_details', value: details('heroin frequency') },
  { question: 'how_often_used_other_drug', value: 'WEEKLY' },
  // Cocaine is injectable but not injected; heroin was, before the last 6 months.
  { question: 'drugs_injected', value: ['HEROIN', 'OTHER_DRUG'] },
  { question: 'drugs_injected_heroin', value: ['MORE_THAN_SIX'] },
  { question: 'drugs_injected_other_drug', value: ['LAST_SIX', 'MORE_THAN_SIX'] },
  { question: 'drugs_anything_helped_stop_or_reduce_use', value: 'YES' },
  { question: 'drugs_anything_helped_stop_or_reduce_use_details', value: details('in treatment') },
  { question: 'drugs_motivated_to_stop_or_reduce_use', value: 'PARTIAL_MOTIVATION' },
  { question: 'drug_use_changes', value: 'MAKING_CHANGES' },
  { question: 'drug_use_changes_making_changes_details', value: details('making changes') },
  { question: 'drugs_practitioner_analysis_motivated_to_stop', value: 'PARTIAL_MOTIVATION' },
  { question: 'drug_use_practitioner_analysis_strengths_or_protective_factors', value: 'YES' },
  {
    question: 'drug_use_practitioner_analysis_strengths_or_protective_factors_yes_details',
    value: details('drug strengths'),
  },
  { question: 'drug_use_practitioner_analysis_risk_of_serious_harm', value: 'YES' },
  { question: 'drug_use_practitioner_analysis_risk_of_serious_harm_yes_details', value: details('drug serious harm') },
  { question: 'drug_use_practitioner_analysis_risk_of_reoffending', value: 'YES' },
  { question: 'drug_use_practitioner_analysis_risk_of_reoffending_yes_details', value: details('drug reoffending') },
]
const alcoholAnswers: Answer[] = [
  { question: AlcoholQuestion.alcohol_current_issues, value: AlcoholOption.significant },
  { question: AlcoholQuestion.community_alcohol_evidence_of_excess_drinking, value: AlcoholOption.yes_with_evidence },
  { question: AlcoholQuestion.alcohol_past_issues, value: CommonOption.yes },
  { question: AlcoholQuestion.alcohol_past_issues_yes_details, value: details('past alcohol issues') },
  { question: AlcoholQuestion.alcohol_stopped_or_reduced_past, value: CommonOption.yes },
  { question: AlcoholQuestion.alcohol_stopped_or_reduced_past_yes_details, value: details('has cut down before') },
  { question: AlcoholQuestion.alcohol_stopped_or_reduced, value: CommonOption.yes },
  { question: AlcoholQuestion.alcohol_stopped_or_reduced_yes_details, value: details('has cut down before') },
  { question: AlcoholQuestion.alcohol_use_changes, value: CommonOption.does_not_want_to_make_changes },
  {
    question: AlcoholQuestion.alcohol_use_changes_does_not_want_to_make_changes_details,
    value: details('does not want to change'),
  },
  {
    question: AlcoholQuestion.alcohol_use_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.no,
  },
  {
    question: AlcoholQuestion.alcohol_use_practitioner_analysis_strengths_or_protective_factors_no_details,
    value: details('no alcohol strengths'),
  },
  { question: AlcoholQuestion.alcohol_use_practitioner_analysis_risk_of_serious_harm, value: CommonOption.yes },
  {
    question: AlcoholQuestion.alcohol_use_practitioner_analysis_risk_of_serious_harm_yes_details,
    value: details('alcohol serious harm'),
  },
  { question: AlcoholQuestion.alcohol_use_practitioner_analysis_risk_of_reoffending, value: CommonOption.yes },
  {
    question: AlcoholQuestion.alcohol_use_practitioner_analysis_risk_of_reoffending_yes_details,
    value: details('alcohol reoffending'),
  },
]
// Deliberately stops before the practitioner analysis, so that heading and its
// list should be absent for this section.
const healthAnswers: Answer[] = [
  { question: HealthQuestion.health_wellbeing_physical_health_condition, value: CommonOption.yes },
  { question: HealthQuestion.health_wellbeing_physical_health_condition_yes_details, value: 'health conditions' },
  { question: HealthQuestion.health_wellbeing_any_mental_health_conditions, value: CommonOption.yes },
  { question: HealthQuestion.health_wellbeing_mental_health_condition, value: HealthOption.yes_ongoing_severe },
  {
    question: HealthQuestion.health_wellbeing_mental_health_condition_yes_ongoing_severe_details,
    value: 'severe mental health',
  },
  { question: HealthQuestion.health_wellbeing_psychiatric_treatment, value: HealthOption.pending_treatment },
  { question: HealthQuestion.health_wellbeing_learning_difficulties, value: HealthOption.yes_some_difficulties },
  {
    question: HealthQuestion.health_wellbeing_learning_difficulties_yes_some_difficulties_details,
    value: 'slight learning impact',
  },
  { question: HealthQuestion.health_wellbeing_coping_day_to_day_life, value: HealthOption.yes_some_difficulties },
  { question: HealthQuestion.health_wellbeing_gambling, value: HealthOption.yes_their_gambling },
  { question: HealthQuestion.health_wellbeing_gambling_yes_their_gambling_details, value: 'their gambling' },
  { question: HealthQuestion.health_wellbeing_attitude_towards_self, value: HealthOption.some_negative_aspects },
  { question: HealthQuestion.health_wellbeing_self_harmed, value: CommonOption.yes },
  { question: HealthQuestion.health_wellbeing_self_harmed_yes_details, value: 'self harm' },
  { question: HealthQuestion.health_wellbeing_attempted_suicide_or_suicidal_thoughts, value: CommonOption.yes },
  {
    question: HealthQuestion.health_wellbeing_attempted_suicide_or_suicidal_thoughts_yes_details,
    value: 'suicidal thoughts',
  },
  { question: HealthQuestion.health_wellbeing_changes, value: CommonOption.made_changes },
  { question: HealthQuestion.health_wellbeing_changes_made_changes_details, value: 'made changes' },
]
const personalAnswers: Answer[] = [
  {
    question: PersonalRelationshipsQuestion.community_personal_relationships_community_children_details,
    value: PersonalRelationshipsOption.yes_children_not_living_with_pop,
  },
  {
    question:
      PersonalRelationshipsQuestion.community_personal_relationships_community_children_details_yes_children_not_living_with_details,
    value: details('children not living with them'),
  },
  {
    question: PersonalRelationshipsQuestion.community_personal_relationships_community_parental_responsibilities,
    value: CommonOption.yes,
  },
  {
    question: PersonalRelationshipsQuestion.community_personal_relationships_community_manage_parental_responsibilities,
    value: PersonalRelationshipsOption.sometimes,
  },
  {
    question:
      PersonalRelationshipsQuestion.community_personal_relationships_community_manage_parental_responsibilities_sometimes_details,
    value: details('sometimes parental'),
  },
  {
    question: PersonalRelationshipsQuestion.personal_relationships_community_family_relationship,
    value: PersonalRelationshipsOption.mixed_relationship,
  },
  {
    question:
      PersonalRelationshipsQuestion.personal_relationships_community_family_relationship_mixed_relationship_details,
    value: details('mixed family'),
  },
  {
    question: PersonalRelationshipsQuestion.personal_relationships_community_childhood,
    value: PersonalRelationshipsOption.negative_childhood,
  },
  {
    question: PersonalRelationshipsQuestion.personal_relationships_community_childhood_negative_childhood_details,
    value: details('childhood'),
  },
  {
    question: PersonalRelationshipsQuestion.personal_relationships_community_childhood_behaviour,
    value: CommonOption.yes,
  },
  {
    question: PersonalRelationshipsQuestion.personal_relationships_community_childhood_behaviour_yes_details,
    value: details('childhood behaviour'),
  },
  {
    question: PersonalRelationshipsQuestion.personal_relationships_community_sense_of_belonging,
    value: details('belonging'),
  },
  {
    question: PersonalRelationshipsQuestion.personal_relationships_community_current_relationship,
    value: PersonalRelationshipsOption.concerns_happy_relationship,
  },
  {
    question: PersonalRelationshipsQuestion.personal_relationships_community_relationship_status,
    value: PersonalRelationshipsOption.in_relationship_living_together,
  },
  {
    question:
      PersonalRelationshipsQuestion.personal_relationships_community_current_relationship_concerns_happy_relationship_details,
    value: details('happy but concerns'),
  },
  {
    question: PersonalRelationshipsQuestion.personal_relationships_community_intimate_relationship,
    value: PersonalRelationshipsOption.unstable_relationships,
  },
  {
    question:
      PersonalRelationshipsQuestion.personal_relationships_community_intimate_relationship_unstable_relationships_details,
    value: details('unstable relationships'),
  },
  {
    question: PersonalRelationshipsQuestion.offence_analysis_perpetrator_of_domestic_abuse,
    value: CommonOption.yes,
  },
  {
    question: PersonalRelationshipsQuestion.offence_analysis_perpetrator_of_domestic_abuse_victim,
    value: PersonalRelationshipsOption.intimate_partner,
  },
  {
    question:
      PersonalRelationshipsQuestion.offence_analysis_perpetrator_of_domestic_abuse_victim_intimate_partner_details,
    value: details('against intimate partner'),
  },

  {
    question: PersonalRelationshipsQuestion.controlling_coercive_behaviour,
    value: CommonOption.yes,
  },
  {
    question: PersonalRelationshipsQuestion.controlling_coercive_behaviour_yes_details,
    value: details('coercive behaviour'),
  },
  { question: PersonalRelationshipsQuestion.evidence_of_strangulation, value: CommonOption.yes },
  {
    question: PersonalRelationshipsQuestion.evidence_of_strangulation_yes_details,
    value: details('strangulation evidence'),
  },
  {
    question: PersonalRelationshipsQuestion.offence_analysis_victim_of_domestic_abuse,
    value: CommonOption.yes,
  },
  {
    question: PersonalRelationshipsQuestion.offence_analysis_victim_of_domestic_abuse_who_committed_abuse,
    value: PersonalRelationshipsOption.intimate_partner,
  },
  {
    question: PersonalRelationshipsQuestion.offence_analysis_victim_of_domestic_abuse_intimate_partner_details,
    value: details('by intimate partner'),
  },
  {
    question: PersonalRelationshipsQuestion.personal_relationships_community_changes,
    value: CommonOption.does_not_want_to_answer,
  },
  {
    question: PersonalRelationshipsQuestion.personal_relationships_community_changes_does_not_want_to_answer_details,
    value: details('declined to answer'),
  },
  {
    question:
      PersonalRelationshipsQuestion.personal_relationships_community_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.yes,
  },
  {
    question:
      PersonalRelationshipsQuestion.personal_relationships_community_practitioner_analysis_strengths_or_protective_factors_yes_details,
    value: details('relationship strengths'),
  },
  {
    question: PersonalRelationshipsQuestion.personal_relationships_community_practitioner_analysis_risk_of_serious_harm,
    value: CommonOption.no,
  },
  {
    question:
      PersonalRelationshipsQuestion.personal_relationships_community_practitioner_analysis_risk_of_serious_harm_no_details,
    value: details('no relationship serious harm'),
  },
  {
    question: PersonalRelationshipsQuestion.personal_relationships_community_practitioner_analysis_risk_of_reoffending,
    value: CommonOption.no,
  },
  {
    question:
      PersonalRelationshipsQuestion.personal_relationships_community_practitioner_analysis_risk_of_reoffending_no_details,
    value: details('no relationship reoffending'),
  },
]
const thinkingAnswers: Answer[] = [
  {
    question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_consequences,
    value: ThinkingBehavioursOption.sometimes,
  },
  { question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_stable_behaviour, value: CommonOption.no },
  {
    question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_offending_activities,
    value: ThinkingBehavioursOption.yes_offending_activities,
  },
  {
    question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_peer_pressure,
    value: ThinkingBehavioursOption.some,
  },
  {
    question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_peer_pressure_some_details,
    value: details('some peer pressure'),
  },
  {
    question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_problem_solving,
    value: ThinkingBehavioursOption.limited_problem_solving,
  },
  {
    question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_peoples_views,
    value: ThinkingBehavioursOption.sometimes,
  },
  {
    question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_manipulative_predatory_behaviour,
    value: 'SOME',
  },
  { question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_temper_management, value: CommonOption.no },
  {
    question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_violence_controlling_behaviour,
    value: ThinkingBehavioursOption.sometimes,
  },
  { question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_impulsive_behaviour, value: CommonOption.yes },
  {
    question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_hostile_orientation,
    value: ThinkingBehavioursOption.some,
  },
  {
    question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_supervision,
    value: ThinkingBehavioursOption.unsure_supervision,
  },
  {
    question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_criminal_behaviour,
    value: ThinkingBehavioursOption.sometimes,
  },
  { question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_changes, value: CommonOption.not_applicable },
  { question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_risk_sexual_harm, value: CommonOption.yes },
  {
    question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_sexual_preoccupation,
    value: ThinkingBehavioursOption.sometimes,
  },
  {
    question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_offence_related_sexual_interest,
    value: ThinkingBehavioursOption.some_offence_related_sexual_interest,
  },
  {
    question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_emotional_intimacy,
    value: CommonOption.unknown,
  },
  {
    question:
      ThinkingBehavioursQuestion.thinking_behaviours_attitudes_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.yes,
  },
  {
    question:
      ThinkingBehavioursQuestion.thinking_behaviours_attitudes_practitioner_analysis_strengths_or_protective_factors_yes_details,
    value: details('thinking strengths'),
  },
  {
    question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_practitioner_analysis_risk_of_serious_harm,
    value: CommonOption.yes,
  },
  {
    question:
      ThinkingBehavioursQuestion.thinking_behaviours_attitudes_practitioner_analysis_risk_of_serious_harm_yes_details,
    value: details('thinking serious harm'),
  },
  {
    question: ThinkingBehavioursQuestion.thinking_behaviours_attitudes_practitioner_analysis_risk_of_reoffending,
    value: CommonOption.yes,
  },
  {
    question:
      ThinkingBehavioursQuestion.thinking_behaviours_attitudes_practitioner_analysis_risk_of_reoffending_yes_details,
    value: details('thinking reoffending'),
  },
]

export const v2Answers: Answer[] = [
  ...accommodationAnswers,
  ...employmentAnswers,
  ...financeAnswers,
  ...drugUseAnswers,
  ...alcoholAnswers,
  ...healthAnswers,
  ...personalAnswers,
  ...thinkingAnswers,
]

export const v1Answers: Answer[] = [
  { question: 'drug_use', value: 'YES' },
  { question: 'alcohol_use', value: 'YES_WITHIN_LAST_THREE_MONTHS' },
  { question: 'living_with', value: ['ALONE'] },
  { question: 'finance_debt', value: ['UNKNOWN'] },
  { question: 'alcohol_units', value: 'UNITS_1_TO_2' },
  { question: 'drugs_injected', value: ['AMPHETAMINES', 'OTHER_DRUG'] },
  { question: 'finance_income', value: ['UNKNOWN'] },
  { question: 'employment_type', value: 'PART_TIME' },
  { question: 'finance_changes', value: 'DOES_NOT_WANT_TO_MAKE_CHANGES' },
  { question: 'other_drug_name', value: 'other' },
  { question: 'drug_use_changes', value: 'MADE_CHANGES' },
  { question: 'finance_gambling', value: ['UNKNOWN'] },
  { question: 'suitable_housing', value: 'YES' },
  { question: 'alcohol_frequency', value: 'ONCE_A_MONTH_OR_LESS' },
  { question: 'employment_status', value: 'EMPLOYED' },
  { question: 'employment_history', value: 'STABLE' },
  { question: 'alcohol_past_issues', value: 'YES' },
  { question: 'alcohol_use_changes', value: 'DOES_NOT_WANT_TO_ANSWER' },
  { question: 'education_experience', value: 'UNKNOWN' },
  { question: 'finance_bank_account', value: 'UNKNOWN' },
  { question: 'select_misused_drugs', value: ['AMPHETAMINES', 'OTHER_DRUG'] },
  { question: 'accommodation_changes', value: 'MADE_CHANGES' },
  { question: 'alcohol_impact_of_use', value: ['BEHAVIOURAL'] },
  { question: 'current_accommodation', value: 'SETTLED' },
  { question: 'drugs_reasons_for_use', value: ['CULTURAL_OR_RELIGIOUS'] },
  { question: 'employment_experience', value: 'UNKNOWN' },
  { question: 'offence_analysis_risk', value: 'NO' },
  { question: 'alcohol_binge_drinking', value: 'YES' },
  { question: 'education_difficulties', value: ['NONE'] },
  { question: 'alcohol_reasons_for_use', value: ['CULTURAL_OR_RELIGIOUS'] },
  { question: 'offence_analysis_reason', value: 'e2e test' },
  { question: 'finance_money_management', value: 'BAD' },
  { question: 'health_wellbeing_changes', value: 'THINKING_ABOUT_MAKING_CHANGES' },
  { question: 'health_wellbeing_outlook', value: 'NOT_PRESENT' },
  { question: 'drug_last_used_other_drug', value: 'LAST_SIX' },
  { question: 'drugs_affected_their_life', value: ['BEHAVIOUR'] },
  { question: 'drugs_injected_other_drug', value: ['MORE_THAN_SIX'] },
  { question: 'offence_analysis_elements', value: ['ARSON'] },
  { question: 'suitable_housing_location', value: 'YES' },
  { question: 'alcohol_stopped_or_reduced', value: 'YES' },
  { question: 'drug_last_used_amphetamines', value: 'LAST_SIX' },
  { question: 'drugs_injected_amphetamines', value: ['LAST_SIX'] },
  { question: 'offence_analysis_escalation', value: 'NO' },
  { question: 'drugs_is_receiving_treatment', value: 'YES' },
  { question: 'employment_education_changes', value: 'DOES_NOT_WANT_TO_ANSWER' },
  { question: 'health_wellbeing_self_harmed', value: 'NO' },
  { question: 'offence_analysis_motivations', value: ['ADDICTIONS_OR_PERCEIVED_NEEDS'] },
  { question: 'drugs_reasons_for_use_details', value: 'test' },
  { question: 'education_transferable_skills', value: 'NO' },
  { question: 'type_of_settled_accommodation', value: 'HOMEOWNER' },
  { question: 'alcohol_past_issues_yes_details', value: 'test' },
  { question: 'alcohol_binge_drinking_frequency', value: 'LESS_THAN_A_MONTH' },
  { question: 'offence_analysis_risk_no_details', value: 'e2e test' },
  { question: 'drugs_affected_their_life_details', value: 'test' },
  { question: 'education_highest_level_completed', value: 'ENTRY_LEVEL' },
  { question: 'employment_other_responsibilities', value: ['NONE'] },
  { question: 'health_wellbeing_positive_factors', value: ['RELATIONSHIPS'] },
  { question: 'offence_analysis_how_many_involved', value: 'NONE' },
  { question: 'offence_analysis_impact_on_victims', value: 'NO' },
  { question: 'alcohol_evidence_of_excess_drinking', value: 'NO_EVIDENCE' },
  { question: 'offence_analysis_who_was_the_victim', value: ['ONE_OR_MORE_PERSON'] },
  { question: 'thinking_behaviours_attitudes_changes', value: 'WANT_TO_MAKE_CHANGES' },
  { question: 'alcohol_stopped_or_reduced_yes_details', value: 'test' },
  { question: 'health_wellbeing_attitude_towards_self', value: 'NEGATIVE' },
  { question: 'health_wellbeing_learning_difficulties', value: 'NO' },
  { question: 'offence_analysis_accept_responsibility', value: 'NO' },
  { question: 'offence_analysis_patterns_of_offending', value: 'e2e test' },
  { question: 'health_wellbeing_coping_day_to_day_life', value: 'NO' },
  { question: 'health_wellbeing_head_injury_or_illness', value: 'NO' },
  { question: 'offence_analysis_description_of_offence', value: 'e2e test' },
  { question: 'drugs_anything_helped_stop_or_reduce_use', value: 'test' },
  { question: 'drugs_is_receiving_treatment_yes_details', value: 'test' },
  { question: 'health_wellbeing_mental_health_condition', value: 'NO' },
  { question: 'health_wellbeing_neurodiverse_conditions', value: 'NO' },
  { question: 'personal_relationships_community_changes', value: 'NEEDS_HELP_TO_MAKE_CHANGES' },
  { question: 'how_often_used_last_six_months_other_drug', value: 'DAILY' },
  { question: 'offence_analysis_victim_of_domestic_abuse', value: 'NO' },
  { question: 'thinking_behaviours_attitudes_supervision', value: 'NO_SUPERVISION' },
  { question: 'health_wellbeing_physical_health_condition', value: 'NO' },
  { question: 'personal_relationships_community_childhood', value: 'NEGATIVE_CHILDHOOD' },
  { question: 'thinking_behaviours_attitudes_consequences', value: 'NO' },
  { question: 'how_often_used_last_six_months_amphetamines', value: 'DAILY' },
  { question: 'thinking_behaviours_attitudes_peer_pressure', value: 'NO' },
  { question: 'thinking_behaviours_attitudes_peoples_views', value: 'NO' },
  { question: 'drugs_practitioner_analysis_motivated_to_stop', value: 'PARTIAL_MOTIVATION' },
  { question: 'thinking_behaviours_attitudes_problem_solving', value: 'NO' },
  { question: 'offence_analysis_perpetrator_of_domestic_abuse', value: 'NO' },
  { question: 'thinking_behaviours_attitudes_risk_sexual_harm', value: 'NO' },
  { question: 'thinking_behaviours_attitudes_stable_behaviour', value: 'NO' },
  { question: 'thinking_behaviours_attitudes_positive_attitude', value: 'NEGATIVE_ATTITUDE_AND_CONCERNS' },
  { question: 'thinking_behaviours_attitudes_temper_management', value: 'NO' },
  { question: 'thinking_behaviours_attitudes_criminal_behaviour', value: 'YES' },
  { question: 'finance_practitioner_analysis_risk_of_reoffending', value: 'NO' },
  { question: 'how_often_used_last_six_months_other_drug_details', value: 'test' },
  { question: 'personal_relationships_community_children_details', value: ['NO_CHILDREN'] },
  { question: 'personal_relationships_community_important_people', value: ['FRIENDS'] },
  { question: 'thinking_behaviours_attitudes_hostile_orientation', value: 'YES' },
  { question: 'thinking_behaviours_attitudes_impulsive_behaviour', value: 'YES' },
  { question: 'drug_use_practitioner_analysis_risk_of_reoffending', value: 'NO' },
  { question: 'finance_practitioner_analysis_risk_of_serious_harm', value: 'NO' },
  { question: 'thinking_behaviours_attitudes_offending_activities', value: 'YES_OFFENDING_ACTIVITIES' },
  { question: 'alcohol_use_changes_does_not_want_to_answer_details', value: 'test' },
  { question: 'drug_use_practitioner_analysis_risk_of_serious_harm', value: 'NO' },
  { question: 'education_professional_or_vocational_qualifications', value: 'NO' },
  { question: 'how_often_used_last_six_months_amphetamines_details', value: 'test' },
  { question: 'personal_relationships_community_childhood_behaviour', value: 'NO' },
  { question: 'personal_relationships_community_family_relationship', value: 'UNKNOWN' },
  { question: 'alcohol_use_practitioner_analysis_risk_of_reoffending', value: 'NO' },
  { question: 'personal_relationships_community_current_relationship', value: 'UNHAPPY_RELATIONSHIP' },
  { question: 'alcohol_use_practitioner_analysis_risk_of_serious_harm', value: 'NO' },
  { question: 'personal_relationships_community_intimate_relationship', value: 'UNSTABLE_RELATIONSHIPS' },
  { question: 'accommodation_practitioner_analysis_risk_of_reoffending', value: 'YES' },
  { question: 'health_wellbeing_attempted_suicide_or_suicidal_thoughts', value: 'NO' },
  { question: 'accommodation_practitioner_analysis_risk_of_serious_harm', value: 'YES' },
  { question: 'health_wellbeing_practitioner_analysis_risk_of_reoffending', value: 'NO' },
  { question: 'health_wellbeing_practitioner_analysis_risk_of_serious_harm', value: 'NO' },
  { question: 'thinking_behaviours_attitudes_violence_controlling_behaviour', value: 'YES_VIOLENCE' },
  { question: 'finance_practitioner_analysis_strengths_or_protective_factors', value: 'NO' },
  { question: 'drug_use_practitioner_analysis_strengths_or_protective_factors', value: 'NO' },
  { question: 'employment_education_practitioner_analysis_risk_of_reoffending', value: 'YES' },
  { question: 'thinking_behaviours_attitudes_manipulative_predatory_behaviour', value: 'YES' },
  { question: 'employment_education_practitioner_analysis_risk_of_serious_harm', value: 'YES' },
  { question: 'alcohol_use_practitioner_analysis_strengths_or_protective_factors', value: 'NO' },
  { question: 'personal_relationships_community_challenges_intimate_relationship', value: 'e2e test' },
  { question: 'accommodation_practitioner_analysis_risk_of_reoffending_yes_details', value: 'e2e test' },
  { question: 'accommodation_practitioner_analysis_strengths_or_protective_factors', value: 'YES' },
  { question: 'accommodation_practitioner_analysis_risk_of_serious_harm_yes_details', value: 'e2e test' },
  { question: 'health_wellbeing_practitioner_analysis_strengths_or_protective_factors', value: 'NO' },
  { question: 'thinking_behaviours_attitudes_practitioner_analysis_risk_of_reoffending', value: 'NO' },
  { question: 'thinking_behaviours_attitudes_practitioner_analysis_risk_of_serious_harm', value: 'NO' },
  { question: 'employment_education_practitioner_analysis_risk_of_reoffending_yes_details', value: 'e2e test' },
  { question: 'employment_education_practitioner_analysis_strengths_or_protective_factors', value: 'YES' },
  { question: 'personal_relationships_community_practitioner_analysis_risk_of_reoffending', value: 'NO' },
  { question: 'employment_education_practitioner_analysis_risk_of_serious_harm_yes_details', value: 'e2e test' },
  { question: 'personal_relationships_community_practitioner_analysis_risk_of_serious_harm', value: 'NO' },
  { question: 'accommodation_practitioner_analysis_strengths_or_protective_factors_yes_details', value: 'e2e test' },
  { question: 'thinking_behaviours_attitudes_practitioner_analysis_strengths_or_protective_factors', value: 'NO' },
  {
    question: 'employment_education_practitioner_analysis_strengths_or_protective_factors_yes_details',
    value: 'e2e test',
  },
  { question: 'personal_relationships_community_practitioner_analysis_strengths_or_protective_factors', value: 'NO' },
]

export const v1AnswersShort: Answer[] = [
  // Accommodation
  {
    question: 'suitable_housing_location_concerns_other_details',
    value: details('Housing location concerns'),
  },
  { question: 'suitable_housing_location_concerns', value: ['AREA_SAFETY', 'OTHER'] },
  { question: 'suitable_housing_location', value: 'NO' },
  { question: 'suitable_housing_concerns_other_details', value: details('Housing concerns') },
  { question: 'suitable_housing_concerns', value: ['FACILITIES', 'OVERCROWDING', 'OTHER'] },
  { question: 'unsuitable_housing_concerns_other_details', value: details('Unsuitable housing concerns') },
  { question: 'unsuitable_housing_concerns', value: 'unsuitable_housing_concerns' },
  { question: 'suitable_housing', value: 'YES_WITH_CONCERNS' },
  { question: 'no_accommodation_reason_other_details', value: details('No accommodation reason') },
  { question: 'no_accommodation_reason', value: 'ALCOHOL_PROBLEMS' },

  // Employment & Education
  // TODO ACT-836 Special mapping case mapping
  // { question: 'has_been_employed', value: 'YES' },
  { question: 'employment_other_responsibilities', value: 'CARER' },
  { question: 'employment_history', value: 'PERIODS_OF_INSTABILITY' },
  { question: 'employment_history_stable_details', value: details('Employment history') },
  {
    question: 'employment_history_periods_of_instability_details',
    value: details('Employment periods of instability'),
  },
  { question: 'employment_history_unstable_details', value: details('Employment unstable') },
  { question: 'employment_history_unknown_details', value: details('Employment unknown') },
  {
    question: 'employment_other_responsibilities_carer_details',
    value: details('Employment carer'),
  },
  {
    question: 'employment_other_responsibilities_child_details',
    value: details('Employment child'),
  },
  {
    question: 'employment_other_responsibilities_volunteer_details',
    value: details('Employment volunteer'),
  },
  {
    question: 'employment_other_responsibilities_other_details',
    value: details('Employment other'),
  },
  { question: 'employment_changes_made_changes_details', value: details('Made changes details') },
  { question: 'employment_changes_making_changes_details', value: details('Making changes details') },
  {
    question: 'employment_changes_want_to_make_changes_details',
    value: details('Want to make changes details'),
  },
  {
    question: 'employment_changes_needs_help_to_make_changes_details',
    value: details('Needs help making changes details'),
  },
  {
    question: 'employment_changes_thinking_about_making_changes_details',
    value: details('Thinking about making changes details'),
  },
  {
    question: 'employment_changes_does_not_want_to_make_changes_details',
    value: details('Does not want to make changes details'),
  },
  {
    question: 'employment_changes_does_not_want_to_answer_details',
    value: details('Does not want to answer details'),
  },

  // Drug Use
  { question: 'how_often_used_last_six_months_amphetamines', value: 'DAILY' },
  { question: 'how_often_used_details_amphetamines', value: details('How often used') },

  // Finance
  { question: 'finance_income', value: ['EMPLOYMENT', 'FAMILY_OR_FRIENDS', 'OTHER'] },
  { question: 'finance_income_no_money_details', value: details('Finance no money') },
  { question: 'finance_income_other_details', value: details('other income') },

  // Alcohol
  { question: 'alcohol_evidence_of_excess_drinking', value: 'YES_WITH_EVIDENCE' },

  // Personal Relationships & Community
  { question: 'personal_relationships_community_parental_responsibilities', value: 'SOMETIMES' },
  {
    question: 'personal_relationships_community_parental_responsibilities_yes_details',
    value: details('Personal parental responsibilities yes'),
  },
  {
    question: 'personal_relationships_community_parental_responsibilities_sometimes_details',
    value: details('sometimes parental'),
  },
  {
    question: 'personal_relationships_community_parental_responsibilities_no_details',
    value: details('Personal parental responsibilities no'),
  },
  {
    question: 'personal_relationships_community_children_details_yes_children_living_with_pop_details',
    value: details('Living with pop details'),
  },
  {
    question: 'personal_relationships_community_children_details_yes_children_not_living_with_pop_details',
    value: details('Not living with pop details'),
  },
  {
    question: 'offence_analysis_victim_of_domestic_abuse_type',
    value: 'FAMILY_MEMBER',
  },

  // Thinking behaviours and attitudes
  { question: 'thinking_behaviours_attitudes_peer_pressure_yes_details', value: details('Peer pressure yes details') },
  { question: 'thinking_behaviours_attitudes_peer_pressure_no_details', value: details('Peer pressure no details') },

  // Offence
  { question: 'offence_weapon_details', value: details('Offence weapon details') },

  // Special cases ( Should be handled by customHandler )
  { question: 'current_accommodation', value: 'TEMPORARY' },
  { question: 'employment_status', value: 'EMPLOYED' },

  // Unmapped keys ( should transfer 1:1)
  { question: 'alcohol_past_issues', value: 'YES' },
  { question: 'drug_use', value: 'YES' },
  { question: 'finance_money_management', value: 'FAIRLY_BAD' },
  { question: 'thinking_behaviours_attitudes_consequences', value: 'SOMETIMES' },

  // Excluded keys (should NOT transfer)
  { question: 'type_of_temporary_accommodation', value: 'CAS3' },
  { question: 'alcohol_use', value: 'YES_WITHIN_LAST_THREE_MONTHS' },
  { question: 'education_experience', value: 'NEGATIVE' },
  { question: 'finance_bank_account', value: 'NO' },
  { question: 'personal_relationships_community_belonging', value: details('belonging') },
]
