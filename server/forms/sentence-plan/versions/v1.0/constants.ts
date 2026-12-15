import { Data, Transformer } from '@ministryofjustice/hmpps-forge/core/authoring'
import { CriminogenicNeedsData } from '../../../../interfaces/coordinator-api/entityAssessment'

export const formVersion = 'v1.0'
export const sentencePlanBasePath = `/sentence-plan/${formVersion}`
export const sentencePlanOverviewPath = `${sentencePlanBasePath}/plan/overview`
export const sentencePlanPrintPreviewPath = `${sentencePlanBasePath}/plan/print-preview`
export const sentencePlanPrintPreviewPdfPath = `${sentencePlanPrintPreviewPath}/pdf`

/**
 * Centralised data accessors for case data.
 * Use these throughout the form configuration so if paths change, we only update here.
 */
export const CaseData = {
  Forename: Data('caseData.name.forename'),
  ForenamePossessive: Data('caseData.name.forename').pipe(Transformer.String.Possessive()),
  Surname: Data('caseData.name.surname'),
  Crn: Data('caseData.crn'),
}

/**
 * Actor enum values to human-readable labels.
 * Note: 'person_on_probation' is handled specially using the person's name.
 */
export const actorLabels: Record<string, string> = {
  probation_practitioner: 'Probation practitioner',
  prison_offender_manager: 'Prison offender manager',
  programme_staff: 'Programme staff',
  partnership_agency: 'Partnership agency',
  crs_provider: 'Commissioned rehabilitative services (CRS) provider',
  someone_else: 'Someone else',
}

export const actorLabelOptions = [
  { value: '', text: 'Choose someone' },
  { value: 'person_on_probation', text: CaseData.Forename },
  ...Object.entries(actorLabels).map(([value, text]) => ({ value, text })),
]

/**
 * Unified configuration for areas of need.
 *
 * Combines form display properties with API mapping configuration:
 * - slug: URL route parameter (e.g., 'accommodation')
 * - text: Display label (e.g., 'Accommodation')
 * - value: Form field value (e.g., 'area_accommodation')
 * - crimNeedsKey: Key for CriminogenicNeedsData from handover/coordinator APIs
 * - assessmentKey: Key prefix for OASys equivalent fields from coordinator API
 * - handoverPrefix: Prefix for handover API field names (e.g., 'acc' → accLinkedToHarm)
 * - upperBound: Maximum possible score for the area (null for areas without scoring)
 * - threshold: Score above which an area is considered "high scoring" (null for areas without scoring)
 * - goals: Suggested goal templates for practitioners
 */
export const areasOfNeed = [
  {
    slug: 'accommodation',
    text: 'Accommodation',
    value: 'area_accommodation',
    crimNeedsKey: 'accommodation' as keyof CriminogenicNeedsData,
    assessmentKey: 'accommodation',
    handoverPrefix: 'acc',
    upperBound: 6 as number | null,
    threshold: 1 as number | null,
    goals: [
      'I will find a place to live so that I am no longer homeless',
      'I will find a place to live that better meets my needs because [add why]',
      'I will keep the place where I live so that [add why]',
      'I will follow the rules in my tenancy agreement',
      'I will work towards moving to a [add category] prison',
      'I will work with [add who] to find a place to live when I leave prison',
    ],
  },
  {
    slug: 'employment-and-education',
    text: 'Employment and education',
    value: 'area_employment_and_education',
    crimNeedsKey: 'educationTrainingEmployability' as keyof CriminogenicNeedsData,
    assessmentKey: 'employment_education',
    handoverPrefix: 'ete',
    upperBound: 4 as number | null,
    threshold: 1 as number | null,
    goals: [
      'I will find a job, so that [add why]',
      'I will complete [add course or qualification]',
      'I will [give back to or help] my local community through my [add unpaid work project]',
      'I will build my skills in [add skill area] to help me find a better job',
      'I will build my confidence so I can find a job',
      'I will take part in learning while in prison',
      'I will [get/keep] a job while in prison',
    ],
  },
  {
    slug: 'finances',
    text: 'Finances',
    value: 'area_finances',
    crimNeedsKey: 'finance' as keyof CriminogenicNeedsData,
    assessmentKey: 'finance',
    handoverPrefix: 'finance',
    upperBound: null as number | null,
    threshold: null as number | null,
    goals: [
      'I will learn new ways to manage my money and not spend more than I get',
      'I will reduce my [debts, fines or bills - add amount if known] to help me manage my money better',
    ],
  },
  {
    slug: 'drug-use',
    text: 'Drug use',
    value: 'area_drug_use',
    crimNeedsKey: 'drugMisuse' as keyof CriminogenicNeedsData,
    assessmentKey: 'drug_use',
    handoverPrefix: 'drug',
    upperBound: 8 as number | null,
    threshold: 0 as number | null,
    goals: [
      'I will keep [add activity or behaviour] to help me stay off drugs',
      'I will learn more about why I use drugs when [add reasons for drug use]',
      'I will increase the days I do not use drugs each week from [number of days] to [number of days]',
      'I will learn how drugs affect my body when driving',
      'I will reduce my [Methadone/Subutex] prescription so that [add why]',
    ],
  },
  {
    slug: 'alcohol-use',
    text: 'Alcohol use',
    value: 'area_alcohol_use',
    crimNeedsKey: 'alcoholMisuse' as keyof CriminogenicNeedsData,
    assessmentKey: 'alcohol_use',
    handoverPrefix: 'alcohol',
    upperBound: 4 as number | null,
    threshold: 1 as number | null,
    goals: [
      'I will learn how drinking affects my body and my behaviour',
      'I will [stop/stay off] alcohol so that [add why]',
      'I will increase the number of days each week when I do not drink alcohol from [number] to [number]',
      'I will learn how alcohol affects my driving',
    ],
  },
  {
    slug: 'health-and-wellbeing',
    text: 'Health and wellbeing',
    value: 'area_health_and_wellbeing',
    crimNeedsKey: 'healthAndWellbeing' as keyof CriminogenicNeedsData,
    assessmentKey: 'health_wellbeing',
    handoverPrefix: 'emo',
    upperBound: null as number | null,
    threshold: null as number | null,
    goals: [
      'I will learn ways to manage my feelings so that I can understand my behaviour and feel better',
      'I will learn how things that happened in the past affect me so I can manage my feelings better',
      'I will improve my mental health, so that [add why]',
      'I will learn how to talk and listen with my [partner, family, children or friends] to build safer relationships',
      "I will [work / keep working] with Children's Services to help me build a better relationship with my children",
      'I will improve my physical health, so that [add why]',
      'I will exercise for [add minutes or hours] each week to help me feel less stressed and healthier',
      'I will increase the number of days each week when I do not gamble from [x] days to [y] days',
      'I will think about why I gamble and how it affects my life',
      'I will explore how gambling affects others [so that ]',
    ],
  },
  {
    slug: 'personal-relationships-and-community',
    text: 'Personal relationships and community',
    value: 'area_personal_relationships_and_community',
    crimNeedsKey: 'personalRelationshipsAndCommunity' as keyof CriminogenicNeedsData,
    assessmentKey: 'personal_relationships_community',
    handoverPrefix: 'rel',
    upperBound: 6 as number | null,
    threshold: 1 as number | null,
    goals: [
      'I will work on [add behaviour] to build a healthier relationship with my [partner, friends, children]',
      "I will learn how to better meet my children's needs so that I can [get back in touch with /see] my children",
      'I will build positive and supportive relationships within my local community',
      'I will work with [add role] to improve how we work together',
      'I will [build/keep] a relationship with [add who] while I am in prison',
    ],
  },
  {
    slug: 'thinking-behaviours-and-attitudes',
    text: 'Thinking, behaviours and attitudes',
    value: 'area_thinking_behaviours_and_attitudes',
    crimNeedsKey: 'thinkingBehaviourAndAttitudes' as keyof CriminogenicNeedsData,
    assessmentKey: 'thinking_behaviours_attitudes',
    handoverPrefix: 'think',
    upperBound: 10 as number | null,
    threshold: 2 as number | null,
    goals: [
      'I will think about how what I do affects [others, my family, my partner or my friends] and how it makes them feel',
      'I will take part in [add programme or support sessions] so that [add why]',
      'I will follow my licence conditions in order to [add why]',
      'I will find people I can talk to when I have a problem so that I can get help',
      'I will think about what is important to me so that I know what I want to achieve',
      'I will find things I enjoy doing and make time for them so that [add why]',
    ],
  },
]

export const subAreasOfNeed = [
  {
    parentAreaOfNeedCrimKey: 'thinkingBehaviourAndAttitudes',
    text: 'Lifestyle and associates',
    value: 'area_lifestyle_and_associates',
    crimNeedsKey: 'lifestyleAndAssociates' as keyof CriminogenicNeedsData,
    handoverPrefix: 'lifestyle',
    upperBound: 6 as number | null,
    threshold: 1 as number | null,
  },
]

export const areaOfNeedSlugs = areasOfNeed.map(a => a.slug)

export type AreaOfNeedSlug = (typeof areaOfNeedSlugs)[number]
