import { Locale } from '../../../../../i18n'
import { CommonOption } from '../../../constants/commonOption'
import { Question } from '../constants/question'
import { Option } from '../constants/option'

export const english = {
  question: {
    [Question.community_finance_income]: {
      text: 'Where does %1 currently get their money from?',
      option: {
        [Option.carers_allowance]: 'Carer’s allowance',
        [Option.disability_benefits]: {
          text: 'Disability benefits',
          hint: 'For example, Personal Independence Payment (PIP) (also known as Disability Living Allowance) or Severe Disablement Allowance.',
        },
        [Option.employment]: 'Employment',
        [Option.family_or_friends]: 'Family or friends',
        [Option.offending]: 'Offending',
        [Option.pension]: 'Pension',
        [Option.student_loan]: 'Student loan',
        [Option.undeclared]: 'Undeclared (includes cash in hand)',
        [Option.work_related_benefits]: {
          text: 'Work related benefits',
          hint: 'For example, Universal Credit or Jobseeker’s Allowance (JSA).',
        },
        [Option.no_money]: 'No money',
      },
      validation: "Select where they currently get their money from, or select 'No money'",
    },
    [Question.community_finance_income_friends_family]: {
      text: 'Is %1 over-reliant on family or friends for money?',
      validation: 'Select if they are over-reliant on family or friends for money',
    },
    [Question.community_finance_income_friends_family_yes_details]: {
      hint: 'Include who supports them, how often support is provided and why it is needed.',
    },
    [Question.finance_concerns]: {
      text: 'Is there anything about %1 financial situation that may need further assessment?',
      hint: 'This could include debt, money owed to others, difficulty paying bills, financial exploitation, gambling-related financial problems or difficulty managing money.',
      validation: 'Select if there is anything about their financial situation that may need further assessment',
      option: {
        [CommonOption.no]: {
          text: 'No',
          hint: 'You will not see any further finance questions.',
        },
      },
    },
    [Question.finance_money_management]: {
      text: 'How good is %1 at managing their money?',
      hint: 'This includes things like budgeting, prioritising bills and paying rent.',
      option: {
        [Option.good]: 'Able to manage their money well and is a strength',
        [Option.fairly_good]: 'Able to manage their money for everyday necessities',
        [Option.fairly_bad]: 'Unable to manage their money well',
        [Option.bad]: {
          text: 'Unable to manage their money which is creating other problems',
          hint: 'This includes someone stopping them from managing their own money.',
        },
      },
      validation: 'Select how good they are at managing their money',
    },
    [Question.finance_debt]: {
      text: 'Is %1 affected by debt?',
      option: {
        [Option.yes_their_debt]: 'Yes, their own debt',
        [Option.yes_someone_elses_debt]: 'Yes, someone else’s debt',
        [CommonOption.no]: 'No, not affected by debt',
      },
      validation: 'Select if they are affected by debt',
    },
    finance_debt_type: {
      text: 'What type of debt does %1 have?',
      validation: 'Select the type of debt',
    },
    finance_debt_type_someone_else: {
      text: 'What type of debt does the other person have?',
      validation: 'Select the type of debt',
    },
    finance_debt_page_title: 'Finances',
    [Question.finance_changes]: {
      text: 'Does %1 want to make changes to their finances?',
      hint: '%1 must answer this question',
      validation: 'Select if they want to make changes to their finances',
    },
    [Question.finance_practitioner_analysis_strengths_or_protective_factors]: {
      text: 'Are there any strengths or protective factors related to %1 finances?',
      hint: 'Include any strategies, people or support networks that helped.',
      validation: 'Select if there are any strengths or protective factors',
    },
    [Question.finance_practitioner_analysis_strengths_or_protective_factors_yes_details]: {
      validation: 'Give details on strengths or protective factors related to their finances',
    },
    [Question.finance_practitioner_analysis_risk_of_serious_harm]: {
      text: 'Are %1 finances linked to risk of serious harm?',
      validation: 'Select if linked to risk of serious harm',
    },
    [Question.finance_practitioner_analysis_risk_of_serious_harm_yes_details]: {
      validation: 'Give details on the risk of serious harm',
    },
    [Question.finance_practitioner_analysis_risk_of_reoffending]: {
      text: 'Are %1 finances linked to risk of reoffending?',
      validation: 'Select if linked to risk of reoffending',
    },
    [Question.finance_practitioner_analysis_risk_of_reoffending_yes_details]: {
      validation: 'Give details on the risk of reoffending',
    },
  },
  common: {
    option: {
      [Option.debt_to_others]: 'Debt to others',
      [Option.formal_debt]: 'Formal debt',
    },
    hint: {
      [Option.debt_to_others]: 'Includes things like owing money to family, friends, people in prison or loan sharks.',
      [Option.formal_debt]: 'Includes things like credit cards, phone bills or rent arrears',
    },
    validation: {
      select_type_of_debt: 'Select type of debt',
      enter_debt_details: 'Enter details about this type of debt',
    },
  },
} as const

export type FinanceLocale = Locale<typeof english>
