import { useState, useEffect, useCallback } from 'react'
import { Search, Plus, Video, Home, Building2, Loader2 } from 'lucide-react'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'
import { SpeciesDot } from '../components/SpeciesTag'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api'

const TYPE_META = {
  'In Clinic': { icon: Building2, tone: 'text-brand' },
  Video: { icon: Video, tone: 'text-species-rabbit' },
  'Home Visit': { icon: Home, tone: 'text-species-cattle' },
  Emergency: { icon: Building2, tone: 'text-danger' },
}

function emptyForm(patients) {
  const first = patients[0]
  return {
    date: new Date().toISOString().slice(0, 10),
    time: '',
    patientId: first ? String(first.id) : '',
    visitType: 'In Clinic',
    reason: '',
  }
}

function formatTime(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function Appointments() {
  const { token } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm([]))

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [appts, pts] = await Promise.all([api.listAppointments(token), api.listPatients(token)])
      setAppointments(appts || [])
      setPatients(pts || [])
    } catch (err) {
      setError(err.message || 'Could not load appointments from the database.')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    if (patients.length && !form.patientId) {
      setForm((f) => ({ ...f, patientId: String(patients[0].id) }))
    }
  }, [patients]) // eslint-disable-line react-hooks/exhaustive-deps

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const patientById = (id) => patients.find((p) => String(p.id) === String(id))

  const filtered = appointments.filter((a) => {
    const q = query.toLowerCase()
    return (a.petName || '').toLowerCase().includes(q) || (a.detail || '').toLowerCase().includes(q)
  })

  const handleClose = () => {
    setOpen(false)
    setForm(emptyForm(patients))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.time || !form.patientId) return
    const patient = patientById(form.patientId)
    if (!patient) return

    setSaving(true)
    setError('')
    try {
      const appointmentTime = `${form.date}T${form.time}:00`
      const detail = form.visitType === 'Emergency'
        ? `Emergency · ${form.reason || 'Emergency visit'}`
        : `${form.visitType} · ${form.reason || 'Consultation'}`

      const created = await api.createAppointment(token, {
        patientId: patient.id,
        petName: patient.name,
        appointmentTime,
        mode: form.visitType,
        detail,
        status: 'CONFIRMED',
      })
      setAppointments((prev) => [...prev, created].sort((a, b) => new Date(a.appointmentTime) - new Date(b.appointmentTime)))
      handleClose()
    } catch (err) {
      setError(err.message || 'Could not save this appointment to the database.')
    } finally {
      setSaving(false)
    }
  }

  const typeOf = (detail = '') => {
    if (detail.startsWith('Emergency')) return 'Emergency'
    if (detail.startsWith('Video')) return 'Video'
    if (detail.startsWith('Home Visit')) return 'Home Visit'
    return 'In Clinic'
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-faint" />
          <input
            className="input pl-9"
            placeholder="Search patient or reason"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button onClick={() => setOpen(true)} className="btn-primary shrink-0" disabled={patients.length === 0}>
          <Plus className="h-4 w-4" /> New appointment
        </button>
      </div>

      {patients.length === 0 && !loading && (
        <div className="rounded-lg bg-amber-light border border-amber/30 px-4 py-3 text-sm text-amber">
          Add a patient first (Patients page) before booking an appointment.
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-danger-light border border-danger/20 px-4 py-3 text-sm text-danger">{error}</div>
      )}

      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-line">
          <h2 className="font-display text-lg font-medium text-ink">Appointments</h2>
          <p className="text-xs text-ink-faint">{filtered.length} of {appointments.length} consultations</p>
        </div>
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-ink-faint">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading appointments from the database…
          </div>
        ) : (
          <div className="divide-y divide-line">
            {filtered.map((a) => {
              const pet = patientById(a.patientId)
              const type = typeOf(a.detail)
              const TypeIcon = TYPE_META[type].icon
              const reason = (a.detail || '').split('·').slice(1).join('·').trim()
              return (
                <div key={a.id} className="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4 hover:bg-white/5">
                  <div className="flex items-center gap-3 sm:w-40 shrink-0">
                    <span className="font-mono text-sm font-semibold text-ink">{formatTime(a.appointmentTime)}</span>
                  </div>
                  <div className="flex items-center gap-2 sm:w-56 shrink-0">
                    <SpeciesDot species={pet?.species} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">{a.petName}</p>
                      <p className="text-xs text-ink-faint truncate">{pet?.breed} · {pet?.owner}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <TypeIcon className={`h-4 w-4 shrink-0 ${TYPE_META[type].tone}`} strokeWidth={1.75} />
                    <div className="min-w-0">
                      <p className="text-sm text-ink-soft truncate">{type}</p>
                      <p className="text-xs text-ink-faint truncate">{reason}</p>
                    </div>
                  </div>
                  <div className="sm:w-40 shrink-0 sm:text-right">
                    <StatusBadge status={a.status} />
                  </div>
                </div>
              )
            })}
            {filtered.length === 0 && (
              <div className="px-5 py-10 text-center text-sm text-ink-faint">
                {appointments.length === 0 ? 'No appointments in the database yet.' : `No appointments match "${query}".`}
              </div>
            )}
          </div>
        )}
      </div>

      <Modal
        open={open}
        onClose={handleClose}
        title="New appointment"
        subtitle="Add a consultation — saved straight to the database"
        footer={
          <>
            <button type="button" onClick={handleClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" form="new-appointment-form" className="btn-primary" disabled={saving}>
              <Plus className="h-4 w-4" /> {saving ? 'Saving…' : 'Add appointment'}
            </button>
          </>
        }
      >
        <form id="new-appointment-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Date</label>
              <input required type="date" className="input" value={form.date} onChange={set('date')} />
            </div>
            <div>
              <label className="label">Time</label>
              <input required type="time" className="input" value={form.time} onChange={set('time')} />
            </div>
          </div>
          <div>
            <label className="label">Visit type</label>
            <select className="input" value={form.visitType} onChange={set('visitType')}>
              <option>In Clinic</option>
              <option>Video</option>
              <option>Home Visit</option>
              <option>Emergency</option>
            </select>
          </div>
          <div>
            <label className="label">Patient</label>
            <select className="input" value={form.patientId} onChange={set('patientId')}>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} · {p.breed} · {p.owner}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Reason for visit</label>
            <input className="input" placeholder="e.g. Annual wellness check" value={form.reason} onChange={set('reason')} />
          </div>
        </form>
      </Modal>
    </div>
  )
}
