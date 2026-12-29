import ApiError from '../utils/ApiError.js'

// "authorize" middleware: use after protect() to allow only certain roles.
// Example: router.get('/stats', protect, authorize('admin'), getStats)
export function authorize(...allowedRoles) {
  return function checkRole(req, res, next) {
    if (!req.user) {
      return next(new ApiError(401, 'Not authorized. Please log in.', undefined, 'UNAUTHORIZED'))
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, 'You do not have permission to access this resource.', undefined, 'FORBIDDEN'),
      )
    }

    return next()
  }
}

export default authorize
