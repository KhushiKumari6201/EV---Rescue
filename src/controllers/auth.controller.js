import User from '../models/User.js'
import ApiError from '../utils/ApiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { ROLES } from '../utils/constants.js'
import generateToken from '../utils/generateToken.js'
import toPublicUser from '../utils/publicUser.js'

// POST /api/auth/register - public sign-up. Always creates a CUSTOMER account.
export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body

  // Friendly duplicate check before saving (the unique indexes still protect races).
  const [emailTaken, phoneTaken] = await Promise.all([
    User.exists({ email }),
    User.exists({ phone }),
  ])

  if (emailTaken || phoneTaken) {
    const errors = []
    if (emailTaken) {
      errors.push({ field: 'email', message: 'An account with this email already exists.' })
    }
    if (phoneTaken) {
      errors.push({ field: 'phone', message: 'An account with this phone number already exists.' })
    }
    throw new ApiError(409, errors[0].message, errors, 'ACCOUNT_EXISTS')
  }

  // Never trust a role sent by the browser: public sign-up is customer-only.
  const user = await User.create({
    name,
    email,
    phone,
    passwordHash: password, // hashed by the User model's pre-save hook
    role: ROLES.CUSTOMER,
  })

  const token = generateToken(user)

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: { token, user: toPublicUser(user) },
  })
})

// POST /api/auth/login - email + password for every role.
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  // Include passwordHash only for this one comparison.
  const user = await User.findOne({ email }).select('+passwordHash')
  const passwordMatches = user ? await user.comparePassword(password) : false

  // Same answer for "no such email" and "wrong password" so we do not reveal
  // which emails have accounts.
  if (!user || !passwordMatches) {
    throw new ApiError(401, 'Invalid email or password.', undefined, 'INVALID_CREDENTIALS')
  }

  if (!user.isActive) {
    throw new ApiError(
      403,
      'Your account has been deactivated. Please contact support.',
      undefined,
      'ACCOUNT_INACTIVE',
    )
  }

  user.lastLoginAt = new Date()
  await user.save() // passwordHash is unchanged, so it is NOT re-hashed

  const token = generateToken(user)

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    data: { token, user: toPublicUser(user) },
  })
})

// GET /api/auth/me - returns the logged-in user (protect middleware did the check).
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: toPublicUser(req.user) },
  })
})
