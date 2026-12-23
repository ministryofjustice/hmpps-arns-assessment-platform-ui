import config from '../config'

export const FEATURE_FLAG_NAMESPACE = config.featureFlagNamespace
export const UPDATE_INTERVAL_SECONDS = 120

export const DOWNTIME_BANNER_CONTENT_FLAG = 'sp-downtime-notification-banner-content'

export interface DowntimeBannerContent {
  heading: string
  message: string
}

export const BooleanFeatureFlags = {
  ENABLE_SMART_SURVEY_IN_BETA: {
    fliptKey: 'sp-enable-smart-survey-in-private-beta',
    nunjucksKey: 'smartSurveyInPrivateBetaEnabled',
    fallbackState: false,
  },
  ENABLE_SMART_SURVEY_IN_NATIONAL_ROLLOUT: {
    fliptKey: 'sp-enable-smart-survey-in-national-rollout',
    nunjucksKey: 'smartSurveyInNationalRolloutEnabled',
    fallbackState: false,
  },
  ENABLE_SAN_V1_SMART_SURVEY_IN_BETA: {
    fliptKey: 'san-v1-enable-smart-survey-in-private-beta',
    nunjucksKey: 'sanV1SmartSurveyInPrivateBetaEnabled',
    fallbackState: false,
  },
  ENABLE_PRINT_AND_SHARE: {
    fliptKey: 'sp-enable-print-and-share',
    nunjucksKey: 'printAndShareEnabled',
    fallbackState: false,
  },
  ENABLE_SUPERVISION_PACKAGE: {
    fliptKey: 'sp-enable-supervision-package',
    nunjucksKey: 'supervisionPackageEnabled',
    fallbackState: false,
  },
  ENABLE_PLAN_AGREEMENT_UPDATES: {
    fliptKey: 'sp-enable-plan-agreement-updates',
    nunjucksKey: 'planAgreementUpdatesEnabled',
    fallbackState: false,
  },
  ENABLE_NEW_EARLY_ENGAGEMENT_IDENTIFICATION: {
    fliptKey: 'sp-enable-new-early-engagement-identification',
    nunjucksKey: 'newEarlyEngagementIdentificationEnabled',
    fallbackState: false,
  },
  ENABLE_REMOVE_WOMEN_CASES_EXTRA_APPT: {
    fliptKey: 'sp-enable-remove-women-cases-extra-appt',
    nunjucksKey: 'removeWomenCasesExtraApptEnabled',
    fallbackState: false,
  },
}

export interface FeatureFlagConfig {
  url: string
  environment?: string
  namespace: string
  updateInterval?: number
}

export type FeatureFlagsConfig = Record<string, FeatureFlag>

export type FeatureFlag = {
  fliptKey: string
  nunjucksKey: string
  fallbackState: boolean
}

export type BooleanFeatureFlagsResult = {
  booleanFeatureFlags: Record<string, boolean>
}

export const getFallbackFeatureFlags = (featureFlags: FeatureFlagsConfig): Record<string, boolean> => {
  const booleanFeatureFlags: Record<string, boolean> = {}
  for (const flag of Object.values(featureFlags)) {
    booleanFeatureFlags[flag.nunjucksKey] = flag.fallbackState
  }
  return booleanFeatureFlags
}
