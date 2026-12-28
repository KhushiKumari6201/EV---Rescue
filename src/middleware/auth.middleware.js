import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import { env, isJwtConfigured } from '../config/env.js'
import User from '../models/User.js'
import ApiError from '../utils/ApiError.js'

const BEARER_PATTERN = /^Bearer\s+(.+)$/i

// "protect" middleware: runs before every route that needs a logged-in user.
// It checks the "Authorization: Bearer <token>" header, verifies the JWT, loads
// the fresh user from MongoDB and attaches it as req.user.
export async function protect(req, res, next) {
  try {
    if (!isJwtConfigured()) {
      throw new ApiError(500, 'Authentication is not configured on the server.', undefined, 'AUTH_NOT_CONFIGURED')
    }

    const match = BEARER_PATTERN.exec(req.headers.authorization || '')
    const token = match?.[1]?.trim()
    if (!token) {
      throw new ApiError(401, 'Not authorized. Please log in.', undefined, 'UNAUTHORIZED')
    }

    let payload
    try {
      payload = jwt.verify(token, env.JWT_SECRET)
    } catch {
      // Bad signature, expired token, wrong secret...
      throw new ApiError(
        401,
        'Your session is invalid or has expired. Please log in again.',
        undefined,
        'INVALID_TOKEN',
      )
    }

    if (typeof payload !== 'object' || !mongoose.isValidObjectId(payload.sub)) {
      throw new ApiError(
        401,
        'Your session is invalid or has expired. Please log in again.',
        undefined,
        'INVALID_TOKEN',
      )
    }

    // passwordHash is excluded automatically by the User schema (select: false).
    const user = await User.findById(payload.sub)
    if (!user) {
      throw new ApiError(
        401,
        'The account for this session no longer exists. Please log in again.',
        undefined,
        'INVALID_TOKEN',
      )
    }

    // Deactivated accounts lose access immediately, even with an old valid token.
    if (!user.isActive) {
      throw new ApiError(
        401,
        'Your account has been deactivated. Please contact support.',
        undefined,
        'ACCOUNT_INACTIVE',
      )
    }

    req.user = user
    next()
  } catch (error) {
    next(error)
  }
}

export default protect
