import crypto from 'node:crypto'
import { TrainingSessionLauncherEffectsDeps } from '../../training-session-launcher/effects/types'
import { SavedScenario } from '../../training-session-launcher/types'
import { customiseOptions, parseCustomiseForm, randomiseFormValues, readFormValues, toFormValues } from './customise'
import { findScenario, scenarioList } from './scenarios'
import {
  addNotification,
  launchpadUrl,
  LaunchpadContext,
  NOTIFICATION_TARGETS,
  readTrainingLauncher,
  requirePreferencesId,
  rolePaths,
  updateTrainingLauncher,
} from './shared'

/**
 * A saved scenario with the previous OASys assessment PK the Merged flag needs.
 * The PK is kept with the scenario so Start a new session can merge it.
 */
export type LaunchpadSavedScenario = SavedScenario & { mergeOldPk?: string }

/**
 * Sets data `customise` for the customise page, starting from the scenario in post `basedOn` or query `scenario`.
 * After a POST that did not redirect, the template shows data `customiseForm` (the posted or randomised form) instead.
 */
export const loadCustomiseForm = (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext) => {
  const trainingLauncher = await readTrainingLauncher(deps, requirePreferencesId(context))
  const baseId = context.getPostData('basedOn') ?? context.getQueryParam('scenario')
  const base = findScenario(trainingLauncher, baseId) ?? scenarioList(trainingLauncher)[0]

  context.setData('customise', {
    base: { id: base.id, name: base.displayName },
    form: toFormValues(base.fixedValues, {
      name: `${base.displayName} (Customised)`,
      description: base.custom ? base.description : '',
      basedOn: base.id,
      flags: base.flags,
    }),
    options: customiseOptions,
  })
}

/** Replaces every setting on the customise form with a random value. The form is shown again to edit */
export const randomiseCustomiseForm = () => async (context: LaunchpadContext) => {
  context.setData('customiseForm', randomiseFormValues(readFormValues(name => context.getPostData(name))))
}

/** Saves the customise form as a new scenario. Sets data `savedScenarioId` when it was saved */
export const saveCustomScenario = (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext) => {
  const form = readFormValues(name => context.getPostData(name))
  const parsed = parseCustomiseForm(form)

  context.setData('customiseForm', form)

  if (parsed.errors.length > 0) {
    context.setData('customiseErrors', parsed.errors)
    context.setData('customiseFieldErrors', parsed.fieldErrors)
    return
  }

  const preferencesId = requirePreferencesId(context)
  const trainingLauncher = await readTrainingLauncher(deps, preferencesId)
  const base = findScenario(trainingLauncher, parsed.basedOn)
  const basedOnPresetId = base?.custom ? (base.basedOnPresetId ?? null) : (base?.id ?? null)
  const description = parsed.description || `Custom scenario based on ${base?.displayName ?? 'a preset'}.`
  const now = Date.now()
  const scenario: LaunchpadSavedScenario = {
    id: crypto.randomUUID(),
    name: parsed.name,
    shortDescription: description,
    description,
    createdAt: now,
    updatedAt: now,
    basedOnPresetId,
    flags: parsed.flags,
    fixedValues: parsed.fixedValues,
    ...(parsed.flags.includes('MERGED') ? { mergeOldPk: parsed.mergeOldPk } : {}),
  }

  await updateTrainingLauncher(deps, preferencesId, current => ({
    ...current,
    savedScenarios: [...current.savedScenarios, scenario],
  }))

  context.setData('savedScenarioId', scenario.id)
  addNotification(context, {
    type: 'success',
    title: 'New scenario added',
    message: `${scenario.name} has been added to your scenarios list.`,
    target: NOTIFICATION_TARGETS.trainer,
  })
}

/** Sets data `confirm` for the delete scenario page. Only saved scenarios can be deleted */
export const loadDeleteScenarioConfirm =
  (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext) => {
    const trainingLauncher = await readTrainingLauncher(deps, requirePreferencesId(context))
    const id = context.getQueryParam('scenario') ?? context.getPostData('scenario')
    const saved = trainingLauncher.savedScenarios.find(scenario => scenario.id === id)

    if (saved) {
      context.setData('confirm', {
        title: `Are you sure you want to delete '${saved.name}'?`,
        body: 'This will delete the saved scenario. It will not remove any training sessions you have already started.',
        confirmText: 'Yes, delete',
        cancelHref: launchpadUrl(rolePaths('trainer').scenario, { scenario: saved.id }),
        fields: { scenario: saved.id },
      })
    }
  }

/** Deletes the saved scenario in post `scenario`. Built-in presets cannot be deleted */
export const deleteSavedScenario = (deps: TrainingSessionLauncherEffectsDeps) => async (context: LaunchpadContext) => {
  const preferencesId = requirePreferencesId(context)
  const scenarioId = context.getPostData('scenario')
  let deleted: SavedScenario | undefined

  await updateTrainingLauncher(deps, preferencesId, current => {
    deleted = current.savedScenarios.find(saved => saved.id === scenarioId)

    return { ...current, savedScenarios: current.savedScenarios.filter(saved => saved.id !== scenarioId) }
  })

  if (deleted) {
    addNotification(context, {
      type: 'success',
      title: 'Scenario deleted',
      message: `${deleted.name} has been deleted.`,
      target: NOTIFICATION_TARGETS.trainer,
    })
  }
}
