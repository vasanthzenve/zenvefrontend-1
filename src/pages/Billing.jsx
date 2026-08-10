import { useState, useEffect, useCallback } from 'react'
import { Search, FileSpreadsheet, Loader2 } from 'lucide-react'
import StatusBadge from '../components/StatusBadge'
import { SpeciesDot } from '../components/SpeciesTag'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api'
import { downloadCsv } from '../lib/exportCsv'

const GST_RATE = 0.18

const rupee = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`

export default function Billing() {
  const { token } = useAuth()
  const [invoices, setInvoices] = useState([])
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [inv, pts] = await Promise.all([api.listInvoices(token), api.listPatients(token)])
      setInvoices(inv || [])
      setPatients(pts || [])
    } catch (err) {
      setError(err.message || 'Could not load invoices from the database.')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  const patientFor = (inv) =>
    patients.find((p) => String(p.id) === String(inv.patientId)) || patients.find((p) => p.name === inv.petName)

  const filtered = invoices.filter((inv) => {
    const q = query.toLowerCase()
    return (
      (inv.invoiceCode || '').toLowerCase().includes(q) ||
      (inv.petName || '').toLowerCase().includes(q) ||
      (inv.owner || '').toLowerCase().includes(q)
    )
  })

  const collected = invoices.filter((i) => i.status === 'Paid').reduce((s, i) => s + Number(i.amount || 0), 0)
  const pending = invoices.filter((i) => i.status === 'Pending').reduce((s, i) => s + Number(i.amount || 0), 0)
  const overdue = invoices.filter((i) => i.status === 'Overdue').reduce((s, i) => s + Number(i.amount || 0), 0)
  const avg = invoices.length ? Math.round(invoices.reduce((s, i) => s + Number(i.amount || 0), 0) / invoices.length) : 0

  const handleExportGst = () => {
    const headers = ['Invoice', 'Date', 'Patient', 'Owner', 'Items', 'Taxable value (₹)', 'GST @18% (₹)', 'Total (₹)', 'Status']
    const rows = invoices.map((inv) => {
      const amount = Number(inv.amount || 0)
      const taxable = Math.round(amount / (1 + GST_RATE))
      const gst = amount - taxable
      return [inv.invoiceCode, inv.date, inv.petName, inv.owner, inv.items, taxable, gst, amount, inv.status]
    })
    downloadCsv(`gst-report-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows)
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-lg bg-danger-light border border-danger/20 px-4 py-3 text-sm text-danger">{error}</div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Collected</p>
          <p className="font-display text-3xl font-medium text-brand mt-2">{rupee(collected)}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Pending</p>
          <p className="font-display text-3xl font-medium text-amber mt-2">{rupee(pending)}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Overdue</p>
          <p className="font-display text-3xl font-medium text-danger mt-2">{rupee(overdue)}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Avg. ticket</p>
          <p className="font-display text-3xl font-medium text-ink mt-2">{rupee(avg)}</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-faint" />
          <input
            className="input pl-9"
            placeholder="Search invoice, patient or owner"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button onClick={handleExportGst} className="btn-secondary shrink-0">
          <FileSpreadsheet className="h-4 w-4" /> Export GST report
        </button>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-ink-faint">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading invoices from the database…
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-ink-faint border-b border-line">
                  <th className="px-5 py-3">Invoice</th>
                  <th className="px-3 py-3">Patient / Owner</th>
                  <th className="px-3 py-3">Items</th>
                  <th className="px-3 py-3 text-right">Amount</th>
                  <th className="px-5 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((inv) => {
                  const pet = patientFor(inv)
                  return (
                    <tr key={inv.id} className="border-b border-line last:border-b-0 hover:bg-white/5">
                      <td className="px-5 py-3.5">
                        <p className="font-mono text-xs font-semibold text-brand">{inv.invoiceCode}</p>
                        <p className="text-xs text-ink-faint">{inv.date}</p>
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-2">
                          <SpeciesDot species={pet?.species} />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-ink">{inv.petName}</p>
                            <p className="text-xs text-ink-faint">{inv.owner}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-ink-soft max-w-xs">{inv.items}</td>
                      <td className="px-3 py-3.5 text-right font-mono font-semibold text-ink whitespace-nowrap">
                        {rupee(inv.amount)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <StatusBadge status={inv.status} />
                        {inv.method && <p className="text-[11px] text-ink-faint mt-1">{inv.method}</p>}
                      </td>
                    </tr>
                  )
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-sm text-ink-faint">
                      {invoices.length === 0 ? 'No invoices in the database yet.' : `No invoices match "${query}".`}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
