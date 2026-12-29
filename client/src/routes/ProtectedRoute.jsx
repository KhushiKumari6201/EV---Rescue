import { Navigate, Outlet, useLocation } from 'react-router-dom'
import PageLoader from '../components/PageLoader.jsx'
import useAuth from '../hooks/useAuth.js'
import { roleHome } from '../utils/roles.js'

// Route guard for logged-in pages.
// - While the saved session is being checked: show a loader.
// - Not logged in: send to /login and remember where they wanted to go.
// - Logged in with the wrong role: send to their own dashboard.
// Usage: <Route element={<ProtectedRoute allowedRoles={['admin']} />}>...</Route>
export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <PageLoader label="Checking your session…" />
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={roleHome(user.role)} replace />
  }

  return <Outlet />
}
