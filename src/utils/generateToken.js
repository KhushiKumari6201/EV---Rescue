import jwt from 'jsonwebtoken'
import { env, isJwtConfigured } from '../config/env.js'
import ApiError from './ApiError.js'

// Create the signed JWT given to a user after register / login.
// Keep the payload small: user id (sub) and role. The auth middleware reloads
// the fresh user from the database on every protected request.
export default function generateToken(user) {
  if (!isJwtConfigured()) {
    throw new ApiError(500, 'Authentication is not configured on the server.', undefined, 'AUTH_NOT_CONFIGURED')
  }

  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN },
  )
}
