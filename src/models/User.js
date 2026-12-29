import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import { ROLES, USER_ROLES } from '../utils/constants.js'
import { PHONE_PATTERN, normalizePhone } from '../utils/phone.js'

const BCRYPT_ROUNDS = 12
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters.'],
      maxlength: [60, 'Name must be 60 characters or fewer.'],
    },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_PATTERN, 'Enter a valid email address.'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required.'],
      unique: true,
      trim: true,
      set: normalizePhone, // store numbers in one format, e.g. +919876543210
      validate: {
        validator: (value) => PHONE_PATTERN.test(value),
        message: 'Enter a valid phone number (10-15 digits, optional country code).',
      },
    },
    // We store only the bcrypt hash, never the plain password.
    // "select: false" means normal queries do not even fetch it.
    passwordHash: {
      type: String,
      required: [true, 'Password is required.'],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: [...USER_ROLES],
        message: 'Role must be customer, driver or admin.',
      },
      default: ROLES.CUSTOMER,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
    toJSON: {
      // Extra safety net: never include the password hash in JSON output.
      transform(_doc, returned) {
        delete returned.passwordHash
        delete returned.__v
        return returned
      },
    },
  },
)

// Hash the password right before saving, but only when it has changed.
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('passwordHash')) return
  this.passwordHash = await bcrypt.hash(this.passwordHash, BCRYPT_ROUNDS)
})

// Compare a plain password from the login form with the stored bcrypt hash.
userSchema.methods.comparePassword = function comparePassword(plainPassword) {
  if (!this.passwordHash) return Promise.resolve(false)
  return bcrypt.compare(plainPassword, this.passwordHash)
}

export default mongoose.model('User', userSchema)
