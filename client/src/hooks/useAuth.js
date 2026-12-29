import { useContext } from 'react'
import { AuthContext } from '../context/authContext.js'

// Read the logged-in user and auth actions from AuthContext.
// Usage: const { user, loading, login, logout } = useAuth()
export default function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>.')
  }
  return context
}
