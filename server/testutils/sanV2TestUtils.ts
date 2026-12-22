import { Answer } from './sanV2TestAnswers'

export type CustodyAddition =
  { previousQuestion: string; custodyAnswer: Answer } | { replaceQuestion: string; custodyAnswer: Answer }

export const insertCustodyQuestion = (answers: Answer[], previousQuestion: string, custodyAnswer: Answer): void => {
  const index = answers.findIndex(existing => existing.question === previousQuestion)
  if (index === -1) {
    throw new Error(`Question not found in v2CommunityAnswers: ${previousQuestion}`)
  }
  answers.splice(index + 1, 0, custodyAnswer)
}

export const replaceCustodyQuestion = (answers: Answer[], replaceQuestion: string, custodyAnswer: Answer): void => {
  const index = answers.findIndex(existing => existing.question === replaceQuestion)
  if (index === -1) {
    throw new Error(`Question not found in v2CommunityAnswers: ${replaceQuestion}`)
  }
  answers.splice(index, 1, custodyAnswer)
}
