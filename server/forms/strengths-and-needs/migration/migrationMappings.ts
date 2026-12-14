import { Question as AccommodationQuestion } from '../versions/v2.0/journeys/accommodation/constants/question'
import { Question as EmploymentQuestion } from '../versions/v2.0/journeys/employment-and-education/constants/question'
import { Question as DrugUseQuestion } from '../versions/v2.0/journeys/drug-use/constants/question'
import { Question as FinanceQuestion } from '../versions/v2.0/journeys/finance/constants/question'
import { Question as AlcoholQuestion } from '../versions/v2.0/journeys/alcohol-use/constants/question'
import { Question as PersonalQuestion } from '../versions/v2.0/journeys/personal-relationships-and-community/constants/question'
import { Question as OffenceQuestion } from '../versions/v2.0/journeys/offence-analysis/constants/question'
import { Question as ThinkingQuestion } from '../versions/v2.0/journeys/thinking-behaviours-and-attitudes/constants/question'

export const v1toV2Mappings: Record<string, string | undefined> = {
  // Accommodation
  suitable_housing_location_concerns_other_details:
    AccommodationQuestion.community_suitable_housing_location_concerns_other_details,
  suitable_housing_location_concerns: AccommodationQuestion.community_suitable_housing_location_concerns,
  suitable_housing_location: AccommodationQuestion.community_suitable_housing_location,
  suitable_housing_concerns_other_details: AccommodationQuestion.community_suitable_housing_concerns_other_details,
  suitable_housing_concerns: AccommodationQuestion.community_suitable_housing_concerns,
  unsuitable_housing_concerns_other_details: AccommodationQuestion.community_unsuitable_housing_concerns_other_details,
  unsuitable_housing_concerns: AccommodationQuestion.community_unsuitable_housing_concerns,
  suitable_housing: AccommodationQuestion.community_suitable_housing,
  no_accommodation_reason_other_details: AccommodationQuestion.community_no_accommodation_reason_other_details,
  no_accommodation_reason: AccommodationQuestion.community_no_accommodation_reason,

  // Employment & Education
  employment_other_responsibilities: EmploymentQuestion.community_employment_other_responsibilities,
  employment_history: EmploymentQuestion.community_employment_history,
  employment_history_stable_details: EmploymentQuestion.community_employment_history_stable_details,
  employment_history_periods_of_instability_details:
    EmploymentQuestion.community_employment_history_periods_of_instability_details,
  employment_history_unstable_details: EmploymentQuestion.community_employment_history_unstable_details,
  employment_history_unknown_details: EmploymentQuestion.community_employment_history_unknown_details,
  employment_other_responsibilities_carer_details:
    EmploymentQuestion.community_employment_other_responsibilities_carer_details,
  employment_other_responsibilities_child_details:
    EmploymentQuestion.community_employment_other_responsibilities_child_details,
  employment_other_responsibilities_studying_details:
    EmploymentQuestion.community_employment_other_responsibilities_studying_details,
  employment_other_responsibilities_volunteer_details:
    EmploymentQuestion.community_employment_other_responsibilities_volunteer_details,
  employment_other_responsibilities_other_details:
    EmploymentQuestion.community_employment_other_responsibilities_other_details,
  employment_education_changes_does_not_want_to_answer_details:
    EmploymentQuestion.employment_changes_does_not_want_to_answer_details,
  employment_education_changes_does_not_want_to_make_changes_details:
    EmploymentQuestion.employment_changes_does_not_want_to_make_changes_details,
  employment_education_changes_thinking_about_making_changes_details:
    EmploymentQuestion.employment_changes_thinking_about_making_changes_details,
  employment_education_changes_needs_help_to_make_changes_details:
    EmploymentQuestion.employment_changes_needs_help_to_make_changes_details,
  employment_education_changes_want_to_make_changes_details:
    EmploymentQuestion.employment_changes_want_to_make_changes_details,
  employment_education_changes_making_changes_details: EmploymentQuestion.employment_changes_making_changes_details,
  employment_education_changes_made_changes_details: EmploymentQuestion.employment_changes_made_changes_details,

  // Drug Use
  'how_often_used_last_six_months_%1': DrugUseQuestion.how_often_used_value,
  'how_often_used_last_six_months_%1_details': DrugUseQuestion.how_often_used_details,

  // Finance
  finance_income: FinanceQuestion.community_finance_income,
  finance_income_no_money_details: FinanceQuestion.community_finance_income_no_money_details,
  finance_income_other_details: FinanceQuestion.community_finance_income_other_details,

  // Alcohol
  alcohol_evidence_of_excess_drinking: AlcoholQuestion.community_alcohol_evidence_of_excess_drinking,

  // Personal Relationships & Community
  personal_relationships_community_parental_responsibilities:
    PersonalQuestion.community_personal_relationships_community_manage_parental_responsibilities,
  personal_relationships_community_parental_responsibilities_yes_details:
    PersonalQuestion.community_personal_relationships_community_manage_parental_responsibilities_yes_details,
  personal_relationships_community_parental_responsibilities_sometimes_details:
    PersonalQuestion.community_personal_relationships_community_manage_parental_responsibilities_sometimes_details,
  personal_relationships_community_parental_responsibilities_no_details:
    PersonalQuestion.community_personal_relationships_community_manage_parental_responsibilities_no_details,
  personal_relationships_community_children_details:
    PersonalQuestion.community_personal_relationships_community_children_details,
  personal_relationships_community_children_details_yes_children_living_with_pop_details:
    PersonalQuestion.community_personal_relationships_community_children_details_yes_children_living_with_details,
  personal_relationships_community_children_details_yes_children_not_living_with_pop_details:
    PersonalQuestion.community_personal_relationships_community_children_details_yes_children_not_living_with_details,
  offence_analysis_victim_of_domestic_abuse_type:
    PersonalQuestion.offence_analysis_victim_of_domestic_abuse_who_committed_abuse,

  // Thinking behaviours and attitudes
  thinking_behaviours_attitudes_peer_pressure_yes_details:
    ThinkingQuestion.thinking_behaviours_attitudes_peer_pressure_significant_influence_details,
  thinking_behaviours_attitudes_peer_pressure_no_details:
    ThinkingQuestion.thinking_behaviours_attitudes_peer_pressure_no_significant_influence_details,

  // Offence
  offence_weapon_details: OffenceQuestion.offence_analysis_elements_weapon_details,

  // Not in v2
  short_term_accommodation_end_date: undefined,
  type_of_temporary_accommodation: undefined,
  approved_premises_end_date: undefined,
  cas2_end_date: undefined,
  cas3_end_date: undefined,
  immigration_accommodation_end_date: undefined,
  type_of_settled_accommodation: undefined,
  type_of_no_accommodation: undefined,
  living_with_partner_details: undefined,
  living_with_other_details: undefined,
  living_with: undefined,
  future_accommodation_type_awaiting_assessment_details: undefined,
  future_accommodation_type_awaiting_placement_details: undefined,
  future_accommodation_type_other_details: undefined,
  future_accommodation_type: undefined,
  suitable_housing_planned: undefined,
  past_accommodation_details: undefined,
  alcohol_use: undefined,
  alcohol_frequency: undefined,
  alcohol_units: undefined,
  alcohol_binge_drinking: undefined,
  alcohol_binge_drinking_frequency: undefined,
  alcohol_reasons_for_use: undefined,
  alcohol_reasons_for_use_other_details: undefined,
  alcohol_impact_of_use: undefined,
  alcohol_impact_of_use_other_details: undefined,
  employment_type: undefined,
  employment_area: undefined,
  education_experience: undefined,
  education_experience_negative_details: undefined,
  education_experience_mostly_negative_details: undefined,
  education_experience_positive_and_negative_details: undefined,
  education_experience_mostly_positive_details: undefined,
  education_experience_positive_details: undefined,
  employment_experience: undefined,
  employment_experience_negative_details: undefined,
  employment_experience_mostly_negative_details: undefined,
  employment_experience_positive_and_negative_details: undefined,
  employment_experience_mostly_positive_details: undefined,
  employment_experience_positive_details: undefined,
  // TODO ACT-836 Special mapping case mapping
  has_been_employed: undefined,
  education_professional_or_vocational_qualifications: undefined,
  education_professional_or_vocational_qualifications_yes_details: undefined,
  education_highest_level_completed: undefined,
  health_wellbeing_prescribed_medication_physical_conditions: undefined,
  health_wellbeing_prescribed_medication_mental_conditions: undefined,
  health_wellbeing_head_injury_or_illness: undefined,
  health_wellbeing_neurodiverse_conditions_yes_details: undefined,
  health_wellbeing_neurodiverse_conditions: undefined,
  health_wellbeing_outlook: undefined,
  health_wellbeing_positive_factors_other_details: undefined,
  health_wellbeing_positive_factors: undefined,
  health_wellbeing_mental_health_condition_undiagnosed_details: undefined,
  offence_analysis_perpetrator_of_domestic_abuse: undefined,
  offence_analysis_perpetrator_of_domestic_abuse_type: undefined,
  offence_analysis_perpetrator_of_domestic_abuse_type_family_member_details: undefined,
  offence_analysis_perpetrator_of_domestic_abuse_type_intimate_partner_details: undefined,
  offence_analysis_perpetrator_of_domestic_abuse_type_family_member_and_intimate_partner_details: undefined,
  offence_analysis_victim_of_domestic_abuse_type_family_member_details: undefined,
  offence_analysis_victim_of_domestic_abuse_type_intimate_partner_details: undefined,
  offence_analysis_victim_of_domestic_abuse_type_family_member_and_intimate_partner_details: undefined,
  personal_relationships_community_important_people: undefined,
  personal_relationships_community_important_people_partner_intimate_relationship_details: undefined,
  personal_relationships_community_important_people_child_parental_responsibilities_details: undefined,
  personal_relationships_community_important_people_other_children_details: undefined,
  personal_relationships_community_important_people_family_details: undefined,
  personal_relationships_community_important_people_friends_details: undefined,
  personal_relationships_community_important_people_other_details: undefined,
  personal_relationships_community_challenges_intimate_relationship: undefined,
  thinking_behaviours_attitudes_positive_attitude: undefined,
  type_of_temporary_drugs: undefined,
  how_often_used_last_six_months: undefined,
  how_often_used_other: undefined,
  not_used_in_last_six_months_details: undefined,
  drugs_is_receiving_treatment: undefined,
  drugs_is_receiving_treatment_yes_details: undefined,
  drugs_is_receiving_treatment_no_details: undefined,
  drugs_reasons_for_use: undefined,
  drugs_reasons_for_use_details: undefined,
  drugs_affected_their_life: undefined,
  drugs_affected_their_life_details: undefined,
  drugs_what_could_help_not_use_drugs_in_future: undefined,
  drugs_practitioner_analysis_motivated_to_stop: undefined,
  family_or_friends_details: undefined,
  finance_bank_account: undefined,
  finance_gambling: undefined,
  finance_gambling_yes_their_gambling_details: undefined,
  finance_gambling_yes_someone_elses_gambling_details: undefined,
  finance_gambling_unknown_details: undefined,
  finance_money_management_bad_details: undefined,
  personal_relationships_community_children_details_yes_children_visiting_details: undefined,
  personal_relationships_community_childhood_behaviour_no_details: undefined,
  personal_relationships_community_belonging: undefined,
}

export default v1toV2Mappings
