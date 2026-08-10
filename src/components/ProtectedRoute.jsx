import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Stethoscope } from 'lucide-react'

export default function ProtectedRoute({ children }) {
  const { doctor, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-brand-dark text-[#04231C] shadow-glowBrand animate-glow-pulse">
            <Stethoscope className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <p className="text-sm text-ink-faint">Loading Zenve Doctors…</p>
        </div>
      </div>
    )
  }

  if (!doctor) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}
