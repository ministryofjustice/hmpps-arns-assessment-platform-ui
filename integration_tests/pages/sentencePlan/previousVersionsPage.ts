import { expect, type Locator, type Page } from '@playwright/test'
import SentencePlanPage from './sentencePlanPage'
import { expectPlanAgreementUpdates } from '../../support/featureFlags'

export default class PreviousVersionsPage extends SentencePlanPage {
  readonly pageHeading: Locator

  readonly mainContent: Locator

  readonly table: Locator

  readonly tableCaption: Locator

  readonly returnToOasys: Locator

  private constructor(page: Page) {
    super(page)
    this.pageHeading = page.locator('h1')
    this.mainContent = page.getByTestId('main-form')
    this.table = page.locator('.previous-versions-table')
    this.tableCaption = this.table.locator('.govuk-table__caption--m')
    this.returnToOasys = page.getByRole(expectPlanAgreementUpdates ? 'link' : 'button', { name: 'Return to OASys' })
  }

  static async verifyOnPage(page: Page): Promise<PreviousVersionsPage> {
    const previousVersionsPage = new PreviousVersionsPage(page)
    await expect(previousVersionsPage.pageHeading).toContainText('Previous versions')
    return previousVersionsPage
  }

  async clickViewVersionOnDate(date: string): Promise<void> {
    await this.table.locator('tr', { hasText: date }).locator('a').click()
  }

  async viewSanVersionOnDate(date: string): Promise<string | null> {
    const link = this.table.last().getByRole('row', { name: date }).getByRole('link', { name: 'View' }).first()
    await link.click()
    return link.getAttribute('href')
  }
}
