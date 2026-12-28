import mongoose from 'mongoose'
import { env } from './env.js'

// Simple label used in logs and by GET /api/health.
export function getDbStatus() {
  return mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
}

// Connects to MongoDB Atlas using MONGO_URI from server/.env.
// Returns true when connected, false when skipped or failed. The server keeps
// running either way so /api/health can show what is wrong during development.
export async function connectDB() {
  if (!env.MONGO_URI) {
    console.warn('[db] MONGO_URI is not set - skipping database connection.')
    return false
  }

  try {
    await mongoose.connect(env.MONGO_URI, { serverSelectionTimeoutMS: 10000 })
    console.log(`[db] MongoDB connected: ${mongoose.connection.host}`)
    return true
  } catch (error) {
    console.error(`[db] MongoDB connection failed: ${error.message}`)
    console.error(
      '[db] Check MONGO_URI and make sure your current IP address is allowed in MongoDB Atlas -> Network Access.',
    )
    return false
  }
}
