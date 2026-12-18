import { step } from '@ministryofjustice/hmpps-forge/core/authoring'

/** The launchpad home page, where people pick the Learners or Trainers space */
export const homeStep = step({
  path: '/home',
  title: 'Training environment',
  reachability: { entryWhen: true },
  blocks: [],
  view: {
    template: 'training-launchpad/views/home',
  },
})
