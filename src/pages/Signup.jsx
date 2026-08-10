import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus, AlertCircle } from 'lucide-react'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../context/AuthContext'

function emptyForm() {
  return {
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    qualification: '',
    councilRegistration: '',
    clinicName: '',
  }
}

export default function Signup() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(emptyForm())
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      const { confirmPassword, ...payload } = form
      await register(payload)
      navigate('/pending-approval', { state: { email: form.email, justRegistered: true } })
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Create your account"
      title="Set up your doctor profile"
      subtitle="An admin reviews every new account before it can sign in."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Full name</label>
          <input required className="input" placeholder="Dr. Ananya Krishnan" value={form.fullName} onChange={set('fullName')} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Email</label>
            <input
              required
              type="email"
              className="input"
              placeholder="you@clinic.in"
              value={form.email}
              onChange={set('email')}
              autoComplete="email"
            />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" placeholder="+91 98450 11221" value={form.phone} onChange={set('phone')} />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Password</label>
            <input
              required
              type="password"
              className="input"
              placeholder="At least 6 characters"
              value={form.password}
              onChange={set('password')}
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className="label">Confirm password</label>
            <input
              required
              type="password"
              className="input"
              placeholder="Re-enter password"
              value={form.confirmPassword}
              onChange={set('confirmPassword')}
              autoComplete="new-password"
            />
          </div>
        </div>
        <div>
          <label className="label">Qualification</label>
          <input
            className="input"
            placeholder="BVSc & AH, MVSc (Small Animal Surgery)"
            value={form.qualification}
            onChange={set('qualification')}
          />
        </div>
        <div>
          <label className="label">Council registration</label>
          <input
            className="input"
            placeholder="KVC/2018/4421 – Karnataka Veterinary Council"
            value={form.councilRegistration}
            onChange={set('councilRegistration')}
          />
        </div>
        <div>
          <label className="label">Clinic / hospital</label>
          <input className="input" placeholder="Care Vet Hospital, Bengaluru" value={form.clinicName} onChange={set('clinicName')} />
        </div>

        {error && (
          <div className="flex items-start gap-2.5 rounded-lg bg-danger-light px-4 py-3 text-sm text-danger">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        <button type="submit" disabled={submitting} className="btn-primary w-full justify-center">
          <UserPlus className="h-4 w-4" /> {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="text-sm text-ink-faint mt-6 text-center">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
