import { StrengthsAndNeedsContext, StrengthsAndNeedsEffectsDeps } from '../types'
import { Option } from '../../versions/v2.0/journeys/finance/constants/option'
import { Question } from '../../versions/v2.0/journeys/finance/constants/question'

const includesAnswer = (answer: unknown, value: string) =>
  answer === value || (Array.isArray(answer) && answer.includes(value))

export const clearFinanceDebtTypeAnswers =
  (_deps: StrengthsAndNeedsEffectsDeps) =>
  async (context: StrengthsAndNeedsContext): Promise<void> => {
    const debtAnswer = context.getAnswer(Question.finance_debt)
    const debtTypesToClear = [
      ...(!includesAnswer(debtAnswer, Option.yes_their_debt)
        ? [
            Question.finance_yes_their_type_of_debt,
            Question.finance_yes_their_type_of_debt_to_others_details,
            Question.finance_yes_their_type_of_formal_debt_details,
          ]
        : []),
      ...(!includesAnswer(debtAnswer, Option.yes_someone_elses_debt)
        ? [
            Question.finance_yes_someone_else_type_of_debt,
            Question.finance_yes_someone_else_type_of_debt_to_others_details,
            Question.finance_yes_someone_elses_type_of_debt_formal_debt_details,
          ]
        : []),
    ]

    for (const code of debtTypesToClear) {
      context.setAnswer(code, null)
    }
  }
