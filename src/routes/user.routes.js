import { Router } from 'express'
import { body } from 'express-validator'
import { changePassword, updateProfile } from '../controllers/user.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.middleware.js'
import { PHONE_PATTERN, normalizePhone } from '../utils/phone.js'

const router = Router()

// Account fields the profile endpoint must never change. If the browser sends
// any of them we reject the request instead of silently ignoring a role change.
const READ_ONLY_FIELDS = ['email', 'role', 'isActive', 'password', 'passwordHash']

const rejectReadOnlyFields = READ_ONLY_FIELDS.map((field) =>
  body(field).custom((_value, { req }) => {
    if (req.body?.[field] !== undefined) {
      throw new Error('You can only update your name and phone number.')
    }
    return true
  }),
)

// Rules for PUT /api/users/profile.
const profileValidation = [
  ...rejectReadOnlyFields,
  body('name')
    .exists({ values: 'falsy' })
    .withMessage('Name is required.')
    .bail()
    .isString()
    .withMessage('Name must be text.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Name must be 2 to 60 characters long.'),
  body('phone')
    .exists({ values: 'falsy' })
    .withMessage('Phone number is required.')
    .bail()
    .isString()
    .withMessage('Phone number must be text.')
    .bail()
    .customSanitizer(normalizePhone)
    .matches(PHONE_PATTERN)
    .withMessage('Enter a valid phone number (10-15 digits, country code optional).'),
]

// Rules for PUT /api/users/change-password.
const changePasswordValidation = [
  body('currentPassword')
    .exists({ values: 'falsy' })
    .withMessage('Current password is required.')
    .bail()
    .isString()
    .withMessage('Current password must be text.')
    .bail()
    .isLength({ max: 200 })
    .withMessage('Current password is too long.'),
  body('newPassword')
    .exists({ values: 'falsy' })
    .withMessage('New password is required.')
    .bail()
    .isString()
    .withMessage('New password must be text.')
    .bail()
    .isLength({ min: 8, max: 72 })
    .withMessage('New password must be 8 to 72 characters long.')
    .bail()
    .custom((value, { req }) => value !== req.body?.currentPassword)
    .withMessage('New password must be different from your current password.'),
]

// Both routes need a valid "Authorization: Bearer <token>" header. The
// controllers only ever edit req.user, so nobody can change another account.
router.put('/profile', protect, profileValidation, validate, updateProfile)
router.put('/change-password', protect, changePasswordValidation, validate, changePassword)

export default router
