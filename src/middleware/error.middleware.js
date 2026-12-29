import mongoose from 'mongoose'
import { env } from '../config/env.js'
import ApiError from '../utils/ApiError.js'

// 404 handler: runs when no API route matched the request.
export function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`, undefined, 'NOT_FOUND'))
}

// Central error handler. Express recognises it by its 4 parameters.
// Every error leaves the API in the same shape:
// { success: false, message, errors?: [{ field, message }], code? }
export function errorHandler(error, req, res, next) {
  // If a response was already started, let Express finish it.
  if (res.headersSent) return next(error)

  const normalized = normalizeError(error)

  // Log unexpected server errors with their stack; normal 4xx answers stay quiet.
  if (normalized.statusCode >= 500) {
    console.error('[error]', error)
  }

  const body = {
    success: false,
    message: normalized.message,
  }
  if (normalized.errors?.length) body.errors = normalized.errors
  if (normalized.code) body.code = normalized.code

  return res.status(normalized.statusCode).json(body)
}

// Convert known error types into { statusCode, message, errors?, code? }.
function normalizeError(error) {
  // Errors thrown on purpose in controllers / middleware.
  if (error instanceof ApiError) {
    return {
      statusCode: error.statusCode,
      message: error.message,
      errors: error.errors,
      code: error.code,
    }
  }

  // Mongoose schema validation failed.
  if (error instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }))
    return {
      statusCode: 422,
      message: 'Please check the highlighted fields and try again.',
      errors,
      code: 'VALIDATION_ERROR',
    }
  }

  // Unique index collision (for example, two requests use the same email at once).
  if (error?.code === 11000) {
    const field = Object.keys(error.keyValue || error.keyPattern || {})[0] || 'field'
    const messages = {
      email: 'An account with this email already exists.',
      phone: 'An account with this phone number already exists.',
      plateNumber: 'A vehicle with this number plate already exists.',
    }
    const message = messages[field] || 'This value is already in use.'
    return {
      statusCode: 409,
      message,
      errors: [{ field, message }],
      code: 'DUPLICATE_VALUE',
    }
  }

  // A malformed MongoDB id (useful once routes accept :id params).
  if (error instanceof mongoose.Error.CastError) {
    return {
      statusCode: 400,
      message: `Invalid value for ${error.path}.`,
      code: 'BAD_REQUEST',
    }
  }

  // Malformed JSON sent to express.json().
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return { statusCode: 400, message: 'Request body is not valid JSON.', code: 'BAD_REQUEST' }
  }

  // JWT errors that reach this handler from anywhere else.
  if (
    error?.name === 'JsonWebTokenError' ||
    error?.name === 'TokenExpiredError' ||
    error?.name === 'NotBeforeError'
  ) {
    return {
      statusCode: 401,
      message: 'Your session is invalid or has expired. Please log in again.',
      code: 'INVALID_TOKEN',
    }
  }

  // Anything else: treat as a 500 and hide internal details in production.
  const statusCode = Number(error?.statusCode || error?.status) || 500
  const safeStatus = statusCode >= 400 && statusCode < 600 ? statusCode : 500
  return {
    statusCode: safeStatus,
    message:
      safeStatus >= 500 && env.NODE_ENV === 'production'
        ? 'Something went wrong on the server.'
        : error?.message || 'Something went wrong on the server.',
    code: safeStatus >= 500 ? 'INTERNAL_ERROR' : undefined,
  }
}
