// Wraps an async route handler so any thrown error goes to Express's error handler.
// Usage: router.get('/me', protect, asyncHandler(async (req, res) => { ... }))
export default function asyncHandler(handler) {
  return function wrappedHandler(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next)
  }
}
