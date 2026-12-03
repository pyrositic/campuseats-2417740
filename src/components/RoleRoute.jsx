import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import Loading from './Loading.jsx'

// UI only: the real protection is firestore.rules.
function RoleRoute({ roles }) {
  const { user, role, loading } = useAuth()

  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace />

  // TODO 1: wrong role -> show a message instead of the page
  if (!roles.includes(role)) {
    return (
      <div className="card">
        <p>This page is for {roles.join(' or ')} accounts.</p>
      </div>
    )
  }

  return <Outlet />
}

export default RoleRoute