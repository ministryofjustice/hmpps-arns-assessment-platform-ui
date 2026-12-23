import { CommonOption } from '../forms/strengths-and-needs/versions/v2.0/constants/commonOption'
import { Question as AccommodationV2Question } from '../forms/strengths-and-needs/versions/v2.0/journeys/accommodation/constants/question'
import { Option as AccommodationV2Option } from '../forms/strengths-and-needs/versions/v2.0/journeys/accommodation/constants/option'
import { Question as FinanceV2Question } from '../forms/strengths-and-needs/versions/v2.0/journeys/finance/constants/question'
import { Question as EmploymentV2Question } from '../forms/strengths-and-needs/versions/v2.0/journeys/employment-and-education/constants/question'
import { Option as EmploymentV2Option } from '../forms/strengths-and-needs/versions/v2.0/journeys/employment-and-education/constants/option'
import { Question as HealthV2Question } from '../forms/strengths-and-needs/versions/v2.0/journeys/health-wellbeing/constants/question'
import { Option as HealthV2Option } from '../forms/strengths-and-needs/versions/v2.0/journeys/health-wellbeing/constants/option'
import { Question as PersonalRelationshipsV2Question } from '../forms/strengths-and-needs/versions/v2.0/journeys/personal-relationships-and-community/constants/question'
import { Option as PersonalRelationshipsV2Option } from '../forms/strengths-and-needs/versions/v2.0/journeys/personal-relationships-and-community/constants/option'
import { Question as AlcoholV2Question } from '../forms/strengths-and-needs/versions/v2.0/journeys/alcohol-use/constants/question'
import { Option as AlcoholV2Option } from '../forms/strengths-and-needs/versions/v2.0/journeys/alcohol-use/constants/option'
import { Question as ThinkingBehavioursV2Question } from '../forms/strengths-and-needs/versions/v2.0/journeys/thinking-behaviours-and-attitudes/constants/question'
import { Option as ThinkingBehavioursV2Option } from '../forms/strengths-and-needs/versions/v2.0/journeys/thinking-behaviours-and-attitudes/constants/option'
import { Option as DrugUseV2Option } from '../forms/strengths-and-needs/versions/v2.0/journeys/drug-use/constants/option'
import { Option as FinanceV2Option } from '../forms/strengths-and-needs/versions/v2.0/journeys/finance/constants/option'
import { Question as DrugUseV2Question } from '../forms/strengths-and-needs/versions/v2.0/journeys/drug-use/constants/question'

import { Question as AccommodationV1Question } from '../forms/strengths-and-needs/versions/v1.0/journeys/accommodation/constants/question'
import { Option as AccommodationV1Option } from '../forms/strengths-and-needs/versions/v1.0/journeys/accommodation/constants/option'
import { Question as FinanceV1Question } from '../forms/strengths-and-needs/versions/v1.0/journeys/finance/constants/question'
import { Question as EmploymentV1Question } from '../forms/strengths-and-needs/versions/v1.0/journeys/employment-and-education/constants/question'
import { Option as EmploymentV1Option } from '../forms/strengths-and-needs/versions/v1.0/journeys/employment-and-education/constants/option'
import { Question as HealthV1Question } from '../forms/strengths-and-needs/versions/v1.0/journeys/health-wellbeing/constants/question'
import { Option as HealthV1Option } from '../forms/strengths-and-needs/versions/v1.0/journeys/health-wellbeing/constants/option'
import { Question as PersonalRelationshipsV1Question } from '../forms/strengths-and-needs/versions/v1.0/journeys/personal-relationships-and-community/constants/question'
import { Option as PersonalRelationshipsV1Option } from '../forms/strengths-and-needs/versions/v1.0/journeys/personal-relationships-and-community/constants/option'
import { Question as AlcoholV1Question } from '../forms/strengths-and-needs/versions/v1.0/journeys/alcohol-use/constants/question'
import { Option as AlcoholV1Option } from '../forms/strengths-and-needs/versions/v1.0/journeys/alcohol-use/constants/option'
import { Question as ThinkingBehavioursV1Question } from '../forms/strengths-and-needs/versions/v1.0/journeys/thinking-behaviours-and-attitudes/constants/question'
import { Option as ThinkingBehavioursV1Option } from '../forms/strengths-and-needs/versions/v1.0/journeys/thinking-behaviours-and-attitudes/constants/option'
import { Option as DrugUseV1Option } from '../forms/strengths-and-needs/versions/v1.0/journeys/drug-use/constants/option'
import { Option as FinanceV1Option } from '../forms/strengths-and-needs/versions/v1.0/journeys/finance/constants/option'
import { Question as DrugUseV1Question } from '../forms/strengths-and-needs/versions/v1.0/journeys/drug-use/constants/question'
import { Question as OffenceV1Question } from '../forms/strengths-and-needs/versions/v1.0/journeys/offence-analysis/constants/question'
import { Option as OffenceV1Option } from '../forms/strengths-and-needs/versions/v1.0/journeys/offence-analysis/constants/option'
import { CustodyAddition, insertCustodyQuestion, replaceCustodyQuestion } from './sanV2TestUtils'

export type Answer = { question: string; value: string | string[] }
export const details = (label: string) => `${label} — free text answer.`
export const forDrug = (code: string, drug: string) => code.replace('%1', drug.toLowerCase())

const accommodationAnswers: Answer[] = [
  { question: AccommodationV2Question.community_current_accommodation, value: CommonOption.yes },
  { question: AccommodationV2Question.community_current_accommodation_settled, value: CommonOption.yes },
  { question: AccommodationV2Question.community_suitable_housing_location, value: CommonOption.no },
  {
    question: AccommodationV2Question.community_suitable_housing_location_concerns,
    value: [AccommodationV2Option.criminal_associates, AccommodationV2Option.victimisation, CommonOption.other],
  },
  {
    question: AccommodationV2Question.community_suitable_housing_location_concerns_other_details,
    value: details('location concerns other'),
  },
  { question: AccommodationV2Question.community_suitable_housing, value: CommonOption.no },
  {
    question: AccommodationV2Question.community_suitable_housing_concerns,
    value: [AccommodationV2Option.facilities, AccommodationV2Option.overcrowding, CommonOption.other],
  },
  {
    question: AccommodationV2Question.community_suitable_housing_concerns_other_details,
    value: details('housing concerns other'),
  },
  { question: AccommodationV2Question.accommodation_changes, value: CommonOption.making_changes },
  {
    question: AccommodationV2Question.accommodation_changes_making_changes_details,
    value: details('actively making changings'),
  },

  {
    question: AccommodationV2Question.accommodation_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.yes,
  },
  {
    question: AccommodationV2Question.accommodation_practitioner_analysis_strengths_or_protective_factors_yes_details,
    value: details('accommodation strengths'),
  },
  {
    question: AccommodationV2Question.accommodation_practitioner_analysis_risk_of_serious_harm,
    value: CommonOption.no,
  },
  {
    question: AccommodationV2Question.accommodation_practitioner_analysis_risk_of_serious_harm_no_details,
    value: details('no serious harm'),
  },
  {
    question: AccommodationV2Question.accommodation_practitioner_analysis_risk_of_reoffending,
    value: CommonOption.yes,
  },
  {
    question: AccommodationV2Question.accommodation_practitioner_analysis_risk_of_reoffending_yes_details,
    value: details('reoffending risk'),
  },

  {
    question: AccommodationV2Question.accommodation_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.yes,
  },
  {
    question: AccommodationV2Question.accommodation_practitioner_analysis_strengths_or_protective_factors_yes_details,
    value: details('accommodation strengths'),
  },
  {
    question: AccommodationV2Question.accommodation_practitioner_analysis_risk_of_serious_harm,
    value: CommonOption.no,
  },
  {
    question: AccommodationV2Question.accommodation_practitioner_analysis_risk_of_serious_harm_no_details,
    value: details('no serious harm'),
  },
  {
    question: AccommodationV2Question.accommodation_practitioner_analysis_risk_of_reoffending,
    value: CommonOption.yes,
  },
  {
    question: AccommodationV2Question.accommodation_practitioner_analysis_strengths_or_protective_factors_yes_details,
    value: details('reoffending risk'),
  },
]
const employmentAnswers: Answer[] = [
  { question: EmploymentV2Question.community_employment_status, value: EmploymentV2Option.employed_or_self_employed },
  { question: EmploymentV2Question.community_employment_history, value: EmploymentV2Option.stable },
  {
    question: EmploymentV2Question.community_employment_history_stable_details,
    value: details('Stable employment details'),
  },
  {
    question: EmploymentV2Question.community_employment_other_responsibilities,
    value: [EmploymentV2Option.carer, EmploymentV2Option.child, CommonOption.other],
  },
  {
    question: EmploymentV2Question.community_employment_other_responsibilities_carer_details,
    value: details('Carer responsibilities details'),
  },
  {
    question: EmploymentV2Question.community_employment_other_responsibilities_child_details,
    value: details('Child responsibilities details'),
  },
  {
    question: EmploymentV2Question.community_employment_other_responsibilities_other_details,
    value: details('Other responsibilities details'),
  },
  { question: EmploymentV2Question.education_academic_professional_vocational_qualifications, value: CommonOption.yes },
  { question: EmploymentV2Question.education_transferable_skills, value: CommonOption.yes },
  {
    question: EmploymentV2Question.education_transferable_skills_yes_details,
    value: details('Transferable skills details'),
  },
  {
    question: EmploymentV2Question.education_difficulties,
    value: EmploymentV2Option.reading,
  },
  {
    question: EmploymentV2Question.education_difficulties_reading_severity,
    value: EmploymentV2Option.significant_difficulties,
  },
  {
    question: EmploymentV2Question.employment_education_changes,
    value: CommonOption.made_changes,
  },
  {
    question: EmploymentV2Question.employment_changes_made_changes_details,
    value: details('Made changes details'),
  },
  {
    question: EmploymentV2Question.employment_education_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.no,
  },
  {
    question:
      EmploymentV2Question.employment_education_practitioner_analysis_strengths_or_protective_factors_no_details,
    value: details('no education strengths'),
  },
  {
    question: EmploymentV2Question.employment_education_practitioner_analysis_risk_of_serious_harm,
    value: CommonOption.yes,
  },
  {
    question: EmploymentV2Question.employment_education_practitioner_analysis_risk_of_serious_harm_yes_details,
    value: details('employment serious harm'),
  },
  {
    question: EmploymentV2Question.employment_education_practitioner_analysis_risk_of_reoffending,
    value: CommonOption.yes,
  },
  {
    question: EmploymentV2Question.employment_education_practitioner_analysis_risk_of_reoffending_yes_details,
    value: details('education reoffending'),
  },
]
const financeAnswers: Answer[] = [
  {
    question: FinanceV2Question.community_finance_income,
    value: [FinanceV2Option.employment, FinanceV2Option.family_or_friends, CommonOption.other],
  },
  // An optioned reveal inside a multi-select option.
  { question: FinanceV2Question.community_finance_income_friends_family_yes_details, value: CommonOption.yes },
  { question: FinanceV2Question.community_finance_income_other_details, value: details('other income') },
  { question: FinanceV2Question.finance_money_management, value: FinanceV2Option.fairly_bad },
  { question: FinanceV2Question.finance_money_management_fairly_bad_details, value: details('fairly bad with money') },
  // Finance debt answers include the selected debt type and its optional details.
  { question: FinanceV2Question.finance_debt, value: FinanceV2Option.yes_their_debt },
  {
    question: FinanceV2Question.finance_yes_their_type_of_debt,
    value: [FinanceV2Option.debt_to_others, FinanceV2Option.formal_debt],
  },
  { question: FinanceV2Question.finance_yes_their_type_of_debt_to_others_details, value: details('debt to others') },
  {
    question: FinanceV2Question.finance_yes_their_type_of_formal_debt_details,
    value: details('formal debt'),
  },
  {
    question: FinanceV2Question.finance_yes_someone_else_type_of_debt,
    value: [FinanceV2Option.debt_to_others, FinanceV2Option.formal_debt],
  },
  {
    question: FinanceV2Question.finance_yes_someone_else_type_of_debt_to_others_details,
    value: details('someone else debt to others'),
  },
  {
    question: FinanceV2Question.finance_yes_someone_elses_type_of_debt_formal_debt_details,
    value: details('someone else formal debt'),
  },
  { question: FinanceV2Question.finance_changes, value: CommonOption.thinking_about_making_changes },
  {
    question: FinanceV2Question.finance_changes_thinking_about_making_changes_details,
    value: details('thinking about it'),
  },
  // Analysis left deliberately partial.
  { question: FinanceV2Question.finance_practitioner_analysis_strengths_or_protective_factors, value: CommonOption.no },
  {
    question: FinanceV2Question.finance_practitioner_analysis_strengths_or_protective_factors_no_details,
    value: details('no finance strengths'),
  },
]
const drugUseAnswers: Answer[] = [
  { question: DrugUseV2Question.drug_use, value: CommonOption.yes },
  {
    question: DrugUseV2Question.select_misused_drugs,
    value: [DrugUseV2Option.cannabis, DrugUseV2Option.cocaine, DrugUseV2Option.heroin, DrugUseV2Option.other_drug],
  },
  {
    question: forDrug(DrugUseV2Question.drug_last_used_value, DrugUseV2Option.cannabis),
    value: DrugUseV2Option.last_six,
  },
  {
    question: forDrug(DrugUseV2Question.drug_last_used_value, DrugUseV2Option.cocaine),
    value: DrugUseV2Option.last_six,
  },
  // Used than 6 months ago, so it is never asked when it was injected.
  {
    question: forDrug(DrugUseV2Question.drug_last_used_value, DrugUseV2Option.heroin),
    value: DrugUseV2Option.more_than_six,
  },
  { question: DrugUseV2Question.other_drug_name, value: 'Calpol' },
  {
    question: forDrug(DrugUseV2Question.drug_last_used_value, DrugUseV2Option.other_drug),
    value: DrugUseV2Option.last_six,
  },
  // Asked once per drug on a later step, so they read under the drug itself.
  {
    question: forDrug(DrugUseV2Question.how_often_used_last_six_months_value, DrugUseV2Option.cannabis),
    value: DrugUseV2Option.daily,
  },
  {
    question: forDrug(DrugUseV2Question.how_often_used_last_six_months_details, DrugUseV2Option.cannabis),
    value: details('cannabis frequency'),
  },
  {
    question: forDrug(DrugUseV2Question.how_often_used_last_six_months_value, DrugUseV2Option.cocaine),
    value: DrugUseV2Option.occasionally,
  },
  {
    question: forDrug(DrugUseV2Question.how_often_not_used_last_six_months_value, DrugUseV2Option.heroin),
    value: DrugUseV2Option.monthly,
  },
  {
    question: forDrug(DrugUseV2Question.not_used_in_the_last_six_months_details, DrugUseV2Option.heroin),
    value: details('heroin frequency'),
  },
  {
    question: forDrug(DrugUseV2Question.how_often_used_last_six_months_value, DrugUseV2Option.other_drug),
    value: DrugUseV2Option.weekly,
  },
  // aCocaine is injectable but not injected; heroin was, before the last 6 months.
  { question: DrugUseV2Question.drugs_injected, value: [DrugUseV2Option.heroin, DrugUseV2Option.other_drug] },
  {
    question: forDrug(DrugUseV2Question.drugs_injected_value, DrugUseV2Option.heroin),
    value: DrugUseV2Option.more_than_six,
  },
  {
    question: forDrug(DrugUseV2Question.drugs_injected_value, DrugUseV2Option.other_drug),
    value: DrugUseV2Option.last_six,
  },
  { question: DrugUseV2Question.drugs_anything_helped_stop_or_reduce_use, value: CommonOption.yes },
  { question: DrugUseV2Question.drugs_anything_helped_stop_or_reduce_use_yes_details, value: details('in treatment') },
  {
    question: DrugUseV2Question.drugs_practitioner_analysis_motivated_to_stop,
    value: DrugUseV2Option.partial_motivation,
  },
  { question: DrugUseV2Question.drug_use_changes, value: CommonOption.making_changes },
  { question: DrugUseV2Question.drug_use_changes_making_changes_details, value: details('making changes') },
  {
    question: DrugUseV2Question.drug_use_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.yes,
  },
  {
    question: DrugUseV2Question.drug_use_practitioner_analysis_strengths_or_protective_factors_yes_details,
    value: details('drug strengths'),
  },
  { question: DrugUseV2Question.drug_use_practitioner_analysis_risk_of_serious_harm, value: CommonOption.yes },
  {
    question: DrugUseV2Question.drug_use_practitioner_analysis_risk_of_serious_harm_yes_details,
    value: details('drug serious harm'),
  },
  { question: DrugUseV2Question.drug_use_practitioner_analysis_risk_of_reoffending, value: CommonOption.yes },
  {
    question: DrugUseV2Question.drug_use_practitioner_analysis_risk_of_reoffending_yes_details,
    value: details('drug reoffending'),
  },
]
const alcoholAnswers: Answer[] = [
  { question: AlcoholV2Question.alcohol_current_issues, value: AlcoholV2Option.significant },
  {
    question: AlcoholV2Question.community_alcohol_evidence_of_excess_drinking,
    value: AlcoholV2Option.yes_with_evidence,
  },
  { question: AlcoholV2Question.alcohol_past_issues, value: CommonOption.yes },
  { question: AlcoholV2Question.alcohol_past_issues_yes_details, value: details('past alcohol issues') },
  { question: AlcoholV2Question.alcohol_stopped_or_reduced_past, value: CommonOption.yes },
  { question: AlcoholV2Question.alcohol_stopped_or_reduced_past_yes_details, value: details('has cut down before') },
  { question: AlcoholV2Question.alcohol_stopped_or_reduced, value: CommonOption.yes },
  { question: AlcoholV2Question.alcohol_stopped_or_reduced_yes_details, value: details('has cut down before') },
  { question: AlcoholV2Question.alcohol_use_changes, value: CommonOption.does_not_want_to_make_changes },
  {
    question: AlcoholV2Question.alcohol_changes_does_not_want_to_make_changes_details,
    value: details('does not want to change'),
  },
  {
    question: AlcoholV2Question.alcohol_use_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.no,
  },
  {
    question: AlcoholV2Question.alcohol_use_practitioner_analysis_strengths_or_protective_factors_no_details,
    value: details('no alcohol strengths'),
  },
  { question: AlcoholV2Question.alcohol_use_practitioner_analysis_risk_of_serious_harm, value: CommonOption.yes },
  {
    question: AlcoholV2Question.alcohol_use_practitioner_analysis_risk_of_serious_harm_yes_details,
    value: details('alcohol serious harm'),
  },
  { question: AlcoholV2Question.alcohol_use_practitioner_analysis_risk_of_reoffending, value: CommonOption.yes },
  {
    question: AlcoholV2Question.alcohol_use_practitioner_analysis_risk_of_reoffending_yes_details,
    value: details('alcohol reoffending'),
  },
]
// Deliberately stops before the practitioner analysis, so that heading and its
// list should be absent for this section.
const healthAnswers: Answer[] = [
  { question: HealthV2Question.health_wellbeing_physical_health_condition, value: CommonOption.yes },
  { question: HealthV2Question.health_wellbeing_physical_health_condition_yes_details, value: 'health conditions' },
  { question: HealthV2Question.health_wellbeing_mental_health_condition, value: CommonOption.yes },
  {
    question: HealthV2Question.health_wellbeing_mental_health_condition_description,
    value: HealthV2Option.yes_ongoing_severe,
  },
  {
    question: HealthV2Question.health_wellbeing_mental_health_condition_yes_ongoing_severe_details,
    value: 'severe mental health',
  },
  { question: HealthV2Question.health_wellbeing_psychiatric_treatment, value: CommonOption.yes },
  { question: HealthV2Question.health_wellbeing_learning_difficulties, value: HealthV2Option.yes_some_difficulties },
  {
    question: HealthV2Question.health_wellbeing_learning_difficulties_slightly_details,
    value: 'slight learning impact',
  },
  { question: HealthV2Question.health_wellbeing_coping_day_to_day_life, value: HealthV2Option.yes_some_difficulties },
  { question: HealthV2Question.health_wellbeing_gambling, value: HealthV2Option.yes_their_gambling },
  { question: HealthV2Question.health_wellbeing_gambling_yes_their_gambling_details, value: 'their gambling' },
  { question: HealthV2Question.health_wellbeing_attitude_towards_self, value: HealthV2Option.some_negative_aspects },
  { question: HealthV2Question.health_wellbeing_self_harmed, value: CommonOption.yes },
  { question: HealthV2Question.health_wellbeing_self_harmed_yes_details, value: 'self harm' },
  { question: HealthV2Question.health_wellbeing_attempted_suicide_or_suicidal_thoughts, value: CommonOption.yes },
  {
    question: HealthV2Question.health_wellbeing_attempted_suicide_or_suicidal_thoughts_yes_details,
    value: 'suicidal thoughts',
  },
  { question: HealthV2Question.health_wellbeing_changes, value: CommonOption.made_changes },
  { question: HealthV2Question.health_wellbeing_changes_made_changes_details, value: 'made changes' },
]
const personalAnswers: Answer[] = [
  {
    question: PersonalRelationshipsV2Question.community_personal_relationships_community_children_details,
    value: PersonalRelationshipsV2Option.yes_children_not_living_with_pop,
  },
  {
    question:
      PersonalRelationshipsV2Question.community_personal_relationships_community_children_details_yes_children_not_living_with_details,
    value: details('children not living with them'),
  },
  {
    question: PersonalRelationshipsV2Question.community_personal_relationships_community_parental_responsibilities,
    value: CommonOption.yes,
  },
  {
    question:
      PersonalRelationshipsV2Question.community_personal_relationships_community_manage_parental_responsibilities,
    value: PersonalRelationshipsV2Option.sometimes,
  },
  {
    question:
      PersonalRelationshipsV2Question.community_personal_relationships_community_manage_parental_responsibilities_sometimes_details,
    value: details('sometimes parental'),
  },
  {
    question: PersonalRelationshipsV2Question.personal_relationships_community_family_relationship,
    value: PersonalRelationshipsV2Option.mixed_relationship,
  },
  {
    question:
      PersonalRelationshipsV2Question.personal_relationships_community_family_relationship_mixed_relationship_details,
    value: details('mixed family'),
  },
  {
    question: PersonalRelationshipsV2Question.personal_relationships_community_childhood,
    value: PersonalRelationshipsV2Option.negative_childhood,
  },
  {
    question: PersonalRelationshipsV2Question.personal_relationships_community_childhood_negative_details,
    value: details('childhood'),
  },
  {
    question: PersonalRelationshipsV2Question.personal_relationships_community_childhood_behaviour,
    value: CommonOption.yes,
  },
  {
    question: PersonalRelationshipsV2Question.personal_relationships_community_childhood_behaviour_yes_details,
    value: details('childhood behaviour'),
  },
  {
    question: PersonalRelationshipsV2Question.personal_relationships_community_sense_of_belonging,
    value: details('belonging'),
  },
  {
    question: PersonalRelationshipsV2Question.personal_relationships_community_current_relationship,
    value: PersonalRelationshipsV2Option.concerns_happy_relationship,
  },
  {
    question: PersonalRelationshipsV2Question.personal_relationships_community_relationship_status,
    value: PersonalRelationshipsV2Option.in_relationship_living_together,
  },
  {
    question:
      PersonalRelationshipsV2Question.personal_relationships_community_current_relationship_concerns_happy_relationship_details,
    value: details('happy but concerns'),
  },
  {
    question: PersonalRelationshipsV2Question.personal_relationships_community_intimate_relationship,
    value: PersonalRelationshipsV2Option.unstable_relationships,
  },
  {
    question:
      PersonalRelationshipsV2Question.personal_relationships_community_intimate_relationship_unstable_history_details,
    value: details('unstable relationships'),
  },
  {
    question: PersonalRelationshipsV2Question.offence_analysis_perpetrator_of_domestic_abuse,
    value: CommonOption.yes,
  },
  {
    question: PersonalRelationshipsV2Question.offence_analysis_perpetrator_of_domestic_abuse_victim,
    value: PersonalRelationshipsV2Option.intimate_partner,
  },
  {
    question:
      PersonalRelationshipsV2Question.offence_analysis_perpetrator_of_domestic_abuse_victim_intimate_partner_details,
    value: details('against intimate partner'),
  },

  {
    question: PersonalRelationshipsV2Question.controlling_coercive_behaviour,
    value: CommonOption.yes,
  },
  {
    question: PersonalRelationshipsV2Question.controlling_coercive_behaviour_yes_details,
    value: details('coercive behaviour'),
  },
  { question: PersonalRelationshipsV2Question.evidence_of_strangulation, value: CommonOption.yes },
  {
    question: PersonalRelationshipsV2Question.evidence_of_strangulation_yes_details,
    value: details('strangulation evidence'),
  },
  {
    question: PersonalRelationshipsV2Question.offence_analysis_victim_of_domestic_abuse,
    value: CommonOption.yes,
  },
  {
    question: PersonalRelationshipsV2Question.offence_analysis_victim_of_domestic_abuse_who_committed_abuse,
    value: PersonalRelationshipsV2Option.intimate_partner,
  },
  {
    question: PersonalRelationshipsV2Question.offence_analysis_victim_of_domestic_abuse_intimate_partner_details,
    value: details('by intimate partner'),
  },
  {
    question: PersonalRelationshipsV2Question.personal_relationships_community_changes,
    value: CommonOption.does_not_want_to_answer,
  },
  {
    question: PersonalRelationshipsV2Question.personal_relationships_community_changes_does_not_want_to_answer_details,
    value: details('declined to answer'),
  },
  {
    question:
      PersonalRelationshipsV2Question.personal_relationships_community_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.yes,
  },
  {
    question:
      PersonalRelationshipsV2Question.personal_relationships_community_practitioner_analysis_strengths_or_protective_factors_yes_details,
    value: details('relationship strengths'),
  },
  {
    question:
      PersonalRelationshipsV2Question.personal_relationships_community_practitioner_analysis_risk_of_serious_harm,
    value: CommonOption.no,
  },
  {
    question:
      PersonalRelationshipsV2Question.personal_relationships_community_practitioner_analysis_risk_of_serious_harm_no_details,
    value: details('no relationship serious harm'),
  },
  {
    question:
      PersonalRelationshipsV2Question.personal_relationships_community_practitioner_analysis_risk_of_reoffending,
    value: CommonOption.no,
  },
  {
    question:
      PersonalRelationshipsV2Question.personal_relationships_community_practitioner_analysis_risk_of_reoffending_no_details,
    value: details('no relationship reoffending'),
  },
]
const thinkingAnswers: Answer[] = [
  {
    question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_consequences,
    value: ThinkingBehavioursV2Option.sometimes,
  },
  { question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_stable_behaviour, value: CommonOption.no },
  {
    question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_offending_activities,
    value: ThinkingBehavioursV2Option.yes_offending_activities,
  },
  {
    question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_peer_pressure,
    value: ThinkingBehavioursV2Option.some,
  },
  {
    question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_peer_pressure_some_details,
    value: details('some peer pressure'),
  },
  {
    question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_problem_solving,
    value: ThinkingBehavioursV2Option.limited_problem_solving,
  },
  {
    question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_peoples_views,
    value: ThinkingBehavioursV2Option.sometimes,
  },
  {
    question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_manipulative_predatory_behaviour,
    value: 'SOME',
  },
  { question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_temper_management, value: CommonOption.no },
  {
    question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_violence_controlling_behaviour,
    value: ThinkingBehavioursV2Option.sometimes,
  },
  { question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_impulsive_behaviour, value: CommonOption.yes },
  {
    question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_hostile_orientation,
    value: ThinkingBehavioursV2Option.some,
  },
  {
    question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_supervision,
    value: ThinkingBehavioursV2Option.unsure_supervision,
  },
  {
    question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_criminal_behaviour,
    value: ThinkingBehavioursV2Option.sometimes,
  },
  { question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_changes, value: CommonOption.not_applicable },
  { question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_risk_sexual_harm, value: CommonOption.yes },
  {
    question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_sexual_preoccupation,
    value: ThinkingBehavioursV2Option.sometimes,
  },
  {
    question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_offence_related_sexual_interest,
    value: ThinkingBehavioursV2Option.some_offence_related_sexual_interest,
  },
  {
    question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_emotional_intimacy,
    value: CommonOption.unknown,
  },
  {
    question:
      ThinkingBehavioursV2Question.thinking_behaviours_attitudes_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.yes,
  },
  {
    question:
      ThinkingBehavioursV2Question.thinking_behaviours_attitudes_practitioner_analysis_strengths_or_protective_factors_yes_details,
    value: details('thinking strengths'),
  },
  {
    question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_practitioner_analysis_risk_of_serious_harm,
    value: CommonOption.yes,
  },
  {
    question:
      ThinkingBehavioursV2Question.thinking_behaviours_attitudes_practitioner_analysis_risk_of_serious_harm_yes_details,
    value: details('thinking serious harm'),
  },
  {
    question: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_practitioner_analysis_risk_of_reoffending,
    value: CommonOption.yes,
  },
  {
    question:
      ThinkingBehavioursV2Question.thinking_behaviours_attitudes_practitioner_analysis_risk_of_reoffending_yes_details,
    value: details('thinking reoffending'),
  },
]

export const v2CommunityAnswers: Answer[] = [
  ...accommodationAnswers,
  ...employmentAnswers,
  ...financeAnswers,
  ...drugUseAnswers,
  ...alcoholAnswers,
  ...healthAnswers,
  ...personalAnswers,
  ...thinkingAnswers,
]

// All the custody questions that are added in the flows
// Able to specify exactly the position they need to be added
const custodyAdditions: CustodyAddition[] = [
  {
    previousQuestion: ThinkingBehavioursV2Question.thinking_behaviours_attitudes_peer_pressure,
    custodyAnswer: {
      question: ThinkingBehavioursV2Question.custody_thinking_behaviours_attitudes_known_associates,
      value: details('Known associates details'),
    },
  },
  {
    replaceQuestion: AlcoholV2Question.community_alcohol_evidence_of_excess_drinking,
    custodyAnswer: {
      question: AlcoholV2Question.custody_alcohol_evidence_of_excess_drinking,
      value: AlcoholV2Option.yes_with_evidence,
    },
  },
]

export const v2CustodyAnswers: Answer[] = (() => {
  const answers = [...v2CommunityAnswers]
  for (const addition of custodyAdditions) {
    if ('replaceQuestion' in addition) {
      replaceCustodyQuestion(answers, addition.replaceQuestion, addition.custodyAnswer)
    } else {
      insertCustodyQuestion(answers, addition.previousQuestion, addition.custodyAnswer)
    }
  }
  return answers
})()

export const v1Answers: Answer[] = [
  // Accommodation
  { question: AccommodationV1Question.living_with, value: [AccommodationV1Option.alone] },
  { question: AccommodationV1Question.suitable_housing, value: CommonOption.yes },
  { question: AccommodationV1Question.accommodation_changes, value: CommonOption.made_changes },
  { question: AccommodationV1Question.current_accommodation, value: AccommodationV1Option.settled },
  { question: AccommodationV1Question.suitable_housing_location, value: CommonOption.yes },
  { question: AccommodationV1Question.type_of_settled_accommodation, value: AccommodationV1Option.homeowner },
  {
    question: AccommodationV1Question.accommodation_practitioner_analysis_risk_of_reoffending,
    value: CommonOption.yes,
  },
  {
    question: AccommodationV1Question.accommodation_practitioner_analysis_risk_of_serious_harm,
    value: CommonOption.yes,
  },
  {
    question: AccommodationV1Question.accommodation_practitioner_analysis_risk_of_reoffending_yes_details,
    value: 'e2e test',
  },
  {
    question: AccommodationV1Question.accommodation_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.yes,
  },
  {
    question: AccommodationV1Question.accommodation_practitioner_analysis_risk_of_serious_harm_yes_details,
    value: 'e2e test',
  },
  {
    question: AccommodationV1Question.accommodation_practitioner_analysis_strengths_or_protective_factors_yes_details,
    value: 'e2e test',
  },

  // Employment & Education
  { question: EmploymentV1Question.employment_type, value: EmploymentV1Option.part_time },
  { question: EmploymentV1Question.employment_status, value: EmploymentV1Option.employed },
  { question: EmploymentV1Question.employment_history, value: EmploymentV1Option.stable },
  { question: EmploymentV1Question.education_experience, value: CommonOption.unknown },
  { question: EmploymentV1Question.employment_experience, value: CommonOption.unknown },
  { question: EmploymentV1Question.education_difficulties, value: [CommonOption.none] },
  { question: EmploymentV1Question.employment_education_changes, value: CommonOption.does_not_want_to_answer },
  { question: EmploymentV1Question.education_transferable_skills, value: CommonOption.no },
  { question: EmploymentV1Question.education_highest_level_completed, value: EmploymentV1Option.entry_level },
  { question: EmploymentV1Question.employment_other_responsibilities, value: [CommonOption.none] },
  { question: EmploymentV1Question.education_professional_or_vocational_qualifications, value: CommonOption.no },
  {
    question: EmploymentV1Question.employment_education_practitioner_analysis_risk_of_reoffending,
    value: CommonOption.yes,
  },
  {
    question: EmploymentV1Question.employment_education_practitioner_analysis_risk_of_serious_harm,
    value: CommonOption.yes,
  },
  {
    question: EmploymentV1Question.employment_education_practitioner_analysis_risk_of_reoffending_yes_details,
    value: 'e2e test',
  },
  {
    question: EmploymentV1Question.employment_education_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.yes,
  },
  {
    question: EmploymentV1Question.employment_education_practitioner_analysis_risk_of_serious_harm_yes_details,
    value: 'e2e test',
  },
  {
    question:
      EmploymentV1Question.employment_education_practitioner_analysis_strengths_or_protective_factors_yes_details,
    value: 'e2e test',
  },

  // Finance
  { question: FinanceV1Question.finance_debt, value: [CommonOption.unknown] },
  { question: FinanceV1Question.finance_income, value: [CommonOption.unknown] },
  { question: FinanceV1Question.finance_changes, value: CommonOption.does_not_want_to_make_changes },
  { question: FinanceV1Question.finance_gambling, value: [CommonOption.unknown] },
  { question: FinanceV1Question.finance_bank_account, value: CommonOption.unknown },
  { question: FinanceV1Question.finance_money_management, value: FinanceV1Option.bad },
  { question: FinanceV1Question.finance_practitioner_analysis_risk_of_reoffending, value: CommonOption.no },
  { question: FinanceV1Question.finance_practitioner_analysis_risk_of_serious_harm, value: CommonOption.no },
  { question: FinanceV1Question.finance_practitioner_analysis_strengths_or_protective_factors, value: CommonOption.no },

  // Drug Use
  { question: DrugUseV1Question.drug_use, value: CommonOption.yes },
  { question: DrugUseV1Question.drugs_injected, value: [DrugUseV1Option.amphetamines, DrugUseV1Option.other_drug] },
  { question: DrugUseV1Question.other_drug_name, value: 'other' },
  { question: DrugUseV1Question.drug_use_changes, value: CommonOption.made_changes },
  {
    question: DrugUseV1Question.select_misused_drugs,
    value: [DrugUseV1Option.amphetamines, DrugUseV1Option.other_drug],
  },
  { question: DrugUseV1Question.drugs_reasons_for_use, value: [DrugUseV1Option.cultural_or_religious] },
  {
    question: forDrug(DrugUseV1Question.drug_last_used_value, DrugUseV1Option.other_drug),
    value: DrugUseV1Option.last_six,
  },
  { question: DrugUseV1Question.drugs_affected_their_life, value: [DrugUseV1Option.behaviour] },
  {
    question: forDrug(DrugUseV1Question.drugs_injected_value, DrugUseV1Option.other_drug),
    value: [DrugUseV1Option.more_than_six],
  },
  {
    question: forDrug(DrugUseV1Question.drug_last_used_value, DrugUseV1Option.amphetamines),
    value: DrugUseV1Option.last_six,
  },
  {
    question: forDrug(DrugUseV1Question.drugs_injected_value, DrugUseV1Option.amphetamines),
    value: [DrugUseV1Option.last_six],
  },
  { question: DrugUseV1Question.drugs_is_receiving_treatment, value: CommonOption.yes },
  { question: DrugUseV1Question.drugs_reasons_for_use_details, value: 'test' },
  { question: DrugUseV1Question.drugs_affected_their_life_details, value: 'test' },
  { question: DrugUseV1Question.drugs_anything_helped_stop_or_reduce_use, value: 'test' },
  { question: DrugUseV1Question.drugs_is_receiving_treatment_yes_details, value: 'test' },
  {
    question: forDrug(DrugUseV1Question.how_often_used_value, DrugUseV1Option.other_drug),
    value: DrugUseV1Option.daily,
  },
  {
    question: forDrug(DrugUseV1Question.how_often_used_value, DrugUseV1Option.amphetamines),
    value: DrugUseV1Option.daily,
  },
  {
    question: DrugUseV1Question.drugs_practitioner_analysis_motivated_to_stop,
    value: DrugUseV1Option.partial_motivation,
  },
  { question: forDrug(DrugUseV1Question.how_often_used_details, DrugUseV1Option.other_drug), value: 'test' },
  { question: DrugUseV1Question.drug_use_practitioner_analysis_risk_of_reoffending, value: CommonOption.no },
  { question: DrugUseV1Question.drug_use_practitioner_analysis_risk_of_serious_harm, value: CommonOption.no },
  { question: forDrug(DrugUseV1Question.how_often_used_details, DrugUseV1Option.amphetamines), value: 'test' },
  {
    question: DrugUseV1Question.drug_use_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.no,
  },

  // Alcohol Use
  { question: AlcoholV1Question.alcohol_use, value: AlcoholV1Option.yes_within_last_three_months },
  { question: AlcoholV1Question.alcohol_units, value: AlcoholV1Option.units_1_to_2 },
  { question: AlcoholV1Question.alcohol_frequency, value: AlcoholV1Option.once_a_month_or_less },
  { question: AlcoholV1Question.alcohol_past_issues, value: CommonOption.yes },
  { question: AlcoholV1Question.alcohol_use_changes, value: CommonOption.does_not_want_to_answer },
  { question: AlcoholV1Question.alcohol_impact_of_use, value: [AlcoholV1Option.behavioural] },
  { question: AlcoholV1Question.alcohol_binge_drinking, value: CommonOption.yes },
  { question: AlcoholV1Question.alcohol_reasons_for_use, value: [AlcoholV1Option.cultural_or_religious] },
  { question: AlcoholV1Question.alcohol_stopped_or_reduced, value: CommonOption.yes },
  { question: AlcoholV1Question.alcohol_past_issues_yes_details, value: 'test' },
  { question: AlcoholV1Question.alcohol_binge_drinking_frequency, value: AlcoholV1Option.less_than_a_month },
  { question: AlcoholV1Question.alcohol_evidence_of_excess_drinking, value: AlcoholV1Option.no_evidence },
  { question: AlcoholV1Question.alcohol_stopped_or_reduced_yes_details, value: 'test' },
  { question: AlcoholV1Question.alcohol_use_changes_does_not_want_to_answer_details, value: 'test' },
  { question: AlcoholV1Question.alcohol_use_practitioner_analysis_risk_of_reoffending, value: CommonOption.no },
  { question: AlcoholV1Question.alcohol_use_practitioner_analysis_risk_of_serious_harm, value: CommonOption.no },
  {
    question: AlcoholV1Question.alcohol_use_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.no,
  },

  // Health & Wellbeing
  { question: HealthV1Question.health_wellbeing_changes, value: CommonOption.thinking_about_making_changes },
  { question: HealthV1Question.health_wellbeing_outlook, value: CommonOption.not_present },
  { question: HealthV1Question.health_wellbeing_self_harmed, value: CommonOption.no },
  { question: HealthV1Question.health_wellbeing_positive_factors, value: [HealthV1Option.relationships] },
  { question: HealthV1Question.health_wellbeing_attitude_towards_self, value: HealthV1Option.negative },
  { question: HealthV1Question.health_wellbeing_learning_difficulties, value: CommonOption.no },
  { question: HealthV1Question.health_wellbeing_coping_day_to_day_life, value: CommonOption.no },
  { question: HealthV1Question.health_wellbeing_head_injury_or_illness, value: CommonOption.no },
  { question: HealthV1Question.health_wellbeing_mental_health_condition, value: CommonOption.no },
  { question: HealthV1Question.health_wellbeing_neurodiverse_conditions, value: CommonOption.no },
  { question: HealthV1Question.health_wellbeing_physical_health_condition, value: CommonOption.no },
  { question: HealthV1Question.health_wellbeing_attempted_suicide_or_suicidal_thoughts, value: CommonOption.no },
  { question: HealthV1Question.health_wellbeing_practitioner_analysis_risk_of_reoffending, value: CommonOption.no },
  { question: HealthV1Question.health_wellbeing_practitioner_analysis_risk_of_serious_harm, value: CommonOption.no },
  {
    question: HealthV1Question.health_wellbeing_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.no,
  },

  // Personal Relationships & Community
  {
    question: PersonalRelationshipsV1Question.personal_relationships_community_changes,
    value: CommonOption.needs_help_to_make_changes,
  },
  {
    question: PersonalRelationshipsV1Question.personal_relationships_community_childhood,
    value: PersonalRelationshipsV1Option.negative_childhood,
  },
  {
    question: PersonalRelationshipsV1Question.personal_relationships_community_children_details,
    value: [PersonalRelationshipsV1Option.no_children],
  },
  {
    question: PersonalRelationshipsV1Question.personal_relationships_community_important_people,
    value: [PersonalRelationshipsV1Option.friends],
  },
  {
    question: PersonalRelationshipsV1Question.personal_relationships_community_childhood_behaviour,
    value: CommonOption.no,
  },
  {
    question: PersonalRelationshipsV1Question.personal_relationships_community_family_relationship,
    value: CommonOption.unknown,
  },
  {
    question: PersonalRelationshipsV1Question.personal_relationships_community_current_relationship,
    value: PersonalRelationshipsV1Option.unhappy_relationship,
  },
  {
    question: PersonalRelationshipsV1Question.personal_relationships_community_intimate_relationship,
    value: PersonalRelationshipsV1Option.unstable_relationships,
  },
  {
    question: PersonalRelationshipsV1Question.personal_relationships_community_challenges_intimate_relationship,
    value: 'e2e test',
  },
  {
    question:
      PersonalRelationshipsV1Question.personal_relationships_community_practitioner_analysis_risk_of_reoffending,
    value: CommonOption.no,
  },
  {
    question:
      PersonalRelationshipsV1Question.personal_relationships_community_practitioner_analysis_risk_of_serious_harm,
    value: CommonOption.no,
  },
  {
    question:
      PersonalRelationshipsV1Question.personal_relationships_community_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.no,
  },

  // Thinking, Behaviours & Attitudes
  {
    question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_changes,
    value: CommonOption.want_to_make_changes,
  },
  {
    question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_supervision,
    value: ThinkingBehavioursV1Option.no_supervision,
  },
  { question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_consequences, value: CommonOption.no },
  { question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_peer_pressure, value: CommonOption.no },
  { question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_peoples_views, value: CommonOption.no },
  { question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_problem_solving, value: CommonOption.no },
  { question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_risk_sexual_harm, value: CommonOption.no },
  { question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_stable_behaviour, value: CommonOption.no },
  {
    question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_positive_attitude,
    value: ThinkingBehavioursV1Option.negative_attitude_and_concerns,
  },
  { question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_temper_management, value: CommonOption.no },
  { question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_criminal_behaviour, value: CommonOption.yes },
  { question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_hostile_orientation, value: CommonOption.yes },
  { question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_impulsive_behaviour, value: CommonOption.yes },
  {
    question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_offending_activities,
    value: ThinkingBehavioursV1Option.yes_offending_activities,
  },
  {
    question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_violence_controlling_behaviour,
    value: ThinkingBehavioursV1Option.yes_violence,
  },
  {
    question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_manipulative_predatory_behaviour,
    value: CommonOption.yes,
  },
  {
    question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_practitioner_analysis_risk_of_reoffending,
    value: CommonOption.no,
  },
  {
    question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_practitioner_analysis_risk_of_serious_harm,
    value: CommonOption.no,
  },
  {
    question:
      ThinkingBehavioursV1Question.thinking_behaviours_attitudes_practitioner_analysis_strengths_or_protective_factors,
    value: CommonOption.no,
  },

  // Offence Analysis
  { question: OffenceV1Question.offence_analysis_risk, value: CommonOption.no },
  { question: OffenceV1Question.offence_analysis_reason, value: 'e2e test' },
  { question: OffenceV1Question.offence_analysis_elements, value: [OffenceV1Option.arson] },
  { question: OffenceV1Question.offence_analysis_escalation, value: CommonOption.no },
  { question: OffenceV1Question.offence_analysis_motivations, value: [OffenceV1Option.addictions_or_perceived_needs] },
  { question: OffenceV1Question.offence_analysis_risk_no_details, value: 'e2e test' },
  { question: OffenceV1Question.offence_analysis_how_many_involved, value: CommonOption.none },
  { question: OffenceV1Question.offence_analysis_impact_on_victims, value: CommonOption.no },
  { question: OffenceV1Question.offence_analysis_who_was_the_victim, value: [OffenceV1Option.one_or_more_person] },
  { question: OffenceV1Question.offence_analysis_accept_responsibility, value: CommonOption.no },
  { question: OffenceV1Question.offence_analysis_patterns_of_offending, value: 'e2e test' },
  { question: OffenceV1Question.offence_analysis_description_of_offence, value: 'e2e test' },
  { question: OffenceV1Question.offence_analysis_victim_of_domestic_abuse, value: CommonOption.no },
  { question: OffenceV1Question.offence_analysis_perpetrator_of_domestic_abuse, value: CommonOption.no },
]

export const v1AnswersShort: Answer[] = [
  // Accommodation
  {
    question: AccommodationV1Question.suitable_housing_location_concerns_other_details,
    value: details('Housing location concerns'),
  },
  {
    question: AccommodationV1Question.suitable_housing_location_concerns,
    value: [AccommodationV1Option.area_safety, CommonOption.other],
  },
  { question: AccommodationV1Question.suitable_housing_location, value: CommonOption.no },
  {
    question: AccommodationV1Question.suitable_housing_concerns_other_details,
    value: details('Housing concerns'),
  },
  {
    question: AccommodationV1Question.suitable_housing_concerns,
    value: [AccommodationV1Option.facilities, AccommodationV1Option.overcrowding, CommonOption.other],
  },
  {
    question: AccommodationV1Question.unsuitable_housing_concerns_other_details,
    value: details('Unsuitable housing concerns'),
  },
  { question: AccommodationV1Question.unsuitable_housing_concerns, value: AccommodationV1Option.facilities },
  { question: AccommodationV1Question.suitable_housing, value: AccommodationV1Option.yes_with_concerns },
  {
    question: AccommodationV1Question.no_accommodation_reason_other_details,
    value: details('No accommodation reason'),
  },
  { question: AccommodationV1Question.no_accommodation_reason, value: AccommodationV1Option.alcohol_problems },

  // Employment & Education
  { question: EmploymentV1Question.employment_other_responsibilities, value: EmploymentV1Option.carer },
  { question: EmploymentV1Question.employment_history, value: EmploymentV1Option.periods_of_instability },
  { question: EmploymentV1Question.employment_history_stable_details, value: details('Employment history') },
  {
    question: EmploymentV1Question.employment_history_periods_of_instability_details,
    value: details('Employment periods of instability'),
  },
  { question: EmploymentV1Question.employment_history_unstable_details, value: details('Employment unstable') },
  { question: EmploymentV1Question.employment_history_unknown_details, value: details('Employment unknown') },
  {
    question: EmploymentV1Question.employment_other_responsibilities_carer_details,
    value: details('Employment carer'),
  },
  {
    question: EmploymentV1Question.employment_other_responsibilities_child_details,
    value: details('Employment child'),
  },
  {
    question: EmploymentV1Question.employment_other_responsibilities_volunteer_details,
    value: details('Employment volunteer'),
  },
  {
    question: EmploymentV1Question.employment_other_responsibilities_other_details,
    value: details('Employment other'),
  },
  {
    question: EmploymentV1Question.employment_education_changes_made_changes_details,
    value: details('Made changes details'),
  },
  {
    question: EmploymentV1Question.employment_education_changes_making_changes_details,
    value: details('Making changes details'),
  },
  {
    question: EmploymentV1Question.employment_education_changes_want_to_make_changes_details,
    value: details('Want to make changes details'),
  },
  {
    question: EmploymentV1Question.employment_education_changes_needs_help_to_make_changes_details,
    value: details('Needs help making changes details'),
  },
  {
    question: EmploymentV1Question.employment_education_changes_thinking_about_making_changes_details,
    value: details('Thinking about making changes details'),
  },
  {
    question: EmploymentV1Question.employment_education_changes_does_not_want_to_make_changes_details,
    value: details('Does not want to make changes details'),
  },
  {
    question: EmploymentV1Question.employment_education_changes_does_not_want_to_answer_details,
    value: details('Does not want to answer details'),
  },

  // Health and Wellbeing
  {
    question: FinanceV1Question.finance_gambling,
    value: FinanceV1Option.yes_their_gambling,
  },
  {
    question: FinanceV1Question.finance_gambling_yes_their_gambling_details,
    value: details('Their gambling details'),
  },
  {
    question: FinanceV1Question.finance_gambling_yes_someone_elses_gambling_details,
    value: details('Someone else gambling details'),
  },
  {
    question: FinanceV1Question.finance_gambling_unknown_details,
    value: details('Gambling unknown details'),
  },
  {
    question: HealthV1Question.health_wellbeing_learning_difficulties_yes_significant_difficulties_details,
    value: details('Significant learning difficulties details'),
  },
  {
    question: HealthV1Question.health_wellbeing_learning_difficulties_yes_some_difficulties_details,
    value: details('Some learning difficulties details'),
  },

  // Drug Use
  {
    question: DrugUseV1Question.drugs_is_receiving_treatment,
    value: CommonOption.yes,
  },
  {
    question: DrugUseV1Question.drugs_is_receiving_treatment_yes_details,
    value: details('Is receiving treatment details'),
  },

  // Finance
  {
    question: FinanceV1Question.finance_income,
    value: [FinanceV1Option.employment, FinanceV1Option.family_or_friends, CommonOption.other],
  },
  { question: FinanceV1Question.finance_income_no_money_details, value: details('Finance no money') },
  { question: FinanceV1Question.finance_income_other_details, value: details('other income') },
  { question: FinanceV1Question.family_or_friends_details, value: details('Family or friends details') },
  {
    question: FinanceV1Question.yes_type_of_debt,
    value: [FinanceV1Option.debt_to_others],
  },
  {
    question: FinanceV1Question.yes_type_of_debt_debt_to_others_details,
    value: details('Debt to others details'),
  },
  {
    question: FinanceV1Question.yes_type_of_debt_formal_debt_details,
    value: details('Formal debt details'),
  },
  {
    question: FinanceV1Question.yes_someone_elses_type_of_debt,
    value: [FinanceV1Option.formal_debt],
  },
  {
    question: FinanceV1Question.yes_someone_elses_type_of_debt_debt_to_others_details,
    value: details('Someone else debt to others details'),
  },
  {
    question: FinanceV1Question.yes_someone_elses_type_of_debt_formal_debt_details,
    value: details('Someone else formal debt details'),
  },

  // Alcohol
  { question: AlcoholV1Question.alcohol_evidence_of_excess_drinking, value: AlcoholV1Option.yes_with_evidence },
  { question: AlcoholV1Question.alcohol_use_changes_made_changes_details, value: details('Made changes details') },
  { question: AlcoholV1Question.alcohol_use_changes_making_changes_details, value: details('Making changes details') },
  {
    question: AlcoholV1Question.alcohol_use_changes_want_to_make_changes_details,
    value: details('Want to make changes details'),
  },
  {
    question: AlcoholV1Question.alcohol_use_changes_needs_help_to_make_changes_details,
    value: details('Needs help to make changes details'),
  },
  {
    question: AlcoholV1Question.alcohol_use_changes_thinking_about_making_changes_details,
    value: details('Thinking about making changes details'),
  },
  {
    question: AlcoholV1Question.alcohol_use_changes_does_not_want_to_make_changes_details,
    value: details('Does not want to make changes details'),
  },
  {
    question: AlcoholV1Question.alcohol_use_changes_does_not_want_to_answer_details,
    value: details('Does not want to answer details'),
  },

  // Personal Relationships & Community
  {
    question: PersonalRelationshipsV1Question.personal_relationships_community_parental_responsibilities,
    value: PersonalRelationshipsV1Option.sometimes,
  },
  {
    question: PersonalRelationshipsV1Question.personal_relationships_community_parental_responsibilities_yes_details,
    value: details('Personal parental responsibilities yes'),
  },
  {
    question:
      PersonalRelationshipsV1Question.personal_relationships_community_parental_responsibilities_sometimes_details,
    value: details('sometimes parental'),
  },
  {
    question: PersonalRelationshipsV1Question.personal_relationships_community_parental_responsibilities_no_details,
    value: details('Personal parental responsibilities no'),
  },
  {
    question:
      PersonalRelationshipsV1Question.personal_relationships_community_children_details_yes_children_living_with_pop_details,
    value: details('Living with pop details'),
  },
  {
    question:
      PersonalRelationshipsV1Question.personal_relationships_community_children_details_yes_children_not_living_with_pop_details,
    value: details('Not living with pop details'),
  },
  {
    question: OffenceV1Question.offence_analysis_victim_of_domestic_abuse_type,
    value: OffenceV1Option.family_member,
  },
  {
    question: PersonalRelationshipsV1Question.personal_relationships_community_childhood_positive_childhood_details,
    value: details('Positive childhood details'),
  },
  {
    question: PersonalRelationshipsV1Question.personal_relationships_community_childhood_mixed_childhood_details,
    value: details('Mixed childhood details'),
  },
  {
    question: PersonalRelationshipsV1Question.personal_relationships_community_childhood_negative_childhood_details,
    value: details('Negative childhood details'),
  },
  {
    question:
      PersonalRelationshipsV1Question.personal_relationships_community_intimate_relationship_stable_relationships_details,
    value: details('Stable intimate relationships details'),
  },
  {
    question:
      PersonalRelationshipsV1Question.personal_relationships_community_intimate_relationship_positive_and_negative_relationships_details,
    value: details('Positive and negative intimate relationships details'),
  },
  {
    question:
      PersonalRelationshipsV1Question.personal_relationships_community_intimate_relationship_unstable_relationships_details,
    value: details('Unstable intimate relationship details'),
  },
  {
    question: OffenceV1Question.offence_analysis_perpetrator_of_domestic_abuse_type_family_member_details,
    value: details('Perpetrator abuse type family member details'),
  },
  {
    question: OffenceV1Question.offence_analysis_perpetrator_of_domestic_abuse_type_intimate_partner_details,
    value: details('Perpetrator abuse type details'),
  },
  {
    question: OffenceV1Question.offence_analysis_victim_of_domestic_abuse_type_family_member_details,
    value: details('Victim abuse type family member details'),
  },
  {
    question: OffenceV1Question.offence_analysis_victim_of_domestic_abuse_type_intimate_partner_details,
    value: details('Victim abuse type intimate partner details'),
  },

  // Thinking behaviours and attitudes
  {
    question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_peer_pressure_yes_details,
    value: details('No significant influence details'),
  },
  {
    question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_peer_pressure_no_details,
    value: details('Significant influence details'),
  },

  // Special cases ( Should be handled by customHandler )
  { question: AccommodationV1Question.current_accommodation, value: AccommodationV1Option.temporary },
  { question: EmploymentV1Question.employment_status, value: EmploymentV1Option.employed },

  // Unmapped keys ( should transfer 1:1)
  { question: AlcoholV1Question.alcohol_past_issues, value: CommonOption.yes },
  { question: DrugUseV1Question.drug_use, value: CommonOption.yes },
  { question: FinanceV1Question.finance_money_management, value: FinanceV1Option.fairly_bad },
  {
    question: ThinkingBehavioursV1Question.thinking_behaviours_attitudes_consequences,
    value: ThinkingBehavioursV1Option.sometimes,
  },

  // Excluded keys (should NOT transfer)
  { question: AccommodationV1Question.type_of_temporary_accommodation, value: AccommodationV1Option.cas3 },
  { question: AlcoholV1Question.alcohol_use, value: AlcoholV1Option.yes_within_last_three_months },
  { question: EmploymentV1Question.education_experience, value: EmploymentV1Option.negative },
  { question: FinanceV1Question.finance_bank_account, value: CommonOption.no },
  { question: PersonalRelationshipsV1Question.personal_relationships_community_belonging, value: details('belonging') },
]

export const customHandlerCases = {
  [AccommodationV1Question.current_accommodation]: [
    {
      value: AccommodationV1Option.settled,
      expected: {
        [AccommodationV2Question.community_current_accommodation]: CommonOption.yes,
        [AccommodationV2Question.community_current_accommodation_settled]: CommonOption.yes,
      },
    },
    {
      value: AccommodationV1Option.temporary,
      expected: {
        [AccommodationV2Question.community_current_accommodation]: CommonOption.yes,
        [AccommodationV2Question.community_current_accommodation_settled]: CommonOption.no,
      },
    },
    {
      value: CommonOption.no,
      expected: {
        [AccommodationV2Question.community_current_accommodation]: CommonOption.no,
      },
    },
  ],
  [EmploymentV1Question.employment_status]: [
    {
      value: EmploymentV1Option.employed,
      expected: {
        [EmploymentV2Question.community_employment_status]: EmploymentV2Option.employed_or_self_employed,
      },
    },
    {
      value: EmploymentV1Option.self_employed,
      expected: {
        [EmploymentV2Question.community_employment_status]: EmploymentV2Option.employed_or_self_employed,
      },
    },
    {
      value: EmploymentV1Option.retired,
      expected: {
        [EmploymentV2Question.community_employment_status]: EmploymentV2Option.retired,
      },
    },
    {
      value: EmploymentV1Option.currently_unavailable_for_work,
      expected: {
        [EmploymentV2Question.community_employment_status]: EmploymentV2Option.currently_unavailable_for_work,
      },
    },
    {
      value: EmploymentV1Option.unemployed_not_looking_for_work,
      expected: {
        [EmploymentV2Question.community_employment_status]: EmploymentV2Option.unemployed,
      },
    },
    {
      value: EmploymentV1Option.unemployed_looking_for_work,
      expected: {
        [EmploymentV2Question.community_employment_status]: EmploymentV2Option.unemployed,
      },
    },
  ],
}
