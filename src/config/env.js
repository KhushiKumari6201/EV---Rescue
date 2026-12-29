// Loads server/.env once and exposes the values the app needs.
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

// Resolve server/.env from this file's location so the server works from any folder.
const currentDir = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(currentDir, '../../.env'), quiet: true })

const JWT_SECRET_PLACEHOLDER = 'replace_with_a_long_random_string'

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT) || 5000,
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  MONGO_URI: process.env.MONGO_URI || '',
  JWT_SECRET: process.env.JWT_SECRET || '',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID || '',
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET || '',
  // Admin seed script only (npm run seed:admin). Never used by the public API.
  ADMIN_NAME: process.env.ADMIN_NAME || 'EV Rescue Admin',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || '',
  ADMIN_PHONE: process.env.ADMIN_PHONE || '',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '',
}

// The auth code refuses to sign or verify tokens while the placeholder is still there.
export function isJwtConfigured() {
  return Boolean(env.JWT_SECRET) && env.JWT_SECRET !== JWT_SECRET_PLACEHOLDER
}

// Friendly startup hints. Only names of missing variables are printed - never values.
export function warnMissingEnv() {
  const missing = []

  if (!env.MONGO_URI) missing.push('MONGO_URI')
  if (!isJwtConfigured()) missing.push('JWT_SECRET')
  if (!env.RAZORPAY_KEY_ID) missing.push('RAZORPAY_KEY_ID')
  if (!env.RAZORPAY_KEY_SECRET) missing.push('RAZORPAY_KEY_SECRET')

  if (missing.length > 0) {
    console.warn(`[env] Missing in server/.env: ${missing.join(', ')}`)
    console.warn('[env] Copy server/.env.example to server/.env and fill in the values.')
  }
}
