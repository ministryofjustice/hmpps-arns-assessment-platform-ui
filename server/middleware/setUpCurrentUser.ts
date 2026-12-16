import { jwtDecode } from 'jwt-decode'
import express from 'express'
import { UUID } from 'crypto'
import { convertToTitleCase } from '../utils/utils'
import logger from '../../logger'

export default function setUpCurrentUser() {
  const router = express.Router()

  router.use((req, res, next) => {
    // Skip if bypassed and no user token (unauthenticated on bypassed path)
    // For authenticated users on bypassed paths, we still want to populate user details
    if (req.authBypassed && !res.locals.user?.token) {
      return next()
    }

    try {
      const {
        name,
        user_id: userId,
        user_uuid: userUuid,
        authorities: roles = [],
      } = jwtDecode(res.locals.user.token) as {
        name?: string
        user_id?: string
        user_uuid?: UUID
        authorities?: string[]
      }

      const userRoles = roles.map(role => role.substring(role.indexOf('_') + 1))

      res.locals.user = {
        ...res.locals.user,
        userId: userId ?? res.locals.user.userId,
        userUuid,
        name: name ?? res.locals.user.name,
        displayName: convertToTitleCase(name),
        userRoles,
      }

      res.locals.userContext =
        res.locals.user.authSource === 'HMPPS_AUTH'
          ? (userRoles[0] ?? 'UNKNOWN')
          : (req.session.handoverContext?.subject.location ?? 'UNKNOWN')

      req.session.principal = {
        identifier: userId || res.locals.user.username,
        username: res.locals.user.username,
        displayName: convertToTitleCase(name),
      }

      req.state = {
        ...req.state,
        user: {
          id: res.locals.user.username,
          name: name ?? res.locals.user.username,
          displayName: convertToTitleCase(name),
          authSource: res.locals.user.authSource,
          token: res.locals.user.token,
          userRoles,
        },
      }

      return next()
    } catch (error) {
      logger.error(error, `Failed to populate user details for: ${res.locals.user && res.locals.user.username}`)
      return next(error)
    }
  })

  return router
}
