import User from '../models/User.js'
import ApiError from '../utils/ApiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import toPublicUser from '../utils/publicUser.js'

const PHONE_TAKEN_MESSAGE = 'An account with this phone number already exists.'

// PUT /api/users/profile - update the logged-in user's own name and phone.
// Only these two fields are read from the body; email, role, isActive and the
// password are never changed here (the route validators also reject them).
export const updateProfile = asyncHandler(async (req, res) => {
  const user = req.user // fresh, active user loaded by the protect middleware
  const { name, phone } = req.body

  // Phone numbers are unique across accounts. Check first for a friendly
  // message; the unique index in MongoDB still protects against races.
  if (phone !== user.phone) {
    const phoneTaken = await User.exists({ phone, _id: { $ne: user._id } })
    if (phoneTaken) {
      throw new ApiError(
        409,
        PHONE_TAKEN_MESSAGE,
        [{ field: 'phone', message: PHONE_TAKEN_MESSAGE }],
        'DUPLICATE_VALUE',
      )
    }
  }

  user.name = name
  user.phone = phone // the User model normalizes the number again on save
  await user.save()

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user: toPublicUser(user) },
  })
})

// PUT /api/users/change-password - verify the current password, then save a new hash.
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body

  // "protect" skips passwordHash (select: false), so ask for it explicitly.
  const user = await User.findById(req.user._id).select('+passwordHash')
  if (!user) {
    // The account disappeared between protect and this query.
    throw new ApiError(
      401,
      'The account for this session no longer exists. Please log in again.',
      undefined,
      'INVALID_TOKEN',
    )
  }

  const passwordMatches = await user.comparePassword(currentPassword)
  if (!passwordMatches) {
    // 400 (not 401) so the browser keeps the current session instead of logging out.
    throw new ApiError(
      400,
      'Your current password is incorrect.',
      [{ field: 'currentPassword', message: 'Your current password is incorrect.' }],
      'CURRENT_PASSWORD_INCORRECT',
    )
  }

  // The route validator already checks this; kept here as a safety net.
  if (currentPassword === newPassword) {
    throw new ApiError(
      422,
      'Please check the highlighted fields and try again.',
      [{ field: 'newPassword', message: 'New password must be different from your current password.' }],
      'VALIDATION_ERROR',
    )
  }

  // Assigning the plain password marks the field as modified; the User model's
  // pre-save hook hashes it with bcrypt (12 rounds) before saving.
  user.passwordHash = newPassword
  await user.save()

  res.status(200).json({
    success: true,
    message: 'Password updated successfully. Use your new password next time you log in.',
  })
})
