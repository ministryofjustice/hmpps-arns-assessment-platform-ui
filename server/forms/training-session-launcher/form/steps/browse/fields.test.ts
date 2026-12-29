import path from 'path'
import nunjucks from 'nunjucks'
import {
  access,
  createForgePackage,
  EffectRegistry,
  journey,
  step,
} from '@ministryofjustice/hmpps-forge/core/authoring'
import { ForgeTestHarness, expectRenderOutcome } from '@ministryofjustice/hmpps-forge/core/testing'
import { NunjucksRenderer } from '@ministryofjustice/hmpps-forge/express-nunjucks'
import { govukComponents } from '@ministryofjustice/hmpps-forge/govuk-components'
import config from '../../../../../config'
import { trainingSessionLauncherComponents } from '../../../components'
import { resolveAllPresets, scenarioPresets } from '../../../scenarios/presets'
import { scenarioPickerPanel } from './fields'

jest.mock('../../../../../config', () => ({
  forms: { trainingSessionLauncher: { sanV2ComingSoon: false } },
}))

// The scenarios modules pull in faker (ESM only), which Jest cannot load, so randomisation is stubbed
jest.mock('../../../scenarios/helpers', () => ({
  generateSeed: () => 42,
  randomOasysAssessmentPk: jest.fn(),
  randomScore: () => jest.fn(),
}))

jest.mock('../../../scenarios/index', () => ({
  applyRandomization: (fixedValues: Record<string, unknown>) => ({ ...fixedValues }),
  getFieldsByGroup: () => [] as string[],
}))

const sanV2PresetIds = ['san-v2-community', 'san-v2-prison']
const otherPresetIds = scenarioPresets.map(preset => preset.id).filter(id => !sanV2PresetIds.includes(id))

const pageTemplateLoader = {
  getSource: (name: string) =>
    name === 'page.njk'
      ? { src: '{% for block in blocks %}{{ block | safe }}{% endfor %}', path: name, noCache: true }
      : null,
}

const renderBrowsePage = async (): Promise<string> => {
  const testEffects = new EffectRegistry()
  const seedScenarios = testEffects.register('SeedScenarios', () => async context => {
    context.setData('csrfToken', 'csrf-token')
    context.setData(
      'scenarios',
      resolveAllPresets().map(scenario => ({
        ...scenario,
        isCustom: false,
        displayNeeds: [] as unknown[],
        rawScenario: scenario,
      })),
    )
  })

  const nunjucksEnv = new nunjucks.Environment(
    [
      pageTemplateLoader,
      new nunjucks.FileSystemLoader([
        path.join(process.cwd(), 'server/forms'),
        path.join(process.cwd(), 'node_modules/govuk-frontend/dist'),
      ]),
    ],
    { autoescape: true },
  )

  const client = new ForgeTestHarness()
    .registerGlobalComponents([...govukComponents, ...trainingSessionLauncherComponents])
    .registerGlobalFunctions([testEffects], {})
    .registerPackage(
      createForgePackage({
        journey: journey({
          code: 'test',
          title: 'Test',
          path: '/test',
          steps: [
            step({
              path: '/browse',
              title: 'Select a scenario',
              reachability: { entryWhen: true },
              blocks: [scenarioPickerPanel],
              onAccess: [access({ effects: [seedScenarios()] })],
            }),
          ],
        }),
      }),
    )
    .createClient(new NunjucksRenderer({ nunjucksEnv, defaultTemplate: 'page' }))

  const result = await client.get('/test/browse', { query: { scenario: 'default' }, session: {} })
  expectRenderOutcome(result)

  return String(result.output)
}

const launchButton = (html: string, presetId: string): string => {
  const match = html.match(new RegExp(`<button[^>]*id="start-session-${presetId}"[^>]*>[\\s\\S]*?</button>`))

  if (!match) {
    throw new Error(`No launch button rendered for ${presetId}`)
  }

  return match[0]
}

const panelTitle = (html: string, presetId: string): string => {
  const buttonIndex = html.indexOf(`id="start-session-${presetId}"`)
  const titles = [
    ...html.slice(0, buttonIndex).matchAll(/<h2 class="govuk-heading-m scenario-picker__panel-title">.*?<\/h2>/g),
  ]

  return titles[titles.length - 1][0]
}

const comingSoonTag = '<strong class="govuk-tag govuk-tag--grey">Coming soon</strong>'

describe('browse scenario picker', () => {
  afterEach(() => {
    config.forms.trainingSessionLauncher.sanV2ComingSoon = false
  })

  describe('when SAN v2 is coming soon', () => {
    let html: string

    beforeEach(async () => {
      config.forms.trainingSessionLauncher.sanV2ComingSoon = true
      html = await renderBrowsePage()
    })

    it.each(sanV2PresetIds)('should tag %s as Coming soon next to its title', presetId => {
      const preset = scenarioPresets.find(({ id }) => id === presetId)!

      expect(panelTitle(html, presetId)).toContain(`${preset.name} ${comingSoonTag}`)
    })

    it.each(sanV2PresetIds)('should disable the %s launch button and say when it will be available', presetId => {
      const button = launchButton(html, presetId)

      expect(button).toMatch(/\sdisabled aria-disabled="true"/)
      expect(button).toContain('Available when SAN v2 is released')
      expect(button).not.toContain('Start session')
    })

    it.each(otherPresetIds)('should keep the %s Start session button enabled with no tag', presetId => {
      const button = launchButton(html, presetId)

      expect(button).toContain('Start session')
      expect(button).not.toContain('disabled')
      expect(panelTitle(html, presetId)).not.toContain('Coming soon')
    })
  })

  describe('when SAN v2 is released', () => {
    it.each(scenarioPresets.map(({ id }) => id))(
      'should render an enabled Start session button for %s',
      async presetId => {
        const html = await renderBrowsePage()
        const button = launchButton(html, presetId)

        expect(button).toContain('Start session')
        expect(button).not.toContain('disabled')
        expect(html).not.toContain('Coming soon')
        expect(html).not.toContain('Available when SAN v2 is released')
      },
    )
  })
})
