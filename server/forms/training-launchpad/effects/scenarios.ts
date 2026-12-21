import { TrainingScenarioFlag } from '../../training-session-launcher/constants'
import { getExcludedFields, resolveHandoverConfig } from '../../training-session-launcher/flags/handlers'
import {
  getRandomizeFields,
  PartialScenarioValues,
  ScenarioFieldKey,
  scenarioPresets,
} from '../../training-session-launcher/scenarios'
import { SavedScenario, TargetApplication, TrainingLauncherPreferences } from '../../training-session-launcher/types'

/** A built-in preset or a trainer's saved scenario, as the launchpad shows it */
export interface LaunchpadScenario {
  id: string
  /** Name stored on sessions and shown on the customise page */
  name: string
  /** Name shown in the scenario lists, on the scenario page and on session cards */
  displayName: string
  shortDescription: string
  description: string
  custom: boolean
  /** The preset a saved scenario was based on */
  basedOnPresetId?: string | null
  flags: TrainingScenarioFlag[]
  fixedValues: PartialScenarioValues
  /** Previous OASys assessment PK a saved scenario with the Merged flag merges from */
  mergeOldPk?: string
}

/** Display names from the research prototype's design journey */
const DISPLAY_NAMES: Record<string, string> = {
  default: 'Sentence Plan · Random practice case',
  'sp-national-rollout': 'Sentence Plan · National Rollout',
  'sp-private-beta': 'Strengths and Needs & Sentence Plan · Private Beta',
  'san-v2-community': 'Strengths and Needs v2 · Community',
  'san-v2-prison': 'Strengths and Needs v2 · Prison',
}

const SAN_V2_SCENARIOS = ['san-v2-community', 'san-v2-prison']

const SERVICE_ORDER: TargetApplication[] = ['strengths-and-needs', 'sentence-plan', 'tiering-assessment']

export const SERVICE_LABELS: Record<TargetApplication, string> = {
  'strengths-and-needs': 'Strengths and Needs',
  'sentence-plan': 'Sentence Plan',
  'tiering-assessment': 'Tiering Assessment',
}

const LOCATION_LABELS: Record<string, string> = { COMMUNITY: 'Community', PRISON: 'Prison' }

export function locationLabel(location: string | undefined): string {
  return LOCATION_LABELS[location ?? ''] ?? location ?? ''
}

/**
 * The services a session can open, Strengths and Needs first.
 * Tiering Assessment only shows for scenarios with the Tiering Assessment flag.
 */
export function sessionServices(flags: TrainingScenarioFlag[]): TargetApplication[] {
  const available = resolveHandoverConfig(flags).availableServices

  return SERVICE_ORDER.filter(
    service =>
      available.includes(service) && (service !== 'tiering-assessment' || flags.includes('TIERING_ASSESSMENT')),
  )
}

export function randomisedFieldsFor(scenario: {
  flags: TrainingScenarioFlag[]
  fixedValues: PartialScenarioValues
}): ScenarioFieldKey[] {
  return getRandomizeFields(scenario.fixedValues, getExcludedFields(scenario.flags, scenario.fixedValues))
}

/** Services, setting and whether the case details are random, as the prototype describes a scenario */
export function scenarioSummary(scenario: LaunchpadScenario): string {
  const services = sessionServices(scenario.flags)
  const sanV2 = SAN_V2_SCENARIOS.includes(scenario.id) || SAN_V2_SCENARIOS.includes(scenario.basedOnPresetId ?? '')
  const serviceNames = [
    ...(services.includes('strengths-and-needs') ? [sanV2 ? 'Strengths and Needs (v2)' : 'Strengths and Needs'] : []),
    ...(services.includes('sentence-plan') ? ['Sentence Plan'] : []),
  ]
  const randomised = randomisedFieldsFor(scenario)
  const setting = randomised.includes('location') ? 'Community or prison' : locationLabel(scenario.fixedValues.location)
  const details =
    randomised.includes('givenName') || randomised.includes('familyName')
      ? 'Randomised case details'
      : 'Set case details'

  return [serviceNames.join(' and '), setting, details].filter(Boolean).join(' · ')
}

function presetScenarios(): LaunchpadScenario[] {
  return scenarioPresets.map(preset => ({
    id: preset.id,
    name: preset.name,
    displayName: DISPLAY_NAMES[preset.id] ?? preset.name,
    shortDescription: preset.shortDescription,
    description: preset.description,
    custom: false,
    flags: preset.flags,
    fixedValues: preset.fixedValues,
  }))
}

function savedToLaunchpadScenario(saved: SavedScenario & { mergeOldPk?: string }): LaunchpadScenario {
  return {
    id: saved.id,
    name: saved.name,
    displayName: saved.name,
    shortDescription: saved.shortDescription,
    description: saved.description,
    custom: true,
    basedOnPresetId: saved.basedOnPresetId,
    flags: saved.flags,
    fixedValues: saved.fixedValues,
    mergeOldPk: saved.mergeOldPk,
  }
}

/** Built-in presets first, then saved scenarios in the order they were saved. Learners and trainers see the same list */
export function scenarioList(trainingLauncher: TrainingLauncherPreferences): LaunchpadScenario[] {
  return [...presetScenarios(), ...trainingLauncher.savedScenarios.map(savedToLaunchpadScenario)]
}

export function findScenario(
  trainingLauncher: TrainingLauncherPreferences,
  scenarioId: unknown,
): LaunchpadScenario | undefined {
  return scenarioList(trainingLauncher).find(scenario => scenario.id === scenarioId)
}

/** Description under the scenario name. Saved scenarios keep the trainer's own description */
export function scenarioDescription(scenario: LaunchpadScenario): string {
  return scenario.custom && scenario.description ? scenario.description : scenarioSummary(scenario)
}

/** Shorter name for the sessions filter */
export function shortScenarioName(scenario: LaunchpadScenario): string {
  return scenario.displayName.replace(/\bStrengths and Needs\b/gi, 'SAN').replace(/\bSentence Plan\b/gi, 'SP')
}
