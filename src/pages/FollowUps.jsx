import { useState, useEffect, useCallback } from 'react'
import { MessageCircle, Phone, Mail, CheckCircle2, Info, Loader2 } from 'lucide-react'
import { SpeciesDot } from '../components/SpeciesTag'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api'

function digitsOnly(phone) {
  return (phone || '').replace(/[^\d]/g, '')
}

function startOfDay(d) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

function bucketFor(dueDate) {
  if (!dueDate) return 'later'
  const today = startOfDay(new Date())
  const due = startOfDay(new Date(dueDate))
  const diffDays = Math.round((due - today) / 86400000)
  if (diffDays <= 0) return 'due'
  if (diffDays <= 7) return 'week'
  return 'later'
}

const TABS = [
  { key: 'due', label: 'Due now' },
  { key: 'week', label: 'This week' },
  { key: 'all', label: 'All' },
]

export default function FollowUps() {
  const { token } = useAuth()
  const [tab, setTab] = useState('due')
  const [followUps, setFollowUps] = useState([])
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sentCount, setSentCount] = useState(0)
  const [updatingId, setUpdatingId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [fu, pts] = await Promise.all([api.listFollowUps(token), api.listPatients(token)])
      setFollowUps(fu || [])
      setPatients(pts || [])
    } catch (err) {
      setError(err.message || 'Could not load follow-ups from the database.')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  const patientFor = (f) => {
    if (f.patientId) {
      const byId = patients.find((p) => String(p.id) === String(f.patientId))
      if (byId) return byId
    }
    return patients.find((p) => p.name === f.petName)
  }

  const withBucket = followUps.map((f) => ({ ...f, bucket: bucketFor(f.dueDate), overdue: bucketFor(f.dueDate) === 'due' }))
  const dueNow = withBucket.filter((f) => f.bucket === 'due').length
  const thisWeek = withBucket.filter((f) => f.bucket === 'week').length
  const completed = withBucket.filter((f) => f.status === 'Completed').length

  const list = withBucket.filter((f) => (tab === 'all' ? true : f.bucket === tab))

  const sendWhatsApp = (f, pet) => {
    const phone = digitsOnly(pet?.phone)
    const text = `Hi ${f.owner}, this is a reminder for ${f.petName}'s follow-up (${f.reason}) due on ${f.dueDate}. Please reply to schedule a visit.`
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
    setSentCount((c) => c + 1)
  }

  const callOwner = (pet) => {
    if (!pet?.phone) return
    window.location.href = `tel:${digitsOnly(pet.phone)}`
  }

  const emailOwner = (f, pet) => {
    const subject = `Follow-up reminder for ${f.petName}`
    const body = `Hi ${f.owner},\n\nThis is a reminder that ${f.petName}'s follow-up (${f.reason}) is due on ${f.dueDate}. Please get in touch to schedule a visit.\n\nRegards`
    window.location.href = `mailto:${pet?.ownerEmail || ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setSentCount((c) => c + 1)
  }

  const toggleDone = async (f) => {
    setUpdatingId(f.id)
    setError('')
    const nextStatus = f.status === 'Completed' ? 'Scheduled' : 'Completed'
    try {
      const updated = await api.updateFollowUp(token, f.id, {
        patientId: f.patientId,
        petName: f.petName,
        owner: f.owner,
        reason: f.reason,
        rxCode: f.rxCode,
        dueDate: f.dueDate,
        status: nextStatus,
      })
      setFollowUps((prev) => prev.map((row) => (row.id === f.id ? updated : row)))
    } catch (err) {
      setError(err.message || 'Could not update this follow-up in the database.')
    } finally {
      setUpdatingId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-sm text-ink-faint">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading follow-ups from the database…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-lg bg-danger-light border border-danger/20 px-4 py-3 text-sm text-danger">{error}</div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Due today/overdue</p>
          <p className="font-display text-3xl font-medium text-danger mt-2">{dueNow}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">This week</p>
          <p className="font-display text-3xl font-medium text-ink mt-2">{thisWeek}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Reminders sent</p>
          <p className="font-display text-3xl font-medium text-ink mt-2">{sentCount}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Completed</p>
          <p className="font-display text-3xl font-medium text-brand mt-2">{completed}</p>
        </div>
      </div>

      <div className="flex gap-2">
        {TABS.map((t) => {
          const count = t.key === 'all' ? withBucket.length : withBucket.filter((f) => f.bucket === t.key).length
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium border transition-colors ${
                tab === t.key ? 'bg-brand text-white border-brand' : 'bg-surface text-ink-soft border-line hover:bg-white/5'
              }`}
            >
              {t.label} ({count})
            </button>
          )
        })}
      </div>

      <div className="card divide-y divide-line overflow-hidden">
        {list.map((f) => {
          const pet = patientFor(f)
          const isDone = f.status === 'Completed'
          return (
            <div key={f.id} className="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4">
              <div className="flex items-center gap-2 sm:w-48 shrink-0">
                <SpeciesDot species={pet?.species} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{f.petName}</p>
                  <p className="text-xs text-ink-faint truncate">{f.owner}</p>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-ink-soft truncate">{f.reason}</p>
                <p className="text-xs text-ink-faint font-mono">{f.rxCode}</p>
              </div>
              <div className="sm:w-36 shrink-0">
                <p className={`text-sm font-medium ${f.overdue && !isDone ? 'text-danger' : 'text-ink'}`}>
                  {f.dueDate}
                  {f.overdue && !isDone && ' · Overdue'}
                </p>
                <p className="text-xs text-ink-faint">{isDone ? 'Completed' : f.status}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => sendWhatsApp(f, pet)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-soft hover:bg-white/5 hover:text-brand hover:border-brand/40"
                  aria-label="Send WhatsApp reminder"
                  title="Send WhatsApp reminder"
                >
                  <MessageCircle className="h-4 w-4" />
                </button>
                <button
                  onClick={() => callOwner(pet)}
                  disabled={!pet?.phone}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-soft hover:bg-white/5 hover:text-brand hover:border-brand/40 disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Call owner"
                  title={pet?.phone ? `Call ${pet.phone}` : 'No phone on file'}
                >
                  <Phone className="h-4 w-4" />
                </button>
                <button
                  onClick={() => emailOwner(f, pet)}
                  disabled={!pet?.ownerEmail}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-soft hover:bg-white/5 hover:text-brand hover:border-brand/40 disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Email owner"
                  title={pet?.ownerEmail || 'No email on file'}
                >
                  <Mail className="h-4 w-4" />
                </button>
                <button
                  onClick={() => toggleDone(f)}
                  disabled={updatingId === f.id}
                  className={`flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors disabled:opacity-50 ${
                    isDone ? 'border-brand bg-brand-light text-brand' : 'border-line text-ink-soft hover:bg-white/5'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" /> {updatingId === f.id ? '…' : 'Done'}
                </button>
              </div>
            </div>
          )
        })}
        {list.length === 0 && (
          <div className="px-5 py-10 text-center text-sm text-ink-faint">
            {followUps.length === 0 ? 'No follow-ups in the database yet.' : 'Nothing here yet.'}
          </div>
        )}
      </div>

      <div className="flex items-start gap-2.5 rounded-lg bg-brand-light/60 px-4 py-3 text-xs text-ink-soft">
        <Info className="h-4 w-4 shrink-0 text-brand mt-0.5" />
        <p>
          Reminders open in WhatsApp pre-filled with the patient's details. For unattended auto-send, connect WhatsApp
          Business (Twilio) — see Inventory → Connectors.
        </p>
      </div>
    </div>
  )
}
