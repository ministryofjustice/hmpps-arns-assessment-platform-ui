import nunjucks from 'nunjucks'

const template = 'sentence-plan/views/partials/notification-banners.njk'
const nunjucksEnv = nunjucks.configure(
  ['server/forms', 'server/views', 'node_modules/govuk-frontend/dist/', 'node_modules/@ministryofjustice/frontend/'],
  { autoescape: true },
)

const successNotificationCouldNotAnswer = { type: 'success', title: 'You confirmed the plan without Test.' }
const successNotificationAgreed = { type: 'success', title: 'You confirmed the plan with Test.' }

const render = (data: Record<string, unknown>) =>
  nunjucksEnv.render(template, {
    basePath: '/sentence-plan/v1.0',
    data: {
      caseData: { name: { forename: 'Test' } },
      sessionDetails: { planAccessMode: 'READ_WRITE' },
      ...data,
    },
  })

// this partial is only included when the plan agreement updates flag is on (see sentence-plan-step.njk),
// so these tests describe its behaviour with the flag on:
describe('notification banners with plan agreement updates flag on', () => {
  it('should render nothing when there are no notifications and the plan is not could not answer', () => {
    const html = render({ latestAgreementStatus: 'AGREED' })

    expect(html).not.toContain('data-qa="notification-banners"')
  })

  it('should render notifications without the reconfirm alert when the plan is not could not answer', () => {
    const html = render({ latestAgreementStatus: 'AGREED', notifications: [successNotificationAgreed] })

    expect(html).toContain('You confirmed the plan with Test.')
    expect(html).not.toContain('plan-overview-reconfirm-plan-alert-link')
  })

  it('should render the reconfirm alert linking to update agree plan when the plan is could not answer', () => {
    const html = render({ latestAgreementStatus: 'COULD_NOT_ANSWER' })

    expect(html).toContain('href="/sentence-plan/v1.0/plan/update-agree-plan"')
    expect(html).toContain('when you’ve discussed it with Test.')
    expect(html).not.toContain('govuk-!-margin-top-2')
  })

  it('should add top margin to the reconfirm alert when notifications are shown above it', () => {
    const html = render({
      latestAgreementStatus: 'COULD_NOT_ANSWER',
      notifications: [successNotificationCouldNotAnswer],
    })

    expect(html).toContain('You confirmed the plan without Test.')
    expect(html).toContain('govuk-!-margin-top-2')
  })

  it('should not render the reconfirm alert when access is read only', () => {
    const html = render({
      latestAgreementStatus: 'COULD_NOT_ANSWER',
      sessionDetails: { planAccessMode: 'READ_ONLY' },
    })

    expect(html).not.toContain('plan-overview-reconfirm-plan-alert-link')
  })
})
