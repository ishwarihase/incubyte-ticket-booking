import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { useAuth } from './context/AuthContext.jsx'
import AdminPage from './pages/AdminPage.jsx'
import AuthPage from './pages/AuthPage.jsx'
import EventsPage from './pages/EventsPage.jsx'
import MyBookingsPage from './pages/MyBookingsPage.jsx'

export default function App() {
  const { isSignedIn } = useAuth()

  return (
    <Routes>
      <Route
        path="/login"
        element={isSignedIn ? <Navigate to="/" replace /> : <AuthPage mode="login" />}
      />
      <Route
        path="/register"
        element={isSignedIn ? <Navigate to="/" replace /> : <AuthPage mode="register" />}
      />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<EventsPage />} />
        <Route path="bookings" element={<MyBookingsPage />} />
        <Route
          path="admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
