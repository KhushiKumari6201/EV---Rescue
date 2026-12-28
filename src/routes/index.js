import { Router } from 'express'
import { getDbStatus } from '../config/db.js'
import authRoutes from './auth.routes.js'
import userRoutes from './user.routes.js'
import vehicleRoutes from './vehicle.routes.js'

// Every API route is mounted under /api (see app.js).
// Later phases add routers here: stations, bookings, payments, ...
const router = Router()

// Authentication routes: /api/auth/register, /login, /me
router.use('/auth', authRoutes)

// Own profile routes: /api/users/profile, /change-password
router.use('/users', userRoutes)

// Own vehicles: /api/vehicles (customer only, owner-scoped)
router.use('/vehicles', vehicleRoutes)

// GET /api/health - quick check that the API is alive and if MongoDB is connected.
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'ok',
      service: 'ev-rescue-api',
      db: getDbStatus(),
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  })
})

export default router
