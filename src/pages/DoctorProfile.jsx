import { useState, useEffect, useCallback } from 'react'
import { BadgeCheck, ShieldCheck, Save, CircleCheck, CircleDashed, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api'

function Field({ label, value, onChange, type = 'text', prefix }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-faint">{prefix}</span>
        )}
        <input
          type={type}
          className={`input ${prefix ? 'pl-7' : ''}`}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  )
}

function StatusRow({ label, active, activeLabel, inactiveLabel }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-line px-4 py-3">
      <span className="text-sm text-ink">{label}</span>
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
          active ? 'bg-brand-light text-brand' : 'bg-amber-light text-amber'
        }`}
      >
        {active ? <CircleCheck className="h-3.5 w-3.5" /> : <CircleDashed className="h-3.5 w-3.5" />}
        {active ? activeLabel : inactiveLabel}
      </span>
    </div>
  )
}

export default function DoctorProfile() {
  const { token, doctor: authDoctor } = useAuth()
  const [doctor, setDoctor] = useState(null)
  const [form, setForm] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await api.getDoctorProfile(token)
      setDoctor(data)
      setForm({
        fullName: data.fullName || '',
        email: data.email || '',
        phone: data.phone || '',
        qualification: data.qualification || '',
        councilRegistration: data.councilRegistration || '',
        clinicName: data.clinicName || '',
        signatureName: data.signatureName || data.fullName || '',
        consultationFee: data.consultationFee || '',
        followUpFee: data.followUpFee || '',
        slotLength: data.slotLength || '',
      })
    } catch (err) {
      setError(err.message || 'Could not load your profile from the database.')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  const set = (field) => (value) => {
    setForm((f) => ({ ...f, [field]: value }))
    setSaved(false)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const updated = await api.updateDoctorProfile(token, form)
      setDoctor(updated)
      setSaved(true)
    } catch (err) {
      setError(err.message || 'Could not save your profile to the database.')
    } finally {
      setSaving(false)
    }
  }

  if (loading || !form) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-sm text-ink-faint">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading profile from the database…
      </div>
    )
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {error && (
        <div className="rounded-lg bg-danger-light border border-danger/20 px-4 py-3 text-sm text-danger">{error}</div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <div className="xl:col-span-2 space-y-6">
          <div className="card p-6">
            <div className="flex items-center gap-2.5 mb-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-light text-brand">
                <BadgeCheck className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <h2 className="font-display text-lg font-medium text-ink">Professional details</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
              <Field label="Full name" value={form.fullName} onChange={set('fullName')} />
              <Field label="Qualification" value={form.qualification} onChange={set('qualification')} />
              <Field label="Council registration" value={form.councilRegistration} onChange={set('councilRegistration')} />
              <Field label="Clinic / hospital" value={form.clinicName} onChange={set('clinicName')} />
              <Field label="Phone" value={form.phone} onChange={set('phone')} type="tel" />
              <Field label="Email" value={form.email} onChange={() => {}} type="email" />
              <div className="sm:col-span-2 sm:max-w-[calc(50%-0.625rem)]">
                <Field label="Digital signature name" value={form.signatureName} onChange={set('signatureName')} />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center gap-2.5 mb-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-light text-brand">
                <Save className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <h2 className="font-display text-lg font-medium text-ink">Fees &amp; scheduling</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <Field label="Consultation fee (₹)" value={form.consultationFee} onChange={set('consultationFee')} prefix="₹" />
              <Field label="Follow-up fee (₹)" value={form.followUpFee} onChange={set('followUpFee')} prefix="₹" />
              <Field label="Slot length (min)" value={form.slotLength} onChange={set('slotLength')} />
            </div>

            <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-line">
              {saved && <span className="text-sm font-medium text-brand">Profile saved.</span>}
              <button type="submit" className="btn-primary" disabled={saving}>
                <Save className="h-4 w-4" /> {saving ? 'Saving…' : 'Save profile'}
              </button>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2.5 mb-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-light text-brand">
              <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <h2 className="font-display text-lg font-medium text-ink">Verification</h2>
          </div>
          <p className="text-sm text-ink-faint mb-5">
            Account approval status for prescriptions issued from this account.
          </p>
          <div className="space-y-2.5">
            <StatusRow
              label="Account status"
              active={(doctor?.status || authDoctor?.status) === 'APPROVED'}
              activeLabel="Approved"
              inactiveLabel={doctor?.status || authDoctor?.status || 'Pending'}
            />
            {doctor?.rejectionReason && (
              <p className="text-xs text-danger px-1">{doctor.rejectionReason}</p>
            )}
          </div>
        </div>
      </div>
    </form>
  )
}
