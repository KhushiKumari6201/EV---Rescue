import { Router } from 'express'
import { body } from 'express-validator'
import { getMe, login, register } from '../controllers/auth.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { loginLimiter, registerLimiter } from '../middleware/rateLimit.middleware.js'
import { validate } from '../middleware/validate.middleware.js'
import { ROLES } from '../utils/constants.js'
import { PHONE_PATTERN, normalizePhone } from '../utils/phone.js'

const router = Router()

// Rules for POST /api/auth/register (customer-only public sign-up).
const registerValidation = [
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
  body('email')
    .exists({ values: 'falsy' })
    .withMessage('Email is required.')
    .bail()
    .isString()
    .withMessage('Email must be text.')
    .bail()
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage('Enter a valid email address.')
    .bail()
    .isLength({ max: 254 })
    .withMessage('Email is too long.'),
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
  body('password')
    .exists({ values: 'falsy' })
    .withMessage('Password is required.')
    .bail()
    .isString()
    .withMessage('Password must be text.')
    .bail()
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be 8 to 72 characters long.'),
  // If a role is sent at all, it must be "customer". Admin and driver are rejected.
  body('role')
    .optional()
    .custom((value) => value === ROLES.CUSTOMER)
    .withMessage('Public sign-up is for customer accounts only.'),
]

// Rules for POST /api/auth/login.
const loginValidation = [
  body('email')
    .exists({ values: 'falsy' })
    .withMessage('Email is required.')
    .bail()
    .isString()
    .withMessage('Email must be text.')
    .bail()
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage('Enter a valid email address.'),
  body('password')
    .exists({ values: 'falsy' })
    .withMessage('Password is required.')
    .bail()
    .isString()
    .withMessage('Password must be text.')
    .bail()
    .isLength({ max: 200 })
    .withMessage('Password is too long.'),
]

// Public routes (rate limited to slow down abuse).
router.post('/register', registerLimiter, registerValidation, validate, register)
router.post('/login', loginLimiter, loginValidation, validate, login)

// Protected route: needs a valid "Authorization: Bearer <token>" header.
router.get('/me', protect, getMe)

export default router
