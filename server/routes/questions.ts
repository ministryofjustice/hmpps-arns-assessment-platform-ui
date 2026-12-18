import { RequestHandler, Router } from 'express'
import { NotFound } from 'http-errors'
import { createRemoteJWKSet, JWTVerifyGetKey, jwtVerify } from 'jose'
import config from '../config'
import { formConfigsByVersion } from '../forms/strengths-and-needs/constants/formConfigRegistry'
import { Questions, Question as QuestionField } from '../forms/strengths-and-needs/constants/formConfig'

const hmppsAuthSigningKeys = createRemoteJWKSet(new URL(`${config.apis.hmppsAuth.url}/.well-known/jwks.json`))
// HMPPS Auth sets `iss` from its public URL, so this matches tokens from the same auth server the users sign in to.
const hmppsAuthIssuer = `${config.apis.hmppsAuth.externalUrl}/issuer`

// Responds directly because the shared error handler signs the user out on a 401/403.
const requireBearerRole =
  (role: string, signingKeys: JWTVerifyGetKey): RequestHandler =>
  async (req, res, next) => {
    const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1]
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    try {
      const { payload } = await jwtVerify<{ authorities?: string[] }>(token, signingKeys, { issuer: hmppsAuthIssuer })
      return payload.authorities?.includes(`ROLE_${role}`) ? next() : res.status(403).json({ error: 'Forbidden' })
    } catch {
      return res.status(401).json({ error: 'Unauthorized' })
    }
  }

export default function questionsRoutes(signingKeys: JWTVerifyGetKey = hmppsAuthSigningKeys): Router {
  const router = Router()

  router.get('/:version/questions', requireBearerRole('REPORTING_READ', signingKeys), (req, res, next) => {
    // GET /strengths-and-needs/v2.0/questions → req.params.version === 'v2.0'
    const formConfig = formConfigsByVersion[req.params.version]

    // An unknown version like 'v9.9' finds nothing → 404 rather than an empty file
    if (!formConfig) {
      return next(new NotFound(`Unknown form version ${req.params.version}`))
    }
    formConfig.version

    const sections: Questions = Object.values(formConfig.fields).reduce((acc, field) => {
      if (field.section) {
        if (!acc[field.section]) {
          acc[field.section] = []
        }
        acc[field.section] = [
          ...(acc[field.section] ?? []),
          {
            text: field.text,
            code: field.code,
          } as QuestionField,
        ]
      }
      return acc
    }, {} as Questions)

    return res.json(sections)
  })

  return router
}
