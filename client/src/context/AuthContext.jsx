import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  fetchMe,
  loginRequest,
  registerRequest,
} from '../services/auth.service.js'
import {
  UNAUTHORIZED_EVENT,
  clearSession,
  getStoredToken,
  getStoredUser,
  storeSession,
} from '../utils/authStorage.js'
import { AuthContext } from './authContext.js'

// AuthProvider shares the logged-in user with the whole app via AuthContext.
export default function AuthProvider({ children }) {
  // Start from the saved user so the navbar does not flicker on refresh.
  const [user, setUser] = useState(() => (getStoredToken() ? getStoredUser() : null))
  // "loading" is true only while a saved token is being checked with GET /auth/me.
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()))

  // On first load: verify the saved token with the server. This also refreshes
  // the user's role / isActive status if an admin changed the account.
  useEffect(() => {
    if (!getStoredToken()) return undefined
    let cancelled = false

    fetchMe()
      .then((freshUser) => {
        if (cancelled) return
        const token = getStoredToken()
        if (!token) return // logged out while this request was in flight
        storeSession({ token, user: freshUser })
        setUser(freshUser)
      })
      .catch(() => {
        if (cancelled) return
        // Token expired, invalid, or the account was deactivated.
        clearSession()
        setUser(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  // Any Axios 401 clears the saved session and fires this event.
  useEffect(() => {
    function handleUnauthorized() {
      setUser(null)
      setLoading(false)
    }

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
  }, [])

  // Log in with email + password, save the JWT and user, and return the user.
  const login = useCallback(async (credentials) => {
    const session = await loginRequest(credentials)
    storeSession(session)
    setUser(session.user)
    return session.user
  }, [])

  // Register a customer account, save the JWT and user, and return the user.
  const register = useCallback(async (payload) => {
    const session = await registerRequest(payload)
    storeSession(session)
    setUser(session.user)
    return session.user
  }, [])

  // Replace the cached user after a profile update so the navbar, topbar and
  // saved session all show the new details without logging in again.
  const updateUser = useCallback((nextUser) => {
    const token = getStoredToken()
    if (!token || !nextUser) return
    storeSession({ token, user: nextUser })
    setUser(nextUser)
  }, [])

  // Forget the token + user in this browser.
  const logout = useCallback(() => {
    clearSession()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, logout, register, updateUser }),
    [user, loading, login, logout, register, updateUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
