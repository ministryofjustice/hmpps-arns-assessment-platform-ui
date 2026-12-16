import nunjucksSetup from '../../../../utils/nunjucksSetup'

const sanPopupCode = 'SAN-CODE'
const sentencePlanPopupCode = 'SP-CODE'
const surveyUrl = 'https://embed.smartsurvey.io/index.js?popupCode='

const nunjucksEnv = nunjucksSetup()

// Every flag and code is present on both services, so each page has to pick its own survey
const sharedLocals = {
  cspNonce: 'test-nonce',
  smartSurveyPopupCode: sentencePlanPopupCode,
  sanSmartSurveyPopupCode: sanPopupCode,
  fieldValidationErrors: [] as unknown[],
  domainValidationErrors: [] as unknown[],
  ancestors: [{ title: 'Service' }],
  step: { title: 'Page' },
  blocks: [] as string[],
  getErrorSummaryList: (): unknown[] => [],
}

const allFlagsOn = {
  sanV1SmartSurveyInPrivateBetaEnabled: true,
  smartSurveyInPrivateBetaEnabled: true,
  smartSurveyInNationalRolloutEnabled: true,
}

describe('SmartSurvey pop-up', () => {
  describe('Strengths and needs', () => {
    const render = (locals: Record<string, unknown> = {}) =>
      nunjucksEnv.render('strengths-and-needs/views/san-step.njk', {
        ...sharedLocals,
        featureFlags: allFlagsOn,
        data: { featureFlags: allFlagsOn, assessment: { flags: ['SAN_BETA'] } },
        isReadyForSmartSurvey: true,
        ...locals,
      })

    it('loads only the Strengths and needs survey', () => {
      const html = render()

      expect(html).toContain(`${surveyUrl}${sanPopupCode}&siteId=1"`)
      expect(html).toContain('<script nonce="test-nonce">')
      expect(html).not.toContain(sentencePlanPopupCode)
    })

    it.each([
      ['the feature flag is off', { featureFlags: { ...allFlagsOn, sanV1SmartSurveyInPrivateBetaEnabled: false } }],
      ['the assessment is not ready for it', { isReadyForSmartSurvey: false }],
      ['there is no popup code', { sanSmartSurveyPopupCode: '' }],
      ['the page is not an assessment section', { hideNavigation: true }],
    ])('does not load any survey when %s', (_reason, locals) => {
      expect(render(locals)).not.toContain(surveyUrl)
    })
  })

  describe('Sentence Plan', () => {
    it('loads only the Sentence Plan survey', () => {
      const html = nunjucksEnv.render('sentence-plan/views/sentence-plan-step.njk', {
        ...sharedLocals,
        featureFlags: allFlagsOn,
        data: { featureFlags: allFlagsOn, assessment: { flags: ['SAN_BETA'] } },
        isReadyForSmartSurvey: true,
        currentTab: 'current',
      })

      expect(html).toContain(`${surveyUrl}${sentencePlanPopupCode}"`)
      expect(html).not.toContain(sanPopupCode)
    })
  })
})
