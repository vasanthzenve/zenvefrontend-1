import { useState, useEffect, useCallback } from 'react'
import { Search, Plus, Pill, Loader2 } from 'lucide-react'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api'

const FILTERS = ['All', 'Low stock', 'Expiring', 'Rx only']
const CATEGORIES = ['Antibiotic', 'NSAID', 'Dermatology', 'Otic', 'Vaccine', 'Antiparasitic', 'Other']
const LOW_STOCK_THRESHOLD = 10
const EXPIRING_WITHIN_DAYS = 60

function emptyForm() {
  return {
    name: '',
    brand: '',
    form: '',
    category: 'Antibiotic',
    stockQty: '',
    stockUnit: '',
    expiry: '',
    rx: true,
  }
}

function daysUntil(expiry) {
  if (!expiry) return null
  const diff = new Date(expiry + 'T00:00:00') - new Date(new Date().toDateString())
  return Math.round(diff / 86400000)
}

function statusFor(item) {
  const qty = item.stockQty ?? 0
  if (qty <= LOW_STOCK_THRESHOLD) return 'Low stock'
  const days = daysUntil(item.expiry)
  if (days !== null && days >= 0 && days <= EXPIRING_WITHIN_DAYS) return 'Expiring soon'
  return 'In stock'
}

function formatExpiry(expiry) {
  if (!expiry) return '—'
  return new Date(expiry + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

function parseStockLabel(label) {
  const match = String(label || '').match(/^([\d.]+)\s*(.*)$/)
  if (!match) return { qty: 0, unit: label || '' }
  return { qty: parseFloat(match[1]) || 0, unit: match[2] || '' }
}

export default function Inventory() {
  const { token } = useAuth()
  const [medicines, setMedicines] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(emptyForm())
  const [batchTarget, setBatchTarget] = useState(null)
  const [batchQty, setBatchQty] = useState('')
  const [batchExpiry, setBatchExpiry] = useState('')
  const [batchSaving, setBatchSaving] = useState(false)
  const [movements, setMovements] = useState({})

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await api.listInventory(token)
      setMedicines(data || [])
    } catch (err) {
      setError(err.message || 'Could not load inventory from the database.')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  const selected = medicines.find((m) => m.id === selectedId) || null

  const set = (field) => (e) => {
    const value = field === 'rx' ? e.target.value === 'true' : e.target.value
    setForm((f) => ({ ...f, [field]: value }))
  }

  const withStatus = medicines.map((m) => ({ ...m, status: statusFor(m) }))

  const filtered = withStatus.filter((m) => {
    const q = query.toLowerCase()
    const matchesQuery =
      (m.name || '').toLowerCase().includes(q) ||
      (m.brand || '').toLowerCase().includes(q) ||
      (m.category || '').toLowerCase().includes(q)
    const matchesFilter =
      filter === 'All' ||
      (filter === 'Low stock' && m.status === 'Low stock') ||
      (filter === 'Expiring' && m.status === 'Expiring soon') ||
      (filter === 'Rx only' && m.rx)
    return matchesQuery && matchesFilter
  })

  const lowOrOut = withStatus.filter((m) => m.status === 'Low stock').length
  const expiring = withStatus.filter((m) => m.status === 'Expiring soon').length
  const rxOnly = withStatus.filter((m) => m.rx).length

  const handleClose = () => {
    setOpen(false)
    setForm(emptyForm())
  }

  const openBatch = (m) => {
    setBatchTarget(m)
    setBatchQty('')
    setBatchExpiry('')
  }

  const closeBatch = () => {
    setBatchTarget(null)
    setBatchQty('')
    setBatchExpiry('')
  }

  const submitBatch = async (e) => {
    e.preventDefault()
    if (!batchTarget || !batchQty) return
    const addQty = parseFloat(batchQty)
    if (!addQty || addQty <= 0) return

    const { qty, unit } = parseStockLabel(batchTarget.stockLabel)
    const newQty = qty + addQty
    const newStockLabel = `${newQty}${unit ? ' ' + unit : ''}`
    const newExpiry = batchExpiry || batchTarget.expiry

    setBatchSaving(true)
    setError('')
    try {
      const updated = await api.updateInventoryItem(token, batchTarget.id, {
        name: batchTarget.name,
        rx: batchTarget.rx,
        brand: batchTarget.brand,
        form: batchTarget.form,
        category: batchTarget.category,
        stockLabel: newStockLabel,
        stockQty: Math.round(newQty),
        expiry: newExpiry || null,
      })
      setMedicines((prev) => prev.map((m) => (m.id === batchTarget.id ? updated : m)))
      setMovements((prev) => ({
        ...prev,
        [batchTarget.id]: [
          { qty: addQty, expiry: newExpiry, date: new Date().toLocaleDateString() },
          ...(prev[batchTarget.id] || []),
        ],
      }))
      closeBatch()
    } catch (err) {
      setError(err.message || 'Could not save this batch to the database.')
    } finally {
      setBatchSaving(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.brand) return
    setSaving(true)
    setError('')
    try {
      const qty = parseFloat(form.stockQty) || 0
      const stockLabel = form.stockQty ? `${qty}${form.stockUnit ? ' ' + form.stockUnit : ''}` : '0'
      const created = await api.createInventoryItem(token, {
        name: form.name,
        rx: form.rx,
        brand: form.brand,
        form: form.form || '—',
        category: form.category,
        stockLabel,
        stockQty: Math.round(qty),
        expiry: form.expiry || null,
      })
      setMedicines((prev) => [...prev, created])
      handleClose()
    } catch (err) {
      setError(err.message || 'Could not save this medicine to the database.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-lg bg-danger-light border border-danger/20 px-4 py-3 text-sm text-danger">{error}</div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">SKUs in stock</p>
          <p className="font-display text-3xl font-medium text-ink mt-2">{medicines.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Low/out of stock</p>
          <p className="font-display text-3xl font-medium text-danger mt-2">{lowOrOut}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Expiring ≤60 days</p>
          <p className="font-display text-3xl font-medium text-amber mt-2">{expiring}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">℞ prescription only</p>
          <p className="font-display text-3xl font-medium text-brand mt-2">{rxOnly}</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-faint" />
          <input
            className="input pl-9"
            placeholder="Search medicine, brand, category..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button onClick={() => setOpen(true)} className="btn-primary shrink-0">
          <Plus className="h-4 w-4" /> Add medicine
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium border transition-colors ${
              filter === f ? 'bg-brand text-white border-brand' : 'bg-surface text-ink-soft border-line hover:bg-white/5'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 card overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-14 text-sm text-ink-faint">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading inventory from the database…
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs font-semibold uppercase tracking-wide text-ink-faint border-b border-line">
                    <th className="px-5 py-3">Medicine</th>
                    <th className="px-3 py-3">Category</th>
                    <th className="px-3 py-3">Stock</th>
                    <th className="px-3 py-3">Nearest expiry</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((m) => (
                    <tr
                      key={m.id}
                      onClick={() => setSelectedId(m.id)}
                      className={`border-b border-line last:border-b-0 hover:bg-white/5 cursor-pointer ${
                        selectedId === m.id ? 'bg-brand-light/40' : ''
                      }`}
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-ink">
                          {m.name} {m.rx && <span className="text-brand">℞</span>}
                        </p>
                        <p className="text-xs text-ink-faint">{m.brand} · {m.form}</p>
                      </td>
                      <td className="px-3 py-3.5 text-ink-soft">{m.category}</td>
                      <td className="px-3 py-3.5 font-mono text-ink-soft whitespace-nowrap">{m.stockLabel}</td>
                      <td className="px-3 py-3.5 text-ink-soft whitespace-nowrap">{formatExpiry(m.expiry)}</td>
                      <td className="px-3 py-3.5">
                        <StatusBadge status={m.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button onClick={(e) => { e.stopPropagation(); openBatch(m) }} className="btn-ghost text-sm">
                          + Batch
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-10 text-center text-sm text-ink-faint">
                        {medicines.length === 0 ? 'No medicines in the database yet.' : 'No medicines match your filters.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card p-5">
          {selected ? (
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-light text-brand">
                  <Pill className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="font-display text-base font-medium text-ink">{selected.name}</p>
                  <p className="text-xs text-ink-faint">{selected.brand} · {selected.form}</p>
                </div>
              </div>
              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-faint">Category</dt>
                  <dd className="text-ink">{selected.category}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-faint">Current stock</dt>
                  <dd className="font-mono text-ink">{selected.stockLabel}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-faint">Nearest expiry</dt>
                  <dd className="text-ink">{formatExpiry(selected.expiry)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-faint">Prescription</dt>
                  <dd className="text-ink">{selected.rx ? 'Required' : 'Over the counter'}</dd>
                </div>
              </dl>
              <div className="mt-5 pt-4 border-t border-line">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint mb-2">Recent stock movements</p>
                {(movements[selected.id] || []).length === 0 ? (
                  <p className="text-sm text-ink-faint">No movements yet this session. Add a batch to see it here.</p>
                ) : (
                  <div className="space-y-2">
                    {movements[selected.id].map((mv, i) => (
                      <div key={i} className="flex items-center justify-between text-sm">
                        <span className="text-ink-soft">+{mv.qty} received</span>
                        <span className="text-xs text-ink-faint">{mv.date}{mv.expiry ? ` · exp ${formatExpiry(mv.expiry)}` : ''}</span>
                      </div>
                    ))}
                  </div>
                )}
                <button onClick={() => openBatch(selected)} className="btn-secondary w-full justify-center mt-3 text-sm">
                  <Plus className="h-4 w-4" /> Add batch
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center py-10">
              <Pill className="h-8 w-8 text-ink-faint mb-3" strokeWidth={1.5} />
              <p className="text-sm text-ink-faint">Select a medicine to inspect batches.</p>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={open}
        onClose={handleClose}
        title="Add medicine"
        subtitle="Register a new SKU in the inventory"
        footer={
          <>
            <button type="button" onClick={handleClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" form="new-medicine-form" className="btn-primary" disabled={saving}>
              <Plus className="h-4 w-4" /> {saving ? 'Saving…' : 'Add medicine'}
            </button>
          </>
        }
      >
        <form id="new-medicine-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Medicine name</label>
              <input required className="input" placeholder="e.g. Cerenia" value={form.name} onChange={set('name')} />
            </div>
            <div>
              <label className="label">Brand</label>
              <input required className="input" placeholder="e.g. Zoetis" value={form.brand} onChange={set('brand')} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Form / strength</label>
              <input className="input" placeholder="e.g. Tablet · 60 mg" value={form.form} onChange={set('form')} />
            </div>
            <div>
              <label className="label">Category</label>
              <select className="input" value={form.category} onChange={set('category')}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Opening stock qty</label>
              <input type="number" min="0" step="any" className="input" placeholder="e.g. 30" value={form.stockQty} onChange={set('stockQty')} />
            </div>
            <div>
              <label className="label">Unit</label>
              <input className="input" placeholder="e.g. tab, ml, dose" value={form.stockUnit} onChange={set('stockUnit')} />
            </div>
            <div>
              <label className="label">Nearest expiry</label>
              <input type="date" className="input" value={form.expiry} onChange={set('expiry')} />
            </div>
          </div>
          <div>
            <label className="label">Prescription requirement</label>
            <select className="input" value={String(form.rx)} onChange={set('rx')}>
              <option value="true">Prescription (℞) only</option>
              <option value="false">Over the counter</option>
            </select>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!batchTarget}
        onClose={closeBatch}
        title="Add batch"
        subtitle={batchTarget ? `${batchTarget.name} · ${batchTarget.brand}` : ''}
        footer={
          <>
            <button type="button" onClick={closeBatch} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" form="add-batch-form" className="btn-primary" disabled={batchSaving}>
              <Plus className="h-4 w-4" /> {batchSaving ? 'Saving…' : 'Add batch'}
            </button>
          </>
        }
      >
        <form id="add-batch-form" onSubmit={submitBatch} className="space-y-4">
          <div>
            <label className="label">Current stock</label>
            <p className="input bg-white/5 text-ink-faint">{batchTarget?.stockLabel}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Quantity received</label>
              <input
                required
                type="number"
                min="0"
                step="any"
                className="input"
                placeholder="e.g. 30"
                value={batchQty}
                onChange={(e) => setBatchQty(e.target.value)}
                autoFocus
              />
            </div>
            <div>
              <label className="label">Batch expiry</label>
              <input type="date" className="input" value={batchExpiry} onChange={(e) => setBatchExpiry(e.target.value)} />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  )
}
