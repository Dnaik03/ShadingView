
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

function ProtectedRoute() {
  const { user, role, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading your workspace...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (!role) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Unable to load your account role. Please try again.</p>
      </div>
    )
  }
  
  const isAdminRoute = location.pathname.startsWith('/admin')
  const isProfileRoute = location.pathname === '/profile'
  const isAdmin = role === 'admin'

  if (isAdminRoute && !isAdmin) {
    return <Navigate to="/dashboard" replace />
  }
  if (!isAdminRoute && !isProfileRoute && isAdmin) {
    return <Navigate to="/admin-dashboard" replace />
  }
  return <Outlet />
}
export default ProtectedRoute