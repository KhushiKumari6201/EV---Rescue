import { rateLimit } from 'express-rate-limit'

// Small helper so both limiters answer with the same JSON shape.
function createLimiter({ windowMs, limit, message, skipSuccessfulRequests = false }) {
  return rateLimit({
    windowMs,
    limit,
    skipSuccessfulRequests,
    standardHeaders: 'draft-8', // send RateLimit-* headers
    legacyHeaders: false, // no old X-RateLimit-* headers
    handler(_req, res) {
      res.status(429).json({
        success: false,
        message,
        code: 'RATE_LIMITED',
      })
    },
  })
}

// Login: allow 10 FAILED attempts per 15 minutes from one IP address.
// Successful logins do not count, so normal users are not blocked.
export const loginLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: 'Too many failed login attempts. Please wait a few minutes and try again.',
})

// Sign-up: allow 20 new accounts per hour from one IP address.
export const registerLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  message: 'Too many sign-up attempts from this address. Please try again later.',
})
