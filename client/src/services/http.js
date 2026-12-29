import axios from 'axios'
import {
  UNAUTHORIZED_EVENT,
  clearSession,
  getStoredToken,
} from '../utils/authStorage.js'

// Shared Axios instance used by every API call in the app.
// The base URL comes from client/.env (VITE_API_URL). The fallback keeps local
// development working even before the .env file is created.
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const http = axios.create({
  baseURL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor: attach the saved JWT to every request.
http.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor: if a request that carried a token gets a 401, the
// session is no longer valid. Clear it and tell AuthContext to log out.
http.interceptors.response.use(
  (response) => response,
  (error) => {
    const sentToken = Boolean(error.config?.headers?.Authorization)
    if (error.response?.status === 401 && sentToken) {
      clearSession()
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
    }
    return Promise.reject(error)
  },
)

export default http
