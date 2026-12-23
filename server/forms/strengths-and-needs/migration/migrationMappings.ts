import { Question as AccommodationV2Question } from '../versions/v2.0/journeys/accommodation/constants/question'
import { Question as EmploymentV2Question } from '../versions/v2.0/journeys/employment-and-education/constants/question'
import { Question as HealthV2Question } from '../versions/v2.0/journeys/health-wellbeing/constants/question'
import { Question as DrugUseV2Question } from '../versions/v2.0/journeys/drug-use/constants/question'
import { Question as FinanceV2Question } from '../versions/v2.0/journeys/finance/constants/question'
import { Question as AlcoholV2Question } from '../versions/v2.0/journeys/alcohol-use/constants/question'
import { Question as PersonalV2Question } from '../versions/v2.0/journeys/personal-relationships-and-community/constants/question'
import { Question as ThinkingV2Question } from '../versions/v2.0/journeys/thinking-behaviours-and-attitudes/constants/question'

import { Question as AccommodationV1Question } from '../versions/v1.0/journeys/accommodation/constants/question'
import { Question as EmploymentV1Question } from '../versions/v1.0/journeys/employment-and-education/constants/question'
import { Question as DrugUseV1Question } from '../versions/v1.0/journeys/drug-use/constants/question'
import { Question as FinanceV1Question } from '../versions/v1.0/journeys/finance/constants/question'
import { Question as AlcoholV1Question } from '../versions/v1.0/journeys/alcohol-use/constants/question'
import { Question as PersonalV1Question } from '../versions/v1.0/journeys/personal-relationships-and-community/constants/question'
import { Question as ThinkingV1Question } from '../versions/v1.0/journeys/thinking-behaviours-and-attitudes/constants/question'
import { Question as HealthV1Question } from '../versions/v1.0/journeys/health-wellbeing/constants/question'
import { Question as OffenceV1Question } from '../versions/v1.0/journeys/offence-analysis/constants/question'

export const v1toV2Mappings: Record<string, string | undefined> = {
  // Accommodation
  [AccommodationV1Question.suitable_housing_location_concerns_other_details]:
    AccommodationV2Question.community_suitable_housing_location_concerns_other_details,
  [AccommodationV1Question.suitable_housing_location_concerns]:
    AccommodationV2Question.community_suitable_housing_location_concerns,
  [AccommodationV1Question.suitable_housing_location]: AccommodationV2Question.community_suitable_housing_location,
  [AccommodationV1Question.suitable_housing_concerns_other_details]:
    AccommodationV2Question.community_suitable_housing_concerns_other_details,
  [AccommodationV1Question.suitable_housing_concerns]: AccommodationV2Question.community_suitable_housing_concerns,
  [AccommodationV1Question.unsuitable_housing_concerns_other_details]:
    AccommodationV2Question.community_unsuitable_housing_concerns_other_details,
  [AccommodationV1Question.unsuitable_housing_concerns]: AccommodationV2Question.community_unsuitable_housing_concerns,
  [AccommodationV1Question.suitable_housing]: AccommodationV2Question.community_suitable_housing,
  [AccommodationV1Question.no_accommodation_reason_other_details]:
    AccommodationV2Question.community_no_accommodation_reason_other_details,
  [AccommodationV1Question.no_accommodation_reason]: AccommodationV2Question.community_no_accommodation_reason,

  // Employment and Education
  [EmploymentV1Question.employment_other_responsibilities]:
    EmploymentV2Question.community_employment_other_responsibilities,
  [EmploymentV1Question.employment_history]: EmploymentV2Question.community_employment_history,
  [EmploymentV1Question.employment_history_stable_details]:
    EmploymentV2Question.community_employment_history_stable_details,
  [EmploymentV1Question.employment_history_periods_of_instability_details]:
    EmploymentV2Question.community_employment_history_periods_of_instability_details,
  [EmploymentV1Question.employment_history_unstable_details]:
    EmploymentV2Question.community_employment_history_unstable_details,
  [EmploymentV1Question.employment_history_unknown_details]:
    EmploymentV2Question.community_employment_history_unknown_details,
  [EmploymentV1Question.employment_other_responsibilities_carer_details]:
    EmploymentV2Question.community_employment_other_responsibilities_carer_details,
  [EmploymentV1Question.employment_other_responsibilities_child_details]:
    EmploymentV2Question.community_employment_other_responsibilities_child_details,
  [EmploymentV1Question.employment_other_responsibilities_volunteer_details]:
    EmploymentV2Question.community_employment_other_responsibilities_volunteer_details,
  [EmploymentV1Question.employment_other_responsibilities_other_details]:
    EmploymentV2Question.community_employment_other_responsibilities_other_details,
  [EmploymentV1Question.employment_education_changes_does_not_want_to_answer_details]:
    EmploymentV2Question.employment_changes_does_not_want_to_answer_details,
  [EmploymentV1Question.employment_education_changes_does_not_want_to_make_changes_details]:
    EmploymentV2Question.employment_changes_does_not_want_to_make_changes_details,
  [EmploymentV1Question.employment_education_changes_thinking_about_making_changes_details]:
    EmploymentV2Question.employment_changes_thinking_about_making_changes_details,
  [EmploymentV1Question.employment_education_changes_needs_help_to_make_changes_details]:
    EmploymentV2Question.employment_changes_needs_help_to_make_changes_details,
  [EmploymentV1Question.employment_education_changes_want_to_make_changes_details]:
    EmploymentV2Question.employment_changes_want_to_make_changes_details,
  [EmploymentV1Question.employment_education_changes_making_changes_details]:
    EmploymentV2Question.employment_changes_making_changes_details,
  [EmploymentV1Question.employment_education_changes_made_changes_details]:
    EmploymentV2Question.employment_changes_made_changes_details,

  // Health and Wellbeing
  [FinanceV1Question.finance_gambling]: HealthV2Question.health_wellbeing_gambling,
  [FinanceV1Question.finance_gambling_yes_their_gambling_details]:
    HealthV2Question.health_wellbeing_gambling_yes_their_gambling_details,
  [FinanceV1Question.finance_gambling_yes_someone_elses_gambling_details]:
    HealthV2Question.health_wellbeing_gambling_yes_someone_elses_gambling_details,
  [FinanceV1Question.finance_gambling_unknown_details]: HealthV2Question.health_wellbeing_gambling_unknown_details,
  [HealthV1Question.health_wellbeing_learning_difficulties_yes_significant_difficulties_details]:
    HealthV2Question.health_wellbeing_learning_difficulties_significantly_details,
  [HealthV1Question.health_wellbeing_learning_difficulties_yes_some_difficulties_details]:
    HealthV2Question.health_wellbeing_learning_difficulties_slightly_details,

  // Drug Use
  [DrugUseV1Question.drugs_is_receiving_treatment]: DrugUseV2Question.drugs_anything_helped_stop_or_reduce_use,
  [DrugUseV1Question.drugs_is_receiving_treatment_yes_details]:
    DrugUseV2Question.drugs_anything_helped_stop_or_reduce_use_yes_details,

  // Finance
  [FinanceV1Question.finance_income]: FinanceV2Question.community_finance_income,
  [FinanceV1Question.family_or_friends_details]: FinanceV2Question.community_finance_income_friends_family_yes_details,
  [FinanceV1Question.finance_income_no_money_details]: FinanceV2Question.community_finance_income_no_money_details,
  [FinanceV1Question.finance_income_other_details]: FinanceV2Question.community_finance_income_other_details,
  [FinanceV1Question.yes_type_of_debt]: FinanceV2Question.finance_yes_their_type_of_debt,
  [FinanceV1Question.yes_type_of_debt_debt_to_others_details]:
    FinanceV2Question.finance_yes_their_type_of_debt_to_others_details,
  [FinanceV1Question.yes_type_of_debt_formal_debt_details]:
    FinanceV2Question.finance_yes_their_type_of_formal_debt_details,
  [FinanceV1Question.yes_someone_elses_type_of_debt]: FinanceV2Question.finance_yes_someone_else_type_of_debt,
  [FinanceV1Question.yes_someone_elses_type_of_debt_debt_to_others_details]:
    FinanceV2Question.finance_yes_someone_else_type_of_debt_to_others_details,
  [FinanceV1Question.yes_someone_elses_type_of_debt_formal_debt_details]:
    FinanceV2Question.finance_yes_someone_elses_type_of_debt_formal_debt_details,

  // Alcohol
  [AlcoholV1Question.alcohol_evidence_of_excess_drinking]:
    AlcoholV2Question.community_alcohol_evidence_of_excess_drinking,
  [AlcoholV1Question.alcohol_use_changes_made_changes_details]: AlcoholV2Question.alcohol_changes_made_changes_details,
  [AlcoholV1Question.alcohol_use_changes_making_changes_details]:
    AlcoholV2Question.alcohol_changes_making_changes_details,
  [AlcoholV1Question.alcohol_use_changes_want_to_make_changes_details]:
    AlcoholV2Question.alcohol_changes_want_to_make_changes_details,
  [AlcoholV1Question.alcohol_use_changes_needs_help_to_make_changes_details]:
    AlcoholV2Question.alcohol_changes_needs_help_to_make_changes_details,
  [AlcoholV1Question.alcohol_use_changes_thinking_about_making_changes_details]:
    AlcoholV2Question.alcohol_changes_thinking_about_making_changes_details,
  [AlcoholV1Question.alcohol_use_changes_does_not_want_to_make_changes_details]:
    AlcoholV2Question.alcohol_changes_does_not_want_to_make_changes_details,
  [AlcoholV1Question.alcohol_use_changes_does_not_want_to_answer_details]:
    AlcoholV2Question.alcohol_changes_does_not_want_to_answer_details,

  // Personal Relationships & Community
  [PersonalV1Question.personal_relationships_community_parental_responsibilities]:
    PersonalV2Question.community_personal_relationships_community_manage_parental_responsibilities,
  [PersonalV1Question.personal_relationships_community_parental_responsibilities_yes_details]:
    PersonalV2Question.community_personal_relationships_community_manage_parental_responsibilities_yes_details,
  [PersonalV1Question.personal_relationships_community_parental_responsibilities_sometimes_details]:
    PersonalV2Question.community_personal_relationships_community_manage_parental_responsibilities_sometimes_details,
  [PersonalV1Question.personal_relationships_community_parental_responsibilities_no_details]:
    PersonalV2Question.community_personal_relationships_community_manage_parental_responsibilities_no_details,
  [PersonalV1Question.personal_relationships_community_children_details_yes_children_living_with_pop_details]:
    PersonalV2Question.community_personal_relationships_community_children_details_yes_children_living_with_details,
  [PersonalV1Question.personal_relationships_community_children_details_yes_children_not_living_with_pop_details]:
    PersonalV2Question.community_personal_relationships_community_children_details_yes_children_not_living_with_details,
  [OffenceV1Question.offence_analysis_victim_of_domestic_abuse_type]:
    PersonalV2Question.offence_analysis_victim_of_domestic_abuse_who_committed_abuse,
  [PersonalV1Question.personal_relationships_community_childhood_positive_childhood_details]:
    PersonalV2Question.personal_relationships_community_childhood_positive_details,
  [PersonalV1Question.personal_relationships_community_childhood_mixed_childhood_details]:
    PersonalV2Question.personal_relationships_community_childhood_mixed_details,
  [PersonalV1Question.personal_relationships_community_childhood_negative_childhood_details]:
    PersonalV2Question.personal_relationships_community_childhood_negative_details,
  [PersonalV1Question.personal_relationships_community_intimate_relationship_stable_relationships_details]:
    PersonalV2Question.personal_relationships_community_intimate_relationship_stable_history_details,
  [PersonalV1Question.personal_relationships_community_intimate_relationship_positive_and_negative_relationships_details]:
    PersonalV2Question.personal_relationships_community_intimate_relationship_mixed_history_details,
  [PersonalV1Question.personal_relationships_community_intimate_relationship_unstable_relationships_details]:
    PersonalV2Question.personal_relationships_community_intimate_relationship_unstable_history_details,

  [OffenceV1Question.offence_analysis_perpetrator_of_domestic_abuse_type_family_member_details]:
    PersonalV2Question.offence_analysis_perpetrator_of_domestic_abuse_victim_family_member_details,
  [OffenceV1Question.offence_analysis_perpetrator_of_domestic_abuse_type_intimate_partner_details]:
    PersonalV2Question.offence_analysis_perpetrator_of_domestic_abuse_victim_intimate_partner_details,
  [OffenceV1Question.offence_analysis_victim_of_domestic_abuse_type_family_member_details]:
    PersonalV2Question.offence_analysis_victim_of_domestic_abuse_family_member_details,
  [OffenceV1Question.offence_analysis_victim_of_domestic_abuse_type_intimate_partner_details]:
    PersonalV2Question.offence_analysis_victim_of_domestic_abuse_intimate_partner_details,

  // Thinking behaviours and attitudes
  [ThinkingV1Question.thinking_behaviours_attitudes_peer_pressure_yes_details]:
    ThinkingV2Question.thinking_behaviours_attitudes_peer_pressure_no_significant_influence_details,
  [ThinkingV1Question.thinking_behaviours_attitudes_peer_pressure_no_details]:
    ThinkingV2Question.thinking_behaviours_attitudes_peer_pressure_significant_influence_details,

  // Not in v2
  // Accommodation
  [AccommodationV1Question.short_term_accommodation_end_date]: undefined,
  [AccommodationV1Question.type_of_temporary_accommodation]: undefined,
  [AccommodationV1Question.approved_premises_end_date]: undefined,
  [AccommodationV1Question.cas2_end_date]: undefined,
  [AccommodationV1Question.cas3_end_date]: undefined,
  [AccommodationV1Question.immigration_accommodation_end_date]: undefined,
  [AccommodationV1Question.type_of_settled_accommodation]: undefined,
  [AccommodationV1Question.type_of_no_accommodation]: undefined,
  [AccommodationV1Question.living_with_partner_details]: undefined,
  [AccommodationV1Question.living_with_other_details]: undefined,
  [AccommodationV1Question.living_with]: undefined,
  [AccommodationV1Question.future_accommodation_type_awaiting_assessment_details]: undefined,
  [AccommodationV1Question.future_accommodation_type_awaiting_placement_details]: undefined,
  [AccommodationV1Question.future_accommodation_type_other_details]: undefined,
  [AccommodationV1Question.future_accommodation_type]: undefined,
  [AccommodationV1Question.suitable_housing_planned]: undefined,
  [AccommodationV1Question.past_accommodation_details]: undefined,

  // Employment and Education
  [EmploymentV1Question.employment_type]: undefined,
  [EmploymentV1Question.employment_area]: undefined,
  [EmploymentV1Question.education_experience]: undefined,
  [EmploymentV1Question.education_experience_negative_details]: undefined,
  [EmploymentV1Question.education_experience_mostly_negative_details]: undefined,
  [EmploymentV1Question.education_experience_positive_and_negative_details]: undefined,
  [EmploymentV1Question.education_experience_mostly_positive_details]: undefined,
  [EmploymentV1Question.education_experience_positive_details]: undefined,
  [EmploymentV1Question.employment_experience]: undefined,
  [EmploymentV1Question.employment_experience_negative_details]: undefined,
  [EmploymentV1Question.employment_experience_mostly_negative_details]: undefined,
  [EmploymentV1Question.employment_experience_positive_and_negative_details]: undefined,
  [EmploymentV1Question.employment_experience_mostly_positive_details]: undefined,
  [EmploymentV1Question.employment_experience_positive_details]: undefined,
  [EmploymentV1Question.has_been_employed]: undefined,
  [EmploymentV1Question.education_professional_or_vocational_qualifications]: undefined,
  [EmploymentV1Question.education_professional_or_vocational_qualifications_yes_details]: undefined,
  [EmploymentV1Question.education_highest_level_completed]: undefined,

  // Health and wellbeing
  [HealthV1Question.health_wellbeing_mental_health_condition]: undefined,
  [HealthV1Question.health_wellbeing_prescribed_medication_physical_conditions]: undefined,
  [HealthV1Question.health_wellbeing_prescribed_medication_mental_conditions]: undefined,
  [HealthV1Question.health_wellbeing_head_injury_or_illness]: undefined,
  [HealthV1Question.health_wellbeing_neurodiverse_conditions_yes_details]: undefined,
  [HealthV1Question.health_wellbeing_neurodiverse_conditions]: undefined,
  [HealthV1Question.health_wellbeing_outlook]: undefined,
  [HealthV1Question.health_wellbeing_positive_factors_other_details]: undefined,
  [HealthV1Question.health_wellbeing_positive_factors]: undefined,

  // Drug Use
  [DrugUseV1Question.type_of_temporary_drugs]: undefined,
  [DrugUseV1Question.how_often_used_last_six_months]: undefined,
  [DrugUseV1Question.how_often_used_other]: undefined,
  [DrugUseV1Question.not_used_in_last_six_months_details]: undefined,
  [DrugUseV1Question.drugs_is_receiving_treatment_no_details]: undefined,
  [DrugUseV1Question.drugs_reasons_for_use]: undefined,
  [DrugUseV1Question.drugs_reasons_for_use_details]: undefined,
  [DrugUseV1Question.drugs_affected_their_life]: undefined,
  [DrugUseV1Question.drugs_affected_their_life_details]: undefined,
  [DrugUseV1Question.drugs_what_could_help_not_use_drugs_in_future]: undefined,
  [DrugUseV1Question.drugs_anything_helped_stop_or_reduce_use]: undefined,
  [DrugUseV1Question.how_often_used_value]: undefined,
  [DrugUseV1Question.how_often_used_details]: undefined,

  // Finance
  [FinanceV1Question.finance_bank_account]: undefined,
  [FinanceV1Question.finance_money_management_bad_details]: undefined,

  // Alcohol
  [AlcoholV1Question.alcohol_use]: undefined,
  [AlcoholV1Question.alcohol_frequency]: undefined,
  [AlcoholV1Question.alcohol_units]: undefined,
  [AlcoholV1Question.alcohol_binge_drinking]: undefined,
  [AlcoholV1Question.alcohol_binge_drinking_frequency]: undefined,
  [AlcoholV1Question.alcohol_reasons_for_use]: undefined,
  [AlcoholV1Question.alcohol_reasons_for_use_other_details]: undefined,
  [AlcoholV1Question.alcohol_impact_of_use]: undefined,
  [AlcoholV1Question.alcohol_impact_of_use_other_details]: undefined,

  // Personal Relationships & Community
  [PersonalV1Question.personal_relationships_community_important_people]: undefined,
  [PersonalV1Question.personal_relationships_community_important_people_partner_intimate_relationship_details]:
    undefined,
  [PersonalV1Question.personal_relationships_community_important_people_child_parental_responsibilities_details]:
    undefined,
  [PersonalV1Question.personal_relationships_community_important_people_other_children_details]: undefined,
  [PersonalV1Question.personal_relationships_community_important_people_family_details]: undefined,
  [PersonalV1Question.personal_relationships_community_important_people_friends_details]: undefined,
  [PersonalV1Question.personal_relationships_community_important_people_other_details]: undefined,
  [PersonalV1Question.personal_relationships_community_challenges_intimate_relationship]: undefined,
  [PersonalV1Question.personal_relationships_community_children_details_yes_children_visiting_details]: undefined,
  [PersonalV1Question.personal_relationships_community_childhood_behaviour_no_details]: undefined,
  [PersonalV1Question.personal_relationships_community_belonging]: undefined,
  [PersonalV1Question.personal_relationships_community_children_details]: undefined,

  // Thinking behaviours and attitudes
  [ThinkingV1Question.thinking_behaviours_attitudes_positive_attitude]: undefined,
  [ThinkingV1Question.thinking_behaviours_attitudes_offending_activities]: undefined,
  [ThinkingV1Question.thinking_behaviours_attitudes_peer_pressure]: undefined,

  // Offence analysis
  [OffenceV1Question.offence_analysis_perpetrator_of_domestic_abuse_type]: undefined,
  [OffenceV1Question.offence_analysis_perpetrator_of_domestic_abuse_type_family_member_and_intimate_partner_details]:
    undefined,
  [OffenceV1Question.offence_analysis_victim_of_domestic_abuse_type_family_member_and_intimate_partner_details]:
    undefined,
}
