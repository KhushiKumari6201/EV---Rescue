import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { env } from './config/env.js'
import { errorHandler, notFound } from './middleware/error.middleware.js'
import routes from './routes/index.js'

const app = express()

// ---------- Global middleware ----------
app.use(helmet()) // basic security headers
app.use(cors({ origin: env.CLIENT_URL })) // only the React app in CLIENT_URL may call the API
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev')) // request logs
app.use(express.json({ limit: '1mb' })) // parse JSON request bodies
app.use(express.urlencoded({ extended: true }))

// ---------- Routes ----------
app.use('/api', routes)

// ---------- 404 + central error handler ----------
// Keep these last: they catch unknown routes and every error from above.
app.use(notFound)
app.use(errorHandler)

export default app
