import { useState, useEffect, useCallback } from 'react'
import { Search, Plus, Phone, Loader2 } from 'lucide-react'
import Modal from '../components/Modal'
import { SpeciesDot } from '../components/SpeciesTag'
import { speciesLabel } from '../data/mockData'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api'

const FILTERS = ['All', 'Dog', 'Cat', 'Cattle', 'Rabbit', 'Parrot']
const SPECIES_OPTIONS = Object.entries(speciesLabel)

function emptyForm() {
  return {
    name: '',
    species: 'dog',
    breed: '',
    owner: '',
    ownerEmail: '',
    phone: '',
    age: '',
    sex: 'M',
    weight: '',
  }
}

// Backend stores alerts as a comma-separated string; the UI works with an array.
function toAlertsArray(alerts) {
  if (Array.isArray(alerts)) return alerts
  if (!alerts) return []
  return alerts.split(',').map((a) => a.trim()).filter(Boolean)
}

export default function Patients() {
  const { token } = useAuth()
  const [pets, setPets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(emptyForm())

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await api.listPatients(token)
      setPets(data || [])
    } catch (err) {
      setError(err.message || 'Could not load patients from the database.')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const filtered = pets.filter((p) => {
    const matchesFilter = filter === 'All' || speciesLabel[p.species] === filter
    const q = query.toLowerCase()
    const matchesQuery =
      (p.name || '').toLowerCase().includes(q) ||
      (p.owner || '').toLowerCase().includes(q) ||
      (p.breed || '').toLowerCase().includes(q)
    return matchesFilter && matchesQuery
  })

  const handleClose = () => {
    setOpen(false)
    setForm(emptyForm())
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.owner) return
    setSaving(true)
    setError('')
    try {
      const created = await api.createPatient(token, {
        name: form.name,
        species: form.species,
        breed: form.breed || '—',
        owner: form.owner,
        ownerEmail: form.ownerEmail,
        phone: form.phone || '—',
        age: form.age || '—',
        sex: form.sex,
        weight: form.weight || '—',
        alerts: '',
      })
      setPets((prev) => [created, ...prev])
      handleClose()
    } catch (err) {
      setError(err.message || 'Could not save this patient to the database.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-faint" />
          <input
            className="input pl-9"
            placeholder="Search pet, owner or breed"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button onClick={() => setOpen(true)} className="btn-primary shrink-0">
          <Plus className="h-4 w-4" /> New patient
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium border transition-colors ${
              filter === f
                ? 'bg-brand text-white border-brand'
                : 'bg-surface text-ink-soft border-line hover:bg-white/5'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-lg bg-danger-light border border-danger/20 px-4 py-3 text-sm text-danger">{error}</div>
      )}

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-ink-faint">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading patients from the database…
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-ink-faint border-b border-line">
                  <th className="px-5 py-3">Pet / Owner</th>
                  <th className="px-3 py-3">Phone</th>
                  <th className="px-3 py-3">Age · Sex</th>
                  <th className="px-3 py-3">Weight</th>
                  <th className="px-3 py-3">Alerts</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const alerts = toAlertsArray(p.alerts)
                  return (
                    <tr key={p.id} className="border-b border-line last:border-b-0 hover:bg-white/5">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <SpeciesDot species={p.species} className="mt-0.5" />
                          <div className="min-w-0">
                            <p className="font-medium text-ink">
                              {p.name} <span className="text-ink-faint font-normal">· {p.breed}</span>
                            </p>
                            <p className="text-xs text-ink-faint">{p.owner}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-ink-soft">
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 text-ink-faint" /> {p.phone}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-ink-soft whitespace-nowrap">{p.age} · {p.sex}</td>
                      <td className="px-3 py-3.5 font-mono text-ink-soft whitespace-nowrap">{p.weight}</td>
                      <td className="px-3 py-3.5">
                        {alerts.length === 0 ? (
                          <span className="text-ink-faint text-xs">—</span>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {alerts.map((a) => (
                              <span key={a} className="rounded-full bg-danger-light px-2 py-0.5 text-[11px] font-semibold text-danger">
                                {a}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-sm text-ink-faint">
                      {pets.length === 0 ? 'No patients in the database yet. Add your first patient.' : 'No patients match your search.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={open}
        onClose={handleClose}
        title="New patient"
        subtitle="Register a pet and their owner"
        footer={
          <>
            <button type="button" onClick={handleClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" form="new-patient-form" className="btn-primary" disabled={saving}>
              <Plus className="h-4 w-4" /> {saving ? 'Saving…' : 'Add patient'}
            </button>
          </>
        }
      >
        <form id="new-patient-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Pet name</label>
              <input required className="input" placeholder="e.g. Rocky" value={form.name} onChange={set('name')} />
            </div>
            <div>
              <label className="label">Species</label>
              <select className="input" value={form.species} onChange={set('species')}>
                {SPECIES_OPTIONS.map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Breed</label>
              <input className="input" placeholder="e.g. Labrador" value={form.breed} onChange={set('breed')} />
            </div>
            <div>
              <label className="label">Sex</label>
              <select className="input" value={form.sex} onChange={set('sex')}>
                <option value="M">Male</option>
                <option value="F">Female</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Owner name</label>
            <input required className="input" placeholder="e.g. Priya Nair" value={form.owner} onChange={set('owner')} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Owner phone</label>
              <input className="input" placeholder="+91 90000 00000" value={form.phone} onChange={set('phone')} />
            </div>
            <div>
              <label className="label">Owner email</label>
              <input className="input" placeholder="owner@example.com" value={form.ownerEmail} onChange={set('ownerEmail')} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Age</label>
              <input className="input" placeholder="e.g. 2y" value={form.age} onChange={set('age')} />
            </div>
            <div>
              <label className="label">Weight</label>
              <input className="input" placeholder="e.g. 12.5 kg" value={form.weight} onChange={set('weight')} />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  )
}
