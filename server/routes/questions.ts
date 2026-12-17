import { RequestHandler, Router } from 'express'
import { NotFound } from 'http-errors'
import { formConfigsByVersion } from '../forms/strengths-and-needs/constants/formConfigRegistry'
import { Questions, Question as QuestionField } from '../forms/strengths-and-needs/constants/formConfig'

// userRoles have the ROLE_ prefix stripped, so 'REPORTING_READ' matches the ROLE_REPORTING_READ authority.
// Responds directly because the shared error handler signs the user out on a 403.
const requireRole =
  (role: string): RequestHandler =>
  (req, res, next) =>
    res.locals.user?.userRoles?.includes(role) ? next() : res.status(403).json({ error: 'Forbidden' })

export default function questionsRoutes(): Router {
  const router = Router()

  router.get('/:version/questions', requireRole('REPORTING_READ'), (req, res, next) => {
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
