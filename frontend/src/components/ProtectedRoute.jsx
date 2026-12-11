import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Spinner from './Spinner.jsx'

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { isSignedIn, isAdmin, booting } = useAuth()
  const location = useLocation()

  if (booting) {
    return (
      <div className="grid min-h-[50vh] place-items-center">
        <Spinner label="Checking your session" />
      </div>
    )
  }

  if (!isSignedIn) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/" replace />
  }

  return children
}
