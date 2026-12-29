// An error we throw on purpose (bad input, not logged in, not found...).
// The central error handler turns it into a clean JSON response.
export default class ApiError extends Error {
  constructor(statusCode, message, errors = undefined, code = undefined) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
    this.errors = errors // optional [{ field, message }]
    this.code = code // optional short machine-readable code
    Error.captureStackTrace?.(this, ApiError)
  }
}
