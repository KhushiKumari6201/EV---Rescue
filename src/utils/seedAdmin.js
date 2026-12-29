// Creates (or updates) the first admin account from server/.env values:
// ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE, ADMIN_PASSWORD.
// Run with: npm run seed:admin
import mongoose from 'mongoose'
import { env } from '../config/env.js'
import { connectDB } from '../config/db.js'
import User from '../models/User.js'
import { ROLES } from './constants.js'
import { PHONE_PATTERN, normalizePhone } from './phone.js'

const PLACEHOLDER_PASSWORDS = new Set([
  'replace_with_a_strong_password',
  'replace_with_strong_password',
])

// Quick checks before touching the database. We list missing variable NAMES only.
function readAdminDetails() {
  const missing = []
  if (!env.MONGO_URI) missing.push('MONGO_URI')
  if (!env.ADMIN_EMAIL) missing.push('ADMIN_EMAIL')
  if (!env.ADMIN_PHONE) missing.push('ADMIN_PHONE')
  if (!env.ADMIN_PASSWORD) missing.push('ADMIN_PASSWORD')

  if (missing.length > 0) {
    throw new Error(`Missing in server/.env: ${missing.join(', ')}. See server/.env.example.`)
  }

  const email = env.ADMIN_EMAIL.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('ADMIN_EMAIL must be a valid email address.')
  }

  const phone = normalizePhone(env.ADMIN_PHONE)
  if (!PHONE_PATTERN.test(phone)) {
    throw new Error('ADMIN_PHONE must be 10 to 15 digits (country code optional).')
  }

  if (env.ADMIN_PASSWORD.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters long.')
  }
  if (PLACEHOLDER_PASSWORDS.has(env.ADMIN_PASSWORD)) {
    throw new Error('Replace the placeholder ADMIN_PASSWORD in server/.env with a real strong password.')
  }

  const name = (env.ADMIN_NAME || 'EV Rescue Admin').trim() || 'EV Rescue Admin'
  return { name, email, phone, password: env.ADMIN_PASSWORD }
}

async function seedAdmin() {
  const { name, email, phone, password } = readAdminDetails()

  const connected = await connectDB()
  if (!connected) {
    throw new Error('Could not connect to MongoDB. Check MONGO_URI in server/.env.')
  }

  const existing = await User.findOne({ email })

  // Refuse to silently promote an existing customer or driver to admin.
  if (existing && existing.role !== ROLES.ADMIN) {
    throw new Error(
      `An account with email ${email} already exists with role "${existing.role}". Use a different ADMIN_EMAIL.`,
    )
  }

  if (existing) {
    // Running the seed again refreshes the admin from .env and re-activates it.
    existing.name = name
    existing.phone = phone
    existing.passwordHash = password // hashed by the User model pre-save hook
    existing.isActive = true
    await existing.save()
    console.log(`[seed] Existing admin updated from .env: ${email}`)
    return
  }

  await User.create({
    name,
    email,
    phone,
    passwordHash: password, // hashed by the User model pre-save hook
    role: ROLES.ADMIN,
    isActive: true,
  })
  console.log(`[seed] Admin account created: ${email}`)
  console.log('[seed] The password was hashed with bcrypt and is not printed here.')
}

try {
  await seedAdmin()
} catch (error) {
  const message =
    error?.code === 11000
      ? 'That email or phone number is already used by another account.'
      : error.message
  console.error(`[seed] ${message}`)
  process.exitCode = 1
} finally {
  // Always close the database connection so the script exits cleanly.
  await mongoose.disconnect().catch(() => {})
}
