import { createTestEffectContext } from '@ministryofjustice/hmpps-forge/core/testing'
import { deriveDrugCategoriesV2 } from './deriveDrugCategoriesV2'
import { StrengthsAndNeedsContext, StrengthsAndNeedsEffectsDeps } from '../types'

describe('deriveDrugCategoriesV2', () => {
  it('derives drug groups using last-used and last-injected answers', async () => {
    const context = createTestEffectContext({
      answers: {
        select_misused_drugs: ['AMPHETAMINES', 'CANNABIS', 'HEROIN', 'KETAMINE', 'MEPHEDRONE'],
        drug_last_used_amphetamines: 'LAST_SIX',
        drug_last_used_cannabis: 'MORE_THAN_SIX',
        drug_last_used_heroin: 'LAST_SIX',
        drug_last_used_ketamine: 'MORE_THAN_SIX',
        drug_last_used_mephedrone: 'LAST_SIX',
        drugs_injected_amphetamines: ['LAST_SIX'],
        drugs_injected_heroin: ['LAST_SIX', 'MORE_THAN_SIX'],
        drugs_injected_ketamine: ['LAST_SIX'],
        drugs_injected_mephedrone: ['MORE_THAN_SIX'],
      },
    }) as unknown as StrengthsAndNeedsContext

    await deriveDrugCategoriesV2({} as StrengthsAndNeedsEffectsDeps)(context)

    expect(context.getData('drugsUsedInLastSix')).toEqual([
      expect.objectContaining({ value: 'AMPHETAMINES' }),
      expect.objectContaining({ value: 'HEROIN' }),
      expect.objectContaining({ value: 'MEPHEDRONE' }),
    ])
    expect(context.getData('drugsUsedMoreThanSix')).toEqual([
      expect.objectContaining({ value: 'CANNABIS' }),
      expect.objectContaining({ value: 'KETAMINE' }),
    ])
    expect(context.getData('drugsInjectedInLastSix')).toEqual([
      expect.objectContaining({ value: 'AMPHETAMINES' }),
      expect.objectContaining({ value: 'HEROIN' }),
      expect.objectContaining({ value: 'KETAMINE' }),
    ])
    expect(context.getData('drugsInjectedMoreThanSix')).toEqual([
      expect.objectContaining({ value: 'HEROIN' }),
      expect.objectContaining({ value: 'MEPHEDRONE' }),
    ])
    expect(context.getData('injectableSelectedDrugs')).toEqual([
      expect.objectContaining({ value: 'AMPHETAMINES' }),
      expect.objectContaining({ value: 'HEROIN' }),
      expect.objectContaining({ value: 'KETAMINE' }),
      expect.objectContaining({ value: 'MEPHEDRONE' }),
    ])
  })
})
