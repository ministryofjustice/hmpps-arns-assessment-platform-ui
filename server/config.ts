import { AgentConfig } from '@ministryofjustice/hmpps-rest-client'

const production = process.env.NODE_ENV === 'production'

function get<T>(name: string, fallback: T, options = { requireInProduction: false }): T | string {
  if (process.env[name]) {
    return process.env[name]
  }
  if (fallback !== undefined && (!production || !options.requireInProduction)) {
    return fallback
  }
  throw new Error(`Missing env var ${name}`)
}

const requiredInProduction = { requireInProduction: true }
const ingressUrl = get('INGRESS_URL', 'http://localhost:3000', requiredInProduction)

const auditConfig = () => {
  const auditEnabled = get('AUDIT_ENABLED', 'false') === 'true'
  return {
    enabled: auditEnabled,
    queueUrl: get(
      'AUDIT_SQS_QUEUE_URL',
      'http://localhost:4566/000000000000/mainQueue',
      auditEnabled && requiredInProduction,
    ),
    serviceName: get('AUDIT_SERVICE_NAME', 'UNASSIGNED', auditEnabled && requiredInProduction),
    region: get('AUDIT_SQS_REGION', 'eu-west-2'),
  }
}

export default {
  buildNumber: get('BUILD_NUMBER', '1_0_0', requiredInProduction),
  productId: get('PRODUCT_ID', 'UNASSIGNED', requiredInProduction),
  gitRef: get('GIT_REF', 'xxxxxxxxxxxxxxxxxxx', requiredInProduction),
  branchName: get('GIT_BRANCH', 'xxxxxxxxxxxxxxxxxxx', requiredInProduction),
  production,
  https: process.env.NO_HTTPS === 'true' ? false : production,
  forgeDevToolsEnabled: get('FORGE_DEVTOOLS_ENABLED', 'false') === 'true',
  staticResourceCacheDuration: '1h',
  redis: {
    enabled: get('REDIS_ENABLED', 'false', requiredInProduction) === 'true',
    host: get('REDIS_HOST', 'localhost', requiredInProduction),
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
    password: process.env.REDIS_AUTH_TOKEN,
    tls_enabled: get('REDIS_TLS_ENABLED', 'false'),
  },
  cacheRedis: {
    host: get('CACHE_REDIS_HOST', 'localhost'),
    port: parseInt(process.env.CACHE_REDIS_PORT, 10) || 6379,
    password: process.env.CACHE_REDIS_AUTH_TOKEN,
    tls_enabled: get('REDIS_TLS_ENABLED', 'false'),
  },
  session: {
    secret: get('SESSION_SECRET', 'app-insecure-default-session', requiredInProduction),
    expiryMinutes: Number(get('WEB_SESSION_TIMEOUT_IN_MINUTES', 60)),
    warningAfterInactiveMinutes: Number(get('SESSION_WARNING_AFTER_INACTIVE_MINUTES', 50)),
    countdownMinutes: Number(get('SESSION_COUNTDOWN_MINUTES', 10)),
  },
  apis: {
    gotenberg: {
      url: get('GOTENBERG_API_URL', 'http://localhost:3001', requiredInProduction),
      healthPath: '/health',
      renderUrl: get('GOTENBERG_RENDER_URL', ingressUrl),
      timeout: {
        response: Number(get('GOTENBERG_TIMEOUT_RESPONSE', 30000)),
        deadline: Number(get('GOTENBERG_TIMEOUT_DEADLINE', 30000)),
      },
      agent: new AgentConfig(Number(get('GOTENBERG_TIMEOUT_RESPONSE', 30000))),
    },
    hmppsAuth: {
      url: get('HMPPS_AUTH_URL', 'http://localhost:9090/auth', requiredInProduction),
      healthPath: '/health/ping',
      externalUrl: get('HMPPS_AUTH_EXTERNAL_URL', get('HMPPS_AUTH_URL', 'http://localhost:9090/auth')),
      timeout: {
        response: Number(get('HMPPS_AUTH_TIMEOUT_RESPONSE', 10000)),
        deadline: Number(get('HMPPS_AUTH_TIMEOUT_DEADLINE', 10000)),
      },
      agent: new AgentConfig(Number(get('HMPPS_AUTH_TIMEOUT_RESPONSE', 10000))),
      authClientId: get('AUTH_CODE_CLIENT_ID', 'clientid', requiredInProduction),
      authClientSecret: get('AUTH_CODE_CLIENT_SECRET', 'clientsecret', requiredInProduction),
      systemClientId: get('CLIENT_CREDS_CLIENT_ID', 'clientid', requiredInProduction),
      systemClientSecret: get('CLIENT_CREDS_CLIENT_SECRET', 'clientsecret', requiredInProduction),
    },
    arnsHandover: {
      url: get('HMPPS_ARNS_HANDOVER_URL', 'http://localhost:7070', requiredInProduction),
      healthPath: '/health/ping',
      externalUrl: get('HMPPS_ARNS_HANDOVER_EXTERNAL_URL', get('HMPPS_ARNS_HANDOVER_URL', 'http://localhost:7070')),
      timeout: {
        response: Number(get('HMPPS_ARNS_HANDOVER_TIMEOUT_RESPONSE', 10000)),
        deadline: Number(get('HMPPS_ARNS_HANDOVER_TIMEOUT_DEADLINE', 10000)),
      },
      agent: new AgentConfig(Number(get('HMPPS_ARNS_HANDOVER_TIMEOUT_RESPONSE', 10000))),
      clientId: get('HMPPS_ARNS_HANDOVER_CLIENT_ID', 'clientid', requiredInProduction),
      clientSecret: get('HMPPS_ARNS_HANDOVER_CLIENT_SECRET', 'clientsecret', requiredInProduction),
    },
    tokenVerification: {
      url: get('TOKEN_VERIFICATION_API_URL', 'http://localhost:8100', requiredInProduction),
      healthPath: '/health/ping',
      timeout: {
        response: Number(get('TOKEN_VERIFICATION_API_TIMEOUT_RESPONSE', 5000)),
        deadline: Number(get('TOKEN_VERIFICATION_API_TIMEOUT_DEADLINE', 5000)),
      },
      agent: new AgentConfig(Number(get('TOKEN_VERIFICATION_API_TIMEOUT_RESPONSE', 5000))),
      enabled: get('TOKEN_VERIFICATION_ENABLED', 'false') === 'true',
    },
    aapApi: {
      url: get('AAP_API_URL', 'http://localhost:8080', requiredInProduction),
      healthPath: '/health/ping',
      timeout: {
        response: Number(get('AAP_API_TIMEOUT_RESPONSE', 5000)),
        deadline: Number(get('AAP_API_TIMEOUT_DEADLINE', 5000)),
      },
      agent: new AgentConfig(Number(get('AAP_API_TIMEOUT_RESPONSE', 5000))),
    },
    deliusApi: {
      url: get('DELIUS_API_URL', 'http://localhost:9091', requiredInProduction),
      healthPath: '/health/ping',
      timeout: {
        response: Number(get('DELIUS_API_TIMEOUT_RESPONSE', 5000)),
        deadline: Number(get('DELIUS_API_TIMEOUT_DEADLINE', 5000)),
      },
      agent: new AgentConfig(Number(get('DELIUS_API_TIMEOUT_RESPONSE', 5000))),
    },
    arnsApi: {
      url: get('ARNS_API_URL', 'http://localhost:9091', requiredInProduction),
      healthPath: '/health/ping',
      timeout: {
        response: Number(get('ARNS_API_TIMEOUT_RESPONSE', 5000)),
        deadline: Number(get('ARNS_API_TIMEOUT_DEADLINE', 5000)),
      },
      agent: new AgentConfig(Number(get('ARNS_API_TIMEOUT_RESPONSE', 5000))),
    },
    coordinatorApi: {
      url: get('COORDINATOR_API_URL', 'http://localhost:8070', requiredInProduction),
      healthPath: '/health/ping',
      timeout: {
        response: Number(get('COORDINATOR_API_TIMEOUT_RESPONSE', 10000)),
        deadline: Number(get('COORDINATOR_API_TIMEOUT_DEADLINE', 10000)),
      },
      agent: new AgentConfig(Number(get('COORDINATOR_API_TIMEOUT_RESPONSE', 10000))),
    },
    // HMPPS Tier — supplies the tier score and its status tag on the supervision package page
    tierApi: {
      url: get('TIER_API_URL', 'http://localhost:9091', requiredInProduction),
      healthPath: '/health/ping',
      timeout: {
        response: Number(get('TIER_API_TIMEOUT_RESPONSE', 5000)),
        deadline: Number(get('TIER_API_TIMEOUT_DEADLINE', 5000)),
      },
      agent: new AgentConfig(Number(get('TIER_API_TIMEOUT_RESPONSE', 5000))),
    },
    // Supervision Packages — supplies the phase, appointment allowance and sentence details
    supervisionPackageApi: {
      url: get('SUPERVISION_PACKAGE_API_URL', 'http://localhost:9091', requiredInProduction),
      healthPath: '/health/ping',
      timeout: {
        response: Number(get('SUPERVISION_PACKAGE_API_TIMEOUT_RESPONSE', 5000)),
        deadline: Number(get('SUPERVISION_PACKAGE_API_TIMEOUT_DEADLINE', 5000)),
      },
      agent: new AgentConfig(Number(get('SUPERVISION_PACKAGE_API_TIMEOUT_RESPONSE', 5000))),
    },
    wiremockAdmin: {
      url: get('WIREMOCK_ADMIN_URL', 'http://localhost:9091/__admin'),
      healthPath: '/health',
      timeout: {
        response: Number(get('WIREMOCK_ADMIN_TIMEOUT_RESPONSE', 5000)),
        deadline: Number(get('WIREMOCK_ADMIN_TIMEOUT_DEADLINE', 5000)),
      },
      agent: new AgentConfig(Number(get('WIREMOCK_ADMIN_TIMEOUT_RESPONSE', 5000))),
    },
  },
  sanUrl: get('SAN_URL', 'http://localhost:3000/strengths-and-needs/v1.0', requiredInProduction),
  sanLegacyUrl: get('SAN_LEGACY_URL', ''),
  sqs: {
    audit: auditConfig(),
  },
  sns: {
    region: get('SNS_REGION', 'eu-west-2'),
    topicArn: get('SNS_TOPIC_ARN', ''),
  },
  forms: {
    sentencePlan: {
      enabled: get('FORM_SENTENCE_PLAN_ENABLED', 'true') === 'true',
    },
    strengthsAndNeeds: {
      enabled: get('FORM_STRENGTHS_AND_NEEDS_ENABLED', 'true') === 'true',
    },
    trainingSessionLauncher: {
      enabled: get('FORM_TRAINING_SESSION_LAUNCHER_ENABLED', 'false') === 'true',
      // Lets the launcher offer Strengths and Needs (SAN) as a handover target. Turned off in training (ATE-33).
      sanTargetEnabled: get('TRAINING_LAUNCHER_SAN_TARGET_ENABLED', 'true') === 'true',
      // Lets the launcher offer Sentence Plan as a handover target
      sentencePlanTargetEnabled: get('TRAINING_LAUNCHER_SP_TARGET_ENABLED', 'true') === 'true',
    },
    dataDeletionTool: {
      enabled: get('FORM_DATA_DELETION_TOOL_ENABLED', 'false') === 'true',
      environments: {
        local: {
          authUrl: 'http:///hmpps-auth:9090/auth',
          apiUrl: 'http://aap-api:8080',
        },
        dev: {
          authUrl: 'https://sign-in-dev.hmpps.service.justice.gov.uk/auth',
          apiUrl: 'https://arns-assessment-platform-api-dev.hmpps.service.justice.gov.uk',
        },
        test: {
          authUrl: 'https://sign-in-dev.hmpps.service.justice.gov.uk/auth',
          apiUrl: 'https://arns-assessment-platform-api-test.hmpps.service.justice.gov.uk',
        },
        preprod: {
          authUrl: 'https://sign-in-preprod.hmpps.service.justice.gov.uk/auth',
          apiUrl: 'https://arns-assessment-platform-api-preprod.hmpps.service.justice.gov.uk',
        },
        prod: {
          authUrl: 'https://sign-in.hmpps.service.justice.gov.uk/auth',
          apiUrl: 'https://arns-assessment-platform-api.hmpps.service.justice.gov.uk',
        },
      },
    },
  },
  ingressUrl,
  logLevel: get('LOG_LEVEL', 'info'),
  environmentName: get('ENVIRONMENT_NAME', ''),
  privateBetaFeedbackUrl: get('PRIVATE_BETA_FEEDBACK_URL', '#'),
  nationalRolloutFeedbackUrl: get('NATIONAL_ROLLOUT_FEEDBACK_URL', '#'),
  serviceNowFormUrl: get('SERVICE_NOW_FORM_URL', '#service-now-link', requiredInProduction),
  oasysUrl: get('OASYS_URL', 'http://localhost:3000/training-session-launcher/sessions', requiredInProduction),
  oasysReviewUrl: get(
    'OASYS_REVIEW_URL',
    'http://localhost:3000/training-session-launcher/sessions',
    requiredInProduction,
  ),
  mpopUrl: get('MPOP_URL', 'http://localhost:3000/sign-in', requiredInProduction),
  smartSurveyPopupCode: get('SMART_SURVEY_POPUP_CODE', ''),
  featureFlagUrl: get('FEATURE_FLAG_URL', ''),
  appInsightsConnectionString: get('APPLICATIONINSIGHTS_CONNECTION_STRING', ''),

  // Target service OAuth client IDs for handover
  handoverTargets: {
    'sentence-plan': {
      clientId: get('SP_HANDOVER_CLIENT_ID', 'sentence-plan'),
      displayName: 'Sentence Plan',
    },
    'strengths-and-needs': {
      clientId: get('SAN_HANDOVER_CLIENT_ID', 'strengths-and-needs-assessment'),
      displayName: 'Strengths and Needs (SAN)',
    },
    'tiering-assessment': {
      clientId: get('TIERING_ASSESSMENT_CLIENT_ID', 'tiering-assessment'),
      displayName: 'Tiering Assessment',
    },
  },
  stubbedApis: {
    arnsApi: {
      enabled: get('CAN_STUB_ARNS_API', 'false') === 'true',
      stubPrefix: '/arns-api',
    },
  },
}
