// Entry point: loads env, connects MongoDB, starts HTTP + Socket.IO server.
import http from 'node:http'
import { env, warnMissingEnv } from './src/config/env.js'
import app from './src/app.js'
import { connectDB } from './src/config/db.js'
import { initSocket } from './src/sockets/index.js'

async function start() {
  // Print a friendly hint when required values are still missing in server/.env.
  warnMissingEnv()

  // Try to connect to MongoDB Atlas. During setup the server still starts when the
  // database is not reachable, so /api/health can tell you what is wrong.
  await connectDB()

  // Socket.IO shares the same HTTP server as Express.
  const httpServer = http.createServer(app)
  const io = initSocket(httpServer)
  app.set('io', io) // later phases can reach Socket.IO with req.app.get('io')

  httpServer.listen(env.PORT, () => {
    console.log(`[server] EV Rescue API running at http://localhost:${env.PORT}`)
    console.log(`[server] Health check: http://localhost:${env.PORT}/api/health`)
    console.log(`[server] Allowed client origin: ${env.CLIENT_URL}`)
  })
}

start().catch((error) => {
  console.error('[server] Failed to start:', error)
  process.exit(1)
})
