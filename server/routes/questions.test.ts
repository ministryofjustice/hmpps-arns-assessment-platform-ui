import express, { ErrorRequestHandler, Express } from 'express'
import request from 'supertest'
import { createLocalJWKSet, exportJWK, generateKeyPair, KeyLike, SignJWT } from 'jose'
import questionsRoutes from './questions'
import config from '../config'
import { getFormVersions } from '../forms/strengths-and-needs/constants/formConfigRegistry'

describe('GET /strengths-and-needs/:version/questions', () => {
  const version = getFormVersions[0]
  const issuer = `${config.apis.hmppsAuth.externalUrl}/issuer`
  let app: Express
  let signingKey: KeyLike

  const signToken = (authorities: string[], key: KeyLike = signingKey) =>
    new SignJWT({ authorities })
      .setProtectedHeader({ alg: 'RS256' })
      .setIssuer(issuer)
      .setExpirationTime('5m')
      .sign(key)

  beforeAll(async () => {
    const { privateKey, publicKey } = await generateKeyPair('RS256')
    signingKey = privateKey
    const signingKeys = createLocalJWKSet({ keys: [{ ...(await exportJWK(publicKey)), alg: 'RS256' }] })

    const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
      res.status(error.status ?? 500).end()
    }
    app = express()
    app.use('/strengths-and-needs', questionsRoutes(signingKeys))
    app.use(errorHandler)
  })

  it('returns questions when the token has the REPORTING_READ role', async () => {
    const token = await signToken(['ROLE_REPORTING_READ'])

    await request(app)
      .get(`/strengths-and-needs/${version}/questions`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect('Content-Type', /json/)
  })

  it('returns 403 when the token does not have the REPORTING_READ role', async () => {
    const token = await signToken(['ROLE_OTHER'])

    const res = await request(app)
      .get(`/strengths-and-needs/${version}/questions`)
      .set('Authorization', `Bearer ${token}`)
      .expect(403)

    expect(res.body).toEqual({ error: 'Forbidden' })
  })

  it('returns 401 when there is no bearer token', async () => {
    const res = await request(app).get(`/strengths-and-needs/${version}/questions`).expect(401)

    expect(res.body).toEqual({ error: 'Unauthorized' })
  })

  it('returns 401 when the token is signed by an unknown key', async () => {
    const { privateKey } = await generateKeyPair('RS256')
    const token = await signToken(['ROLE_REPORTING_READ'], privateKey)

    await request(app)
      .get(`/strengths-and-needs/${version}/questions`)
      .set('Authorization', `Bearer ${token}`)
      .expect(401)
  })

  it('returns 401 when the token is from a different issuer', async () => {
    const token = await new SignJWT({ authorities: ['ROLE_REPORTING_READ'] })
      .setProtectedHeader({ alg: 'RS256' })
      .setIssuer('https://some-other-auth/issuer')
      .setExpirationTime('5m')
      .sign(signingKey)

    await request(app)
      .get(`/strengths-and-needs/${version}/questions`)
      .set('Authorization', `Bearer ${token}`)
      .expect(401)
  })

  it('returns 404 when the form version is unknown', async () => {
    const token = await signToken(['ROLE_REPORTING_READ'])

    await request(app).get('/strengths-and-needs/v9.9/questions').set('Authorization', `Bearer ${token}`).expect(404)
  })
})
