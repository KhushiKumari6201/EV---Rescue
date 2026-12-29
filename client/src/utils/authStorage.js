// Small helpers around localStorage. Keeping the keys in one place avoids typos.
const TOKEN_KEY = 'ev_rescue_token'
const USER_KEY = 'ev_rescue_user'

// AuthContext listens for this window event to clear the in-memory user
// when an API call returns 401 (expired or invalid token).
export const UNAUTHORIZED_EVENT = 'ev-rescue:unauthorized'

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

// Save the JWT + user returned by register / login.
export function storeSession({ token, user }) {
  try {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  } catch {
    // Storage can be blocked in strict browser modes; ignore and carry on.
  }
}

// Remove both values (logout, or an invalid / expired session).
export function clearSession() {
  try {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  } catch {
    // Nothing else to clean up.
  }
}
