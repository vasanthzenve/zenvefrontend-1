import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { CalendarCheck, Clock3, Siren, Wallet, ArrowUpRight, Syringe, Loader2 } from 'lucide-react'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import { SpeciesDot } from '../components/SpeciesTag'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api'

function formatTime(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function Dashboard() {
  const { token } = useAuth()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [summary, setSummary] = useState(null)
  const [patients, setPatients] = useState([])
  const [prescriptions, setPrescriptions] = useState([])

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [dash, pts, rx] = await Promise.all([
        api.dashboard(token),
        api.listPatients(token),
        api.listPrescriptions(token),
      ])
      setSummary(dash)
      setPatients(pts || [])
      setPrescriptions(rx || [])
    } catch (err) {
      setError(err.message || 'Could not load dashboard data from the database.')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  const patientById = (id) => patients.find((p) => String(p.id) === String(id))
  const todaysAppointments = summary?.appointmentsToday || []
  const recentPatients = patients.slice(0, 5)

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-sm text-ink-faint">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading dashboard from the database…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-lg bg-danger-light border border-danger/20 px-4 py-3 text-sm text-danger">{error}</div>
      )}

      {/* Stat cards — all pulled live from the database */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Today's appointments" value={String(todaysAppointments.length)} sub="Live from database" icon={CalendarCheck} />
        <StatCard label="Total patients" value={String(summary?.totalPatients ?? 0)} sub="Registered in database" icon={Clock3} />
        <StatCard label="Pending follow-ups" value={String(summary?.pendingFollowUps ?? 0)} sub="Scheduled, not yet done" tone="danger" icon={Siren} />
        <StatCard label="Pending invoices" value={String(summary?.pendingInvoices ?? 0)} sub={`${summary?.lowStockItems ?? 0} items low on stock`} tone="brand" icon={Wallet} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Today's schedule */}
        <div className="xl:col-span-2 card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-line">
            <div>
              <h2 className="font-display text-lg font-medium text-ink">Today's schedule</h2>
              <p className="text-xs text-ink-faint">{todaysAppointments.length} consultation{todaysAppointments.length === 1 ? '' : 's'} · from database</p>
            </div>
            <Link to="/appointments" className="btn-ghost text-sm">
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <tbody>
                {todaysAppointments.map((a) => {
                  const pet = patientById(a.patientId)
                  return (
                    <tr key={a.id} className="border-b border-line last:border-b-0 hover:bg-white/5">
                      <td className="px-5 py-3.5 font-mono text-xs text-ink-faint whitespace-nowrap">{formatTime(a.appointmentTime)}</td>
                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <SpeciesDot species={pet?.species} />
                          <span className="font-medium text-ink">{a.petName}</span>
                          <span className="text-ink-faint text-xs hidden sm:inline">· {pet?.breed}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-ink-soft">{a.detail}</td>
                      <td className="px-5 py-3.5 text-right">
                        <StatusBadge status={a.status} />
                      </td>
                    </tr>
                  )
                })}
                {todaysAppointments.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-sm text-ink-faint">
                      No appointments scheduled for today.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right column: recent prescriptions */}
        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="font-display text-lg font-medium text-ink mb-1">Recent prescriptions</h2>
            <p className="text-xs text-ink-faint mb-4">From database</p>
            <div className="space-y-3">
              {prescriptions.slice(0, 3).map((rx) => (
                <div key={rx.id} className="rounded-lg border border-line px-3 py-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-brand">{rx.rxCode}</span>
                    <span className="text-xs text-ink-faint">{rx.date}</span>
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-ink">{rx.petName}</p>
                  <p className="text-xs text-ink-faint">{rx.diagnosis}</p>
                </div>
              ))}
              {prescriptions.length === 0 && (
                <div className="flex flex-col items-center text-center py-6">
                  <Syringe className="h-6 w-6 text-ink-faint mb-2" strokeWidth={1.5} />
                  <p className="text-sm text-ink-faint">No prescriptions in the database yet.</p>
                </div>
              )}
            </div>
            <Link to="/prescriptions" className="btn-ghost text-sm mt-3 w-full justify-center">
              All prescriptions <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Recent patients */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-line">
          <h2 className="font-display text-lg font-medium text-ink">Recent patients</h2>
          <Link to="/patients" className="btn-ghost text-sm">
            All patients <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-semibold uppercase tracking-wide text-ink-faint">
                <th className="px-5 py-3">Pet</th>
                <th className="px-3 py-3">Breed</th>
                <th className="px-3 py-3">Age</th>
                <th className="px-5 py-3">Weight</th>
              </tr>
            </thead>
            <tbody>
              {recentPatients.map((p) => (
                <tr key={p.id} className="border-t border-line hover:bg-white/5">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <SpeciesDot species={p.species} />
                      <span className="font-medium text-ink">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 text-ink-soft">{p.breed}</td>
                  <td className="px-3 py-3.5 text-ink-soft">{p.age}</td>
                  <td className="px-5 py-3.5 font-mono text-ink-soft">{p.weight}</td>
                </tr>
              ))}
              {recentPatients.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-sm text-ink-faint">
                    No patients in the database yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
