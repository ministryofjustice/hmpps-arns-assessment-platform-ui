import { expect, Page } from '@playwright/test'
import { Answer, test } from './fixtures'
import { AnswerConfig } from '../../builders/types'

export type ChangeLink = { step: string; question: string }
export const changeLink = (step: string, question: string): ChangeLink => ({ step, question })

export type Scenario = {
  answers: Answer[]
  summaryChangeLinks: ChangeLink[]
  userSubmittedSteps?: string[]
  collections?: Answer[]
}

const hrefOf = ({ step, question }: ChangeLink) => `${step}#${question}-question`

export const summaryTab = 'Summary'

export const practitionerAnalysisTab = 'Practitioner analysis'

/** Opens a page, failing fast if the assessment sends us somewhere else (e.g. its resume page). */
const openPage = async (page: Page, url: string) => {
  await page.goto(url)
  await expect(page, 'landed on the page under test').toHaveURL(url)
}

const showTab = async (page: Page, tab: string) => {
  await page.getByRole('tab', { name: tab }).click()
}

/**
 * Asserts the page, in the given tab, shows exactly these
 * change links in the specified order.
 */
export const expectChangeLinksListed = async (page: Page, url: string, changeLinks: ChangeLink[], tab: string) => {
  await openPage(page, url)
  await showTab(page, tab)

  const shown = page.getByRole('link', { name: /^Change\b/ })
  await expect(shown).toHaveCount(changeLinks.length)
  expect(await shown.evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual(
    changeLinks.map(hrefOf),
  )
}

/**
 * Following each change link, says what it changes as visually
 * hidden text and lands on its question when clicked. Also asserts
 * the question is scrolled into view and its first input focused.
 */
export const expectEachChangeLinkToLandOnItsQuestion = async (
  page: Page,
  url: string,
  changeLinks: ChangeLink[],
  tab: string,
) => {
  for (const link of changeLinks) {
    // eslint-disable-next-line no-await-in-loop
    await test.step(`Change → ${hrefOf(link)}`, async () => {
      await openPage(page, url)
      if (tab !== 'victim-summary') {
        await showTab(page, tab)
      }
      const change = page.locator(`main a[href="${hrefOf(link)}"]`).first()
      await expect(change, 'says what it changes, as visually hidden text').toHaveAccessibleName(/^Change\s+\S/)
      await change.click()

      await expect(page).toHaveURL(new RegExp(`/${link.step}#${link.question}-question$`))
      const question = page.locator(`#${link.question}-question`)
      await expect(question.locator('input, textarea, select').first()).toBeFocused()
      const { top, viewportHeight } = await question.evaluate(element => ({
        top: element.getBoundingClientRect().top,
        viewportHeight: window.innerHeight,
      }))

      expect(top, 'question top on screen').toBeGreaterThanOrEqual(-1)
      expect(top, 'question top on screen').toBeLessThan(viewportHeight)
    })
  }
}

export const expectSuccessAfterEditChanges = async (
  page: Page,
  url: string,
  link: ChangeLink,
  answers: AnswerConfig[],
) => {
  await openPage(page, url)
  const change = page.locator(`main a[href="${hrefOf(link)}"]`).first()
  await expect(change, 'says what it changes, as visually hidden text').toHaveAccessibleName(/^Change\s+\S/)
  await change.click()

  await expect(page).toHaveURL(new RegExp(`/${link.step}#${link.question}-question$`))

  const expectedAnswer = answers.find(ans => ans.question === link.question)
  if (expectedAnswer) {
    const locator = page.locator(`[id=${link.question}][value="${expectedAnswer.value}"]`)
    const tagName = await locator.evaluate(elment => elment.tagName.toLowerCase())

    if (tagName === 'select' || tagName === 'textarea') {
      await expect(locator).toHaveValue(expectedAnswer.value.toString())
    } else if (tagName === 'input') {
      await expect(page.locator(`[id="${link.question}"][value="${expectedAnswer.value}"]`)).toBeChecked()
    }
  }
}

type ScenarioAddition = {
  answer: Answer
  changeLink?: {
    afterQuestion: string
    link: ChangeLink
  }
}

// Function to add questions and summary change links to specific positions to keep the expected order
export const withScenarioAdditions = (base: Scenario, additions: ScenarioAddition[]): Scenario => {
  const answers = [...base.answers]
  const summaryChangeLinks = [...base.summaryChangeLinks]

  for (const { answer, changeLink: linkToInsert } of additions) {
    answers.push(answer)

    if (linkToInsert) {
      const index = summaryChangeLinks.findIndex(existing => existing.question === linkToInsert.afterQuestion)

      if (index === -1) {
        summaryChangeLinks.push(linkToInsert.link)
      } else {
        summaryChangeLinks.splice(index + 1, 0, linkToInsert.link)
      }
    }
  }

  return {
    ...base,
    answers,
    summaryChangeLinks,
  }
}
