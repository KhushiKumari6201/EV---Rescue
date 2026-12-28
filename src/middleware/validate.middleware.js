import { validationResult } from 'express-validator'
import ApiError from '../utils/ApiError.js'

// Runs after the express-validator chains in a route.
// If any rule failed, it sends one tidy 422 response:
// { success: false, message, errors: [{ field, message }] }
export function validate(req, res, next) {
  const result = validationResult(req)
  if (result.isEmpty()) return next()

  const errors = []
  const seen = new Set()

  for (const item of result.array()) {
    const field = item.path || item.param || 'field'
    const key = `${field}:${item.msg}`
    if (seen.has(key)) continue // skip exact duplicates
    seen.add(key)
    errors.push({ field, message: item.msg })
  }

  return next(
    new ApiError(422, 'Please check the highlighted fields and try again.', errors, 'VALIDATION_ERROR'),
  )
}
