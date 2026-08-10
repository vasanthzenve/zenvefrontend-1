import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { Clock, CheckCircle2, XCircle, RefreshCcw } from 'lucide-react'
import AuthLayout from '../components/AuthLayout'
import api from '../lib/api'

const POLL_INTERVAL_MS = 6000

export default function PendingApproval() {
  const location = useLocation()
  const navigate = useNavigate()
  const email = location.state?.email || ''
  const justRegistered = Boolean(location.state?.justRegistered)

  const [status, setStatus] = useState('pending')
  const [checking, setChecking] = useState(false)
  const timerRef = useRef(null)

  const checkStatus = async () => {
    if (!email) return
    setChecking(true)
    try {
      const data = await api.status(email)
      setStatus(data.status)
      if (data.status === 'approved') {
        clearInterval(timerRef.current)
      }
    } catch {
      // Network hiccup — keep polling silently
    } finally {
      setChecking(false)
    }
  }

  useEffect(() => {
    if (!email) return
    checkStatus()
    timerRef.current = setInterval(checkStatus, POLL_INTERVAL_MS)
    return () => clearInterval(timerRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email])

  if (status === 'approved') {
    return (
      <AuthLayout eyebrow="You're all set" title="Account approved" subtitle="An admin has approved your account.">
        <div className="rounded-lg border border-line bg-brand-light/50 px-5 py-6 text-center">
          <CheckCircle2 className="h-10 w-10 text-brand mx-auto mb-3" strokeWidth={1.5} />
          <p className="text-sm text-ink mb-5">You can now sign in and open your dashboard.</p>
          <button
            onClick={() => navigate('/login', { state: { email, justApproved: true } })}
            className="btn-primary w-full justify-center"
          >
            Go to sign in
          </button>
        </div>
      </AuthLayout>
    )
  }

  if (status === 'rejected') {
    return (
      <AuthLayout eyebrow="Registration reviewed" title="Account not approved" subtitle="Your registration wasn't approved this time.">
        <div className="rounded-lg border border-line bg-danger-light/50 px-5 py-6 text-center">
          <XCircle className="h-10 w-10 text-danger mx-auto mb-3" strokeWidth={1.5} />
          <p className="text-sm text-ink mb-5">Please contact your clinic administrator for details, or reach out to support.</p>
          <Link to="/login" className="btn-secondary w-full justify-center">
            Back to sign in
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      eyebrow={justRegistered ? 'Registration received' : 'Almost there'}
      title="Awaiting admin approval"
      subtitle={email ? `We'll unlock ${email} as soon as it's reviewed.` : 'Your account is under review.'}
    >
      <div className="rounded-lg border border-line bg-surface px-5 py-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-light mx-auto mb-4">
          <Clock className="h-6 w-6 text-amber" strokeWidth={1.75} />
        </div>
        <p className="text-sm text-ink-soft max-w-xs mx-auto">
          A clinic admin has been notified of your sign-up and will approve your account shortly. This page checks your
          status automatically — no need to keep refreshing.
        </p>
        <button
          onClick={checkStatus}
          disabled={checking || !email}
          className="btn-secondary mt-6 mx-auto"
        >
          <RefreshCcw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} />
          {checking ? 'Checking…' : 'Check status now'}
        </button>
      </div>

      <p className="text-sm text-ink-faint mt-6 text-center">
        Already approved?{' '}
        <Link to="/login" className="font-semibold text-brand hover:underline">
          Try signing in
        </Link>
      </p>
    </AuthLayout>
  )
}
