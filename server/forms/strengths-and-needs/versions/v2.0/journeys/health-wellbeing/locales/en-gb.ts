import { Question } from '../constants/question'
import { Option } from '../constants/option'
import { CommonOption } from '../../../constants/commonOption'

export const english = {
  question: {
    [Question.health_wellbeing_physical_health_condition]: {
      text: 'Does %1 have any physical health conditions?',
      details_hint: 'Include details of the condition and any prescribed medication or treatment.',
      validation: 'Select if they have any physical health conditions',
    },
    [Question.health_wellbeing_mental_health_condition]: {
      text: 'Does %1 have any mental health conditions?',
      hint: 'Include diagnosed and self-reported mental health conditions.',
      validation: 'Select if they have any mental health conditions',
    },
    [Question.health_wellbeing_mental_health_condition_description]: {
      text: 'How would you describe %1 mental health conditions?',
      details_hint: 'Include details of the condition, duration and any prescribed medication or treatment.',
      option: {
        [Option.yes_ongoing_severe]: 'Ongoing and diagnosed, with documented evidence of significant impact',
        [Option.yes_ongoing]: 'Ongoing and diagnosed, without documented evidence of significant impact',
        [Option.yes_in_the_past]: 'In the past and diagnosed or documented',
        [Option.undiagnosed]: 'Undiagnosed, self reported or waiting for a consultation',
      },
      validation: 'Select how you would describe their mental health conditions',
    },
    [Question.health_wellbeing_psychiatric_treatment]: {
      text: 'Is %1 currently having, or waiting for, psychiatric treatment?',
      validation: 'Select if they are currently having or waiting for psychiatric treatment',
    },
    [Question.health_wellbeing_learning_difficulties]: {
      text: 'Does %1 have any conditions that affect how they learn, understand or process information?',
      hint: 'This includes learning disabilities, learning difficulties, neurodivergent conditions (such as ADHD, autism or dyslexia), acquired brain injury and other illnesses affecting the brain.',
      option: {
        [Option.yes_significant_difficulties]: 'Yes, significantly impacted',
        [Option.yes_some_difficulties]: 'Yes, somewhat impacted',
        [CommonOption.no]: 'No',
        [CommonOption.unknown]: 'Unknown',
      },
    },
    [Question.health_wellbeing_coping_day_to_day_life]: {
      text: 'Is %1 able to cope with day-to-day life?',
      option: {
        [CommonOption.yes]: 'Yes, able to cope well',
        [Option.yes_some_difficulties]: {
          text: 'Has some difficulties coping',
          hint: 'Their day-to-day life is sometimes affected by stress, worries or emotional difficulties.',
        },
        [CommonOption.no]: 'Not able to cope',
      },
      option_hint: {
        [CommonOption.yes]:
          'Their day-to-day life is not significantly affected by stress, worries or emotional difficulties.',
        [CommonOption.no]:
          'Their day-to-day life is significantly affected by stress, worries or emotional difficulties.',
      },
      validation: 'Select if they are able to cope with day-to-day life',
    },
    [Question.health_wellbeing_gambling]: {
      text: 'Is %1 affected by gambling?',
      hint: 'Consider any impact on their health, wellbeing, relationships, finances or day-to-day life.',
      option: {
        [Option.yes_their_gambling]: 'Yes, their own gambling',
        [Option.yes_someone_elses_gambling]: 'Yes, someone else’s gambling',
        [CommonOption.no]: 'No, not affected by gambling',
      },
      validation: 'Select if they are affected by gambling',
    },
    [Question.health_wellbeing_attitude_towards_self]: {
      text: 'How would you describe how %1 sees themselves?',
      option: {
        [Option.positive]: {
          text: 'Generally positive and realistic',
          hint: 'Reasonably happy with themselves and their self-image is based on normal social values.',
        },
        [Option.some_negative_aspects]: {
          text: 'Some negative or unhealthy views of themselves',
          hint: 'Dislikes or would like to change some parts of themselves or gets some self-worth from unhealthy or antisocial values.',
        },
        [Option.negative]: {
          text: 'Negative or unrealistic',
          hint: 'Has a very negative view of themselves, a view of themselves that is not based on reality or an inflated self-worth based on unhealthy or antisocial values.',
        },
      },
      validation: 'Select their attitude towards themselves',
    },
    [Question.health_wellbeing_self_harmed]: {
      text: 'Has %1 ever self-harmed?',
      hint: 'Consider what factors or circumstances are associated and if it’s recurring.',
      validation: 'Select if they have ever self-harmed',
    },
    [Question.health_wellbeing_attempted_suicide_or_suicidal_thoughts]: {
      text: 'Has %1 ever attempted suicide or had suicidal thoughts?',
      hint: 'Consider what factors or circumstances are associated and if it’s recurring.',
      validation: 'Select if they have ever attempted suicide or had suicidal thoughts',
    },
    [Question.health_wellbeing_changes]: {
      text: 'Does %1 want to make changes to their health and wellbeing?',
      hint: '%1 must answer this question.',
      validation: 'Select if they want to make changes to their health and wellbeing',
    },
    [Question.health_wellbeing_practitioner_analysis_strengths_or_protective_factors_yes_details]: {
      validation: 'Give details on strengths or protective factors related to their health and wellbeing',
    },
    [Question.health_wellbeing_practitioner_analysis_strengths_or_protective_factors]: {
      text: 'Are there any strengths or protective factors related to %1 health and wellbeing?',
      hint: 'Include any strategies, people or support networks that helped.',
      validation: 'Select if there are any strengths or protective factors',
    },
    [Question.health_wellbeing_practitioner_analysis_risk_of_serious_harm_yes_details]: {
      validation: 'Give details on the risk of serious harm',
    },
    [Question.health_wellbeing_practitioner_analysis_risk_of_serious_harm]: {
      text: 'Is %1 health and wellbeing linked to risk of serious harm?',
      validation: 'Select if linked to risk of serious harm',
    },
    [Question.health_wellbeing_practitioner_analysis_risk_of_reoffending_yes_details]: {
      validation: 'Give details on the risk of reoffending',
    },
    [Question.health_wellbeing_practitioner_analysis_risk_of_reoffending]: {
      text: 'Is %1 health and wellbeing linked to risk of reoffending?',
      validation: 'Select if linked to risk of reoffending',
    },
  },
} as const

export type HealthAndWellbeingLocale = typeof english
