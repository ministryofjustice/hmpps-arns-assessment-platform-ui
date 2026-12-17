import request from 'supertest'
import { appWithAllRoutes, user } from './testutils/appSetup'
import { getFormVersions } from '../forms/strengths-and-needs/constants/formConfigRegistry'

describe('GET /strengths-and-needs/:version/questions', () => {
  const version = getFormVersions[0]

  it('returns questions when the user has the REPORTING_READ role', async () => {
    const app = appWithAllRoutes({ userSupplier: () => ({ ...user, userRoles: ['REPORTING_READ'] }) })

    await request(app).get(`/strengths-and-needs/${version}/questions`).expect(200).expect('Content-Type', /json/)
  })

  it('returns 403 when the user does not have the REPORTING_READ role', async () => {
    const app = appWithAllRoutes({ userSupplier: () => ({ ...user, userRoles: ['OTHER_ROLE'] }) })

    const res = await request(app).get(`/strengths-and-needs/${version}/questions`).expect(403)

    expect(res.body).toEqual({ error: 'Forbidden' })
  })

  it('returns 404 when the form version is unknown', async () => {
    const app = appWithAllRoutes({ userSupplier: () => ({ ...user, userRoles: ['REPORTING_READ'] }) })

    await request(app).get('/strengths-and-needs/v9.9/questions').expect(404)
  })
})
