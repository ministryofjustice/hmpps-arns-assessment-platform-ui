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
    question: EmploymentQuestion.employment_education_changes_made_changes_details,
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
  // Accommodation
  { question: 'accommodation_changes', value: 'MAKING_CHANGES' },
  { question: 'accommodation_changes_making_changes_details', value: 'actively making changings — free text answer.' },
  { question: 'accommodation_practitioner_analysis_risk_of_reoffending', value: 'YES' },
  {
    question: 'accommodation_practitioner_analysis_risk_of_reoffending_yes_details',
    value: 'reoffending risk — free text answer.',
  },
  { question: 'accommodation_practitioner_analysis_risk_of_serious_harm', value: 'NO' },
  {
    question: 'accommodation_practitioner_analysis_risk_of_serious_harm_no_details',
    value: 'no serious harm — free text answer.',
  },
  { question: 'accommodation_practitioner_analysis_strengths_or_protective_factors', value: 'YES' },
  {
    question: 'accommodation_practitioner_analysis_strengths_or_protective_factors_yes_details',
    value: 'reoffending risk — free text answer.',
  },
  { question: 'community_current_accommodation', value: 'YES' },
  { question: 'community_current_accommodation_settled', value: 'YES' },
  { question: 'community_suitable_housing', value: 'NO' },
  { question: 'community_suitable_housing_concerns', value: ['FACILITIES', 'OVERCROWDING', 'OTHER'] },
  {
    question: 'community_suitable_housing_concerns_other_details',
    value: 'housing concerns other — free text answer.',
  },
  { question: 'community_suitable_housing_location', value: 'NO' },
  {
    question: 'community_suitable_housing_location_concerns',
    value: ['CRIMINAL_ASSOCIATES', 'VICTIMISATION', 'OTHER'],
  },
  {
    question: 'community_suitable_housing_location_concerns_other_details',
    value: 'location concerns other — free text answer.',
  },

  // Employment and education
  { question: 'community_employment_history', value: 'STABLE' },
  { question: 'community_employment_history_stable_details', value: 'Stable employment details — free text answer.' },
  { question: 'community_employment_other_responsibilities', value: ['CARER', 'CHILD', 'OTHER'] },
  {
    question: 'community_employment_other_responsibilities_carer_details',
    value: 'Carer responsibilities details — free text answer.',
  },
  {
    question: 'community_employment_other_responsibilities_child_details',
    value: 'Child responsibilities details — free text answer.',
  },
  {
    question: 'community_employment_other_responsibilities_other_details',
    value: 'Other responsibilities details — free text answer.',
  },
  { question: 'community_employment_status', value: 'EMPLOYED_OR_SELF_EMPLOYED' },
  { question: 'education_academic_professional_vocational_qualifications', value: 'YES' },
  { question: 'education_difficulties', value: 'READING' },
  { question: 'education_difficulties_reading_severity', value: 'SIGNIFICANT_DIFFICULTIES' },
  { question: 'education_transferable_skills', value: 'YES' },
  { question: 'education_transferable_skills_yes_details', value: 'Transferable skills details — free text answer.' },
  { question: 'employment_education_changes', value: 'MADE_CHANGES' },
  { question: 'employment_education_changes_made_changes_details', value: 'Made changes details — free text answer.' },
  { question: 'employment_education_practitioner_analysis_risk_of_reoffending', value: 'YES' },
  {
    question: 'employment_education_practitioner_analysis_risk_of_reoffending_yes_details',
    value: 'education reoffending — free text answer.',
  },
  { question: 'employment_education_practitioner_analysis_risk_of_serious_harm', value: 'YES' },
  {
    question: 'employment_education_practitioner_analysis_risk_of_serious_harm_yes_details',
    value: 'employment serious harm — free text answer.',
  },
  { question: 'employment_education_practitioner_analysis_strengths_or_protective_factors', value: 'NO' },
  {
    question: 'employment_education_practitioner_analysis_strengths_or_protective_factors_no_details',
    value: 'no education strengths — free text answer.',
  },

  // Finance
  { question: 'community_finance_income', value: ['EMPLOYMENT', 'FAMILY_OR_FRIENDS', 'OTHER'] },
  { question: 'community_finance_income_other_details', value: 'other income — free text answer.' },
  { question: 'finance_changes', value: 'THINKING_ABOUT_MAKING_CHANGES' },
  { question: 'finance_changes_thinking_about_making_changes_details', value: 'thinking about it — free text answer.' },
  { question: 'finance_debt', value: 'YES_THEIR_DEBT' },
  { question: 'finance_money_management', value: 'FAIRLY_BAD' },
  { question: 'finance_money_management_fairly_bad_details', value: 'fairly bad with money — free text answer.' },
  { question: 'finance_practitioner_analysis_risk_of_reoffending', value: 'NO' },
  { question: 'finance_practitioner_analysis_risk_of_serious_harm', value: 'NO' },
  { question: 'finance_practitioner_analysis_strengths_or_protective_factors', value: 'NO' },
  {
    question: 'finance_practitioner_analysis_strengths_or_protective_factors_no_details',
    value: 'no finance strengths — free text answer.',
  },
  { question: 'yes_type_of_debt', value: ['DEBT_TO_OTHERS', 'FORMAL_DEBT'] },
  { question: 'yes_type_of_debt_debt_to_others_details', value: 'debt to others — free text answer.' },
  { question: 'yes_type_of_debt_formal_debt_details', value: 'formal debt — free text answer.' },

  // Drug use
  { question: 'drug_last_used_cannabis', value: 'LAST_SIX' },
  { question: 'drug_last_used_cocaine', value: 'LAST_SIX' },
  { question: 'drug_last_used_heroin', value: 'MORE_THAN_SIX' },
  { question: 'drug_last_used_other_drug', value: 'LAST_SIX' },
  { question: 'drug_use', value: 'YES' },
  { question: 'drug_use_changes', value: 'MAKING_CHANGES' },
  { question: 'drug_use_changes_making_changes_details', value: 'making changes — free text answer.' },
  { question: 'drug_use_practitioner_analysis_risk_of_reoffending', value: 'YES' },
  {
    question: 'drug_use_practitioner_analysis_risk_of_reoffending_yes_details',
    value: 'drug reoffending — free text answer.',
  },
  { question: 'drug_use_practitioner_analysis_risk_of_serious_harm', value: 'YES' },
  {
    question: 'drug_use_practitioner_analysis_risk_of_serious_harm_yes_details',
    value: 'drug serious harm — free text answer.',
  },
  { question: 'drug_use_practitioner_analysis_strengths_or_protective_factors', value: 'YES' },
  {
    question: 'drug_use_practitioner_analysis_strengths_or_protective_factors_yes_details',
    value: 'drug strengths — free text answer.',
  },
  { question: 'drugs_anything_helped_stop_or_reduce_use', value: 'YES' },
  { question: 'drugs_anything_helped_stop_or_reduce_use_details', value: 'in treatment — free text answer.' },
  { question: 'drugs_injected', value: ['HEROIN', 'OTHER_DRUG'] },
  { question: 'drugs_injected_heroin', value: ['MORE_THAN_SIX'] },
  { question: 'drugs_injected_other_drug', value: ['LAST_SIX', 'MORE_THAN_SIX'] },
  { question: 'drugs_motivated_to_stop_or_reduce_use', value: 'PARTIAL_MOTIVATION' },
  { question: 'how_often_used_cannabis', value: 'DAILY' },
  { question: 'how_often_used_cannabis_details', value: 'cannabis frequency — free text answer.' },
  { question: 'how_often_used_cocaine', value: 'OCCASIONALLY' },
  { question: 'how_often_used_heroin', value: 'MONTHLY' },
  { question: 'how_often_used_heroin_details', value: 'heroin frequency — free text answer.' },
  { question: 'how_often_used_other_drug', value: 'WEEKLY' },
  { question: 'other_drug_name', value: 'Ketamine' },
  { question: 'select_misused_drugs', value: ['CANNABIS', 'COCAINE', 'HEROIN', 'OTHER_DRUG'] },

  // Alcohol
  { question: 'alcohol_current_issues', value: 'SIGNIFICANT' },
  { question: 'alcohol_past_issues', value: 'YES' },
  { question: 'alcohol_past_issues_yes_details', value: 'past alcohol issues — free text answer.' },
  { question: 'alcohol_stopped_or_reduced', value: 'YES' },
  { question: 'alcohol_stopped_or_reduced_past', value: 'YES' },
  { question: 'alcohol_stopped_or_reduced_past_yes_details', value: 'has cut down before — free text answer.' },
  { question: 'alcohol_stopped_or_reduced_yes_details', value: 'has cut down before — free text answer.' },
  { question: 'alcohol_use_changes', value: 'DOES_NOT_WANT_TO_MAKE_CHANGES' },
  {
    question: 'alcohol_use_changes_does_not_want_to_make_changes_details',
    value: 'does not want to change — free text answer.',
  },
  { question: 'alcohol_use_practitioner_analysis_risk_of_reoffending', value: 'YES' },
  {
    question: 'alcohol_use_practitioner_analysis_risk_of_reoffending_yes_details',
    value: 'alcohol reoffending — free text answer.',
  },
  { question: 'alcohol_use_practitioner_analysis_risk_of_serious_harm', value: 'YES' },
  {
    question: 'alcohol_use_practitioner_analysis_risk_of_serious_harm_yes_details',
    value: 'alcohol serious harm — free text answer.',
  },
  { question: 'alcohol_use_practitioner_analysis_strengths_or_protective_factors', value: 'NO' },
  {
    question: 'alcohol_use_practitioner_analysis_strengths_or_protective_factors_no_details',
    value: 'no alcohol strengths — free text answer.',
  },
  { question: 'community_alcohol_evidence_of_excess_drinking', value: 'YES_WITH_EVIDENCE' },

  // Health and wellbeing
  { question: 'health_wellbeing_any_mental_health_conditions', value: 'YES' },
  { question: 'health_wellbeing_attempted_suicide_or_suicidal_thoughts', value: 'YES' },
  { question: 'health_wellbeing_attempted_suicide_or_suicidal_thoughts_yes_details', value: 'suicidal thoughts' },
  { question: 'health_wellbeing_attitude_towards_self', value: 'SOME_NEGATIVE_ASPECTS' },
  { question: 'health_wellbeing_changes', value: 'MADE_CHANGES' },
  { question: 'health_wellbeing_changes_made_changes_details', value: 'made changes' },
  { question: 'health_wellbeing_coping_day_to_day_life', value: 'YES_SOME_DIFFICULTIES' },
  { question: 'health_wellbeing_gambling', value: 'YES_THEIR_GAMBLING' },
  { question: 'health_wellbeing_gambling_yes_their_gambling_details', value: 'their gambling' },
  { question: 'health_wellbeing_learning_difficulties', value: 'YES_SOME_DIFFICULTIES' },
  { question: 'health_wellbeing_learning_difficulties_yes_some_difficulties_details', value: 'slight learning impact' },
  { question: 'health_wellbeing_mental_health_condition', value: 'YES_ONGOING_SEVERE' },
  { question: 'health_wellbeing_mental_health_condition_yes_ongoing_severe_details', value: 'severe mental health' },
  { question: 'health_wellbeing_physical_health_condition', value: 'YES' },
  { question: 'health_wellbeing_physical_health_condition_yes_details', value: 'health conditions' },
  { question: 'health_wellbeing_practitioner_analysis_risk_of_reoffending', value: 'NO' },
  { question: 'health_wellbeing_practitioner_analysis_risk_of_serious_harm', value: 'NO' },
  { question: 'health_wellbeing_practitioner_analysis_strengths_or_protective_factors', value: 'NO' },
  { question: 'health_wellbeing_psychiatric_treatment', value: 'PENDING_TREATMENT' },
  { question: 'health_wellbeing_self_harmed', value: 'YES' },
  { question: 'health_wellbeing_self_harmed_yes_details', value: 'self harm' },

  // Personal Relationships & Community
  {
    question: 'community_personal_relationships_community_children_details',
    value: 'YES_CHILDREN_NOT_LIVING_WITH_POP',
  },
  {
    question: 'community_personal_relationships_community_children_details_yes_children_not_living_with_details',
    value: 'children not living with them — free text answer.',
  },
  { question: 'community_personal_relationships_community_manage_parental_responsibilities', value: 'SOMETIMES' },
  {
    question: 'community_personal_relationships_community_manage_parental_responsibilities_sometimes_details',
    value: 'sometimes parental — free text answer.',
  },
  { question: 'community_personal_relationships_community_parental_responsibilities', value: 'YES' },
  { question: 'personal_relationships_community_changes', value: 'DOES_NOT_WANT_TO_ANSWER' },
  {
    question: 'personal_relationships_community_changes_does_not_want_to_answer_details',
    value: 'declined to answer — free text answer.',
  },
  { question: 'personal_relationships_community_childhood', value: 'NEGATIVE_CHILDHOOD' },
  { question: 'personal_relationships_community_childhood_behaviour', value: 'YES' },
  {
    question: 'personal_relationships_community_childhood_behaviour_yes_details',
    value: 'childhood behaviour — free text answer.',
  },
  {
    question: 'personal_relationships_community_childhood_negative_childhood_details',
    value: 'childhood — free text answer.',
  },
  { question: 'personal_relationships_community_current_relationship', value: 'CONCERNS_HAPPY_RELATIONSHIP' },
  {
    question: 'personal_relationships_community_current_relationship_concerns_happy_relationship_details',
    value: 'happy but concerns — free text answer.',
  },
  { question: 'personal_relationships_community_family_relationship', value: 'MIXED_RELATIONSHIP' },
  {
    question: 'personal_relationships_community_family_relationship_mixed_relationship_details',
    value: 'mixed family — free text answer.',
  },
  { question: 'personal_relationships_community_intimate_relationship', value: 'UNSTABLE_RELATIONSHIPS' },
  {
    question: 'personal_relationships_community_intimate_relationship_unstable_relationships_details',
    value: 'unstable relationships — free text answer.',
  },
  { question: 'personal_relationships_community_practitioner_analysis_risk_of_reoffending', value: 'NO' },
  {
    question: 'personal_relationships_community_practitioner_analysis_risk_of_reoffending_no_details',
    value: 'no relationship reoffending — free text answer.',
  },
  { question: 'personal_relationships_community_practitioner_analysis_risk_of_serious_harm', value: 'NO' },
  {
    question: 'personal_relationships_community_practitioner_analysis_risk_of_serious_harm_no_details',
    value: 'no relationship serious harm — free text answer.',
  },
  { question: 'personal_relationships_community_practitioner_analysis_strengths_or_protective_factors', value: 'YES' },
  {
    question: 'personal_relationships_community_practitioner_analysis_strengths_or_protective_factors_yes_details',
    value: 'relationship strengths — free text answer.',
  },
  { question: 'personal_relationships_community_relationship_status', value: 'IN_RELATIONSHIP_LIVING_TOGETHER' },
  { question: 'personal_relationships_community_sense_of_belonging', value: 'belonging — free text answer.' },

  // Thinking behaviours and attitude
  { question: 'thinking_behaviours_attitudes_changes', value: 'NOT_APPLICABLE' },
  { question: 'thinking_behaviours_attitudes_consequences', value: 'SOMETIMES' },
  { question: 'thinking_behaviours_attitudes_criminal_behaviour', value: 'SOMETIMES' },
  { question: 'thinking_behaviours_attitudes_emotional_intimacy', value: 'UNKNOWN' },
  { question: 'thinking_behaviours_attitudes_hostile_orientation', value: 'SOME' },
  { question: 'thinking_behaviours_attitudes_impulsive_behaviour', value: 'YES' },
  { question: 'thinking_behaviours_attitudes_manipulative_predatory_behaviour', value: 'SOME' },
  {
    question: 'thinking_behaviours_attitudes_offence_related_sexual_interest',
    value: 'SOME_OFFENCE_RELATED_SEXUAL_INTEREST',
  },
  { question: 'thinking_behaviours_attitudes_offending_activities', value: 'YES_OFFENDING_ACTIVITIES' },
  { question: 'thinking_behaviours_attitudes_peer_pressure', value: 'SOME' },
  {
    question: 'thinking_behaviours_attitudes_peer_pressure_some_details',
    value: 'some peer pressure — free text answer.',
  },
  { question: 'thinking_behaviours_attitudes_peoples_views', value: 'SOMETIMES' },
  { question: 'thinking_behaviours_attitudes_practitioner_analysis_risk_of_reoffending', value: 'YES' },
  {
    question: 'thinking_behaviours_attitudes_practitioner_analysis_risk_of_reoffending_yes_details',
    value: 'thinking reoffending — free text answer.',
  },
  { question: 'thinking_behaviours_attitudes_practitioner_analysis_risk_of_serious_harm', value: 'YES' },
  {
    question: 'thinking_behaviours_attitudes_practitioner_analysis_risk_of_serious_harm_yes_details',
    value: 'thinking serious harm — free text answer.',
  },
  { question: 'thinking_behaviours_attitudes_practitioner_analysis_strengths_or_protective_factors', value: 'YES' },
  {
    question: 'thinking_behaviours_attitudes_practitioner_analysis_strengths_or_protective_factors_yes_details',
    value: 'thinking strengths — free text answer.',
  },
  { question: 'thinking_behaviours_attitudes_problem_solving', value: 'LIMITED_PROBLEM_SOLVING' },
  { question: 'thinking_behaviours_attitudes_risk_sexual_harm', value: 'YES' },
  { question: 'thinking_behaviours_attitudes_sexual_preoccupation', value: 'SOMETIMES' },
  { question: 'thinking_behaviours_attitudes_stable_behaviour', value: 'NO' },
  { question: 'thinking_behaviours_attitudes_supervision', value: 'UNSURE_SUPERVISION' },
  { question: 'thinking_behaviours_attitudes_temper_management', value: 'NO' },
  { question: 'thinking_behaviours_attitudes_violence_controlling_behaviour', value: 'SOMETIMES' },

  // Offence analysis
  { question: 'offence_analysis_accept_responsibility', value: 'NO' },
  { question: 'offence_analysis_description_of_offence', value: 'e2e test' },
  { question: 'offence_analysis_elements', value: ['ARSON'] },
  { question: 'offence_analysis_escalation', value: 'NO' },
  { question: 'offence_analysis_how_many_involved', value: 'NONE' },
  { question: 'offence_analysis_impact_on_victims', value: 'NO' },
  { question: 'offence_analysis_motivations', value: ['ADDICTIONS_OR_PERCEIVED_NEEDS'] },
  { question: 'offence_analysis_patterns_of_offending', value: 'e2e test' },
  { question: 'offence_analysis_perpetrator_of_domestic_abuse_victim', value: 'INTIMATE_PARTNER' },
  {
    question: 'offence_analysis_perpetrator_of_domestic_abuse_victim_intimate_partner_details',
    value: 'against intimate partner — free text answer.',
  },
  { question: 'offence_analysis_reason', value: 'e2e test' },
  { question: 'offence_analysis_risk', value: 'NO' },
  { question: 'offence_analysis_risk_no_details', value: 'e2e test' },
  { question: 'offence_analysis_victim_of_domestic_abuse', value: 'YES' },
  {
    question: 'offence_analysis_victim_of_domestic_abuse_intimate_partner_details',
    value: 'by intimate partner — free text answer.',
  },
  { question: 'offence_analysis_victim_of_domestic_abuse_who_committed_abuse', value: 'INTIMATE_PARTNER' },
  { question: 'offence_analysis_who_was_the_victim', value: ['ONE_OR_MORE_PERSON'] },

  { question: 'controlling_coercive_behaviour', value: 'YES' },
  { question: 'controlling_coercive_behaviour_yes_details', value: 'coercive behaviour — free text answer.' },
  { question: 'evidence_of_strangulation', value: 'YES' },
  { question: 'evidence_of_strangulation_yes_details', value: 'strangulation evidence — free text answer.' },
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
  { question: 'has_been_employed', value: 'has_been_employed' },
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
    question: 'offence_analysis_victim_of_domestic_abuse_type',
    value: 'FAMILY_MEMBER',
  },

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
