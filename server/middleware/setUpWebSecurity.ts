import crypto from 'crypto'
import type { IncomingMessage, ServerResponse } from 'http'
import express, { Router, Request, Response, NextFunction } from 'express'
import helmet from 'helmet'
import config from '../config'

export default function setUpWebSecurity(): Router {
  const router = express.Router()

  // Secure code best practice - see:
  // 1. https://expressjs.com/en/advanced/best-practice-security.html,
  // 2. https://www.npmjs.com/package/helmet
  router.use((req: Request, res: Response, next: NextFunction) => {
    const cspNonce = crypto.randomBytes(16).toString('hex')
    res.locals.cspNonce = cspNonce
    req.state = { ...req.state, cspNonce }
    next()
  })
  router.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader(
      'Permissions-Policy',
      'geolocation=(), camera=(), microphone=(), payment=(), usb=(), fullscreen=(self)',
    )
    next()
  })
  router.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          // This nonce allows us to use scripts with the use of the `cspNonce` local, e.g (in a Nunjucks template):
          // <script nonce="{{ cspNonce }}">
          // or
          // <link href="http://example.com/" rel="stylesheet" nonce="{{ cspNonce }}">
          // This ensures only scripts we trust are loaded, and not anything injected into the
          // page by an attacker.
          scriptSrc: [
            "'self'",
            // helmet's CSP directive function type uses raw node http types; cast to access Express's `res.locals`
            (_req: IncomingMessage, res: ServerResponse) => `'nonce-${(res as Response).locals.cspNonce}'`,
            'https://embed.smartsurvey.io',
          ],
          styleSrc: [
            "'self'",
            (_req: IncomingMessage, res: ServerResponse) => `'nonce-${(res as Response).locals.cspNonce}'`,
          ],
          // SmartSurvey injects <style> elements and inline style attributes without nonces
          styleSrcElem: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          styleSrcAttr: ["'unsafe-inline'"],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          connectSrc: ["'self'", 'https://www.smartsurvey.co.uk', 'https://*.applicationinsights.azure.com'],
          imgSrc: ["'self'", 'https://embed.smartsurvey.io'],
          formAction: [
            `'self' https://*.hmpps.service.justice.gov.uk ${config.apis.hmppsAuth.externalUrl} ${config.apis.arnsHandover.externalUrl} ${config.sanLegacyUrl}`,
          ],
          ...(config.https ? {} : { upgradeInsecureRequests: null }),
        },
      },
      // You can bypass it for specific resources by adding the crossorigin attribute:
      // <img src="https://thirdparty.com/img.png" crossorigin>
      crossOriginEmbedderPolicy: { policy: 'require-corp' },
      xXssProtection: false,
    }),
  )
  return router
}
