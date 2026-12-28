import { Server } from 'socket.io'
import { env } from '../config/env.js'

// Creates the Socket.IO server on top of the shared HTTP server.
// Phase 2 only sets up CORS and connection logs.
// Authentication phase: verify the JWT from socket.handshake.auth.token and
// join each socket to its private user room before handling any events.
export function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: env.CLIENT_URL,
      methods: ['GET', 'POST'],
    },
  })

  io.on('connection', (socket) => {
    console.log(`[socket] client connected: ${socket.id}`)

    socket.on('disconnect', (reason) => {
      console.log(`[socket] client disconnected: ${socket.id} (${reason})`)
    })
  })

  return io
}
