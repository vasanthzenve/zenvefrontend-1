import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, Syringe, PackageSearch, Receipt, Menu, LogOut, Search, CheckCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api'

const ICONS = {
  followup: Syringe,
  stock: PackageSearch,
  invoice: Receipt,
}

const ICON_TONE = {
  followup: 'bg-brand-light text-brand',
  stock: 'bg-amber-light text-amber',
  invoice: 'bg-danger-light text-danger',
}

const LOW_STOCK_THRESHOLD = 10

export default function Topbar({ title, subtitle, onMenuClick }) {
  const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [readIds, setReadIds] = useState(() => new Set())
  const [patients, setPatients] = useState([])
  const [appointments, setAppointments] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [medicines, setMedicines] = useState([])
  const [followUps, setFollowUps] = useState([])
  const [invoices, setInvoices] = useState([])
  const ref = useRef(null)
  const searchRef = useRef(null)
  const { logout, token } = useAuth()
  const navigate = useNavigate()

  const loadAll = useCallback(async () => {
    try {
      const [pts, appts, rx, inv, fu, invoicesRes] = await Promise.all([
        api.listPatients(token),
        api.listAppointments(token),
        api.listPrescriptions(token),
        api.listInventory(token),
        api.listFollowUps(token),
        api.listInvoices(token),
      ])
      setPatients(pts || [])
      setAppointments(appts || [])
      setPrescriptions(rx || [])
      setMedicines(inv || [])
      setFollowUps(fu || [])
      setInvoices(invoicesRes || [])
    } catch {
      // Topbar data is supplementary (search + notifications) — fail quietly
      // and let the individual pages surface their own load errors.
    }
  }, [token])

  useEffect(() => {
    if (token) loadAll()
  }, [token, loadAll])

  // Notifications derived live from the database: scheduled follow-ups,
  // low-stock medicines, and overdue invoices.
  const notifications = useMemo(() => {
    const list = []
    followUps
      .filter((f) => f.status === 'Scheduled')
      .forEach((f) => {
        list.push({
          id: `followup-${f.id}`,
          type: 'followup',
          title: `Follow-up · ${f.petName}`,
          detail: `Due ${f.dueDate}`,
        })
      })
    medicines
      .filter((m) => (m.stockQty ?? 0) < LOW_STOCK_THRESHOLD)
      .forEach((m) => {
        list.push({
          id: `stock-${m.id}`,
          type: 'stock',
          title: `Low stock · ${m.name}`,
          detail: m.stockLabel || `${m.stockQty ?? 0} left`,
        })
      })
    invoices
      .filter((i) => i.status === 'Overdue')
      .forEach((i) => {
        list.push({
          id: `invoice-${i.id}`,
          type: 'invoice',
          title: `Overdue invoice · ${i.invoiceCode}`,
          detail: i.owner || i.petName,
        })
      })
    return list.map((n) => ({ ...n, read: readIds.has(n.id) }))
  }, [followUps, medicines, invoices, readIds])

  const unreadCount = notifications.filter((n) => !n.read).length

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const markRead = (id) => {
    setReadIds((prev) => new Set(prev).add(id))
  }

  const markAllRead = () => {
    setReadIds(new Set(notifications.map((n) => n.id)))
  }

  useEffect(() => {
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    const results = []
    patients.forEach((p) => {
      if ((p.name || '').toLowerCase().includes(q) || (p.owner || '').toLowerCase().includes(q)) {
        results.push({ kind: 'Patient', label: `${p.name} · ${p.owner}`, to: '/patients' })
      }
    })
    appointments.forEach((a) => {
      if ((a.petName || '').toLowerCase().includes(q) || (a.detail || '').toLowerCase().includes(q)) {
        results.push({ kind: 'Appointment', label: `${a.petName} · ${a.appointmentTime}`, to: '/appointments' })
      }
    })
    prescriptions.forEach((rx) => {
      if (
        (rx.petName || '').toLowerCase().includes(q) ||
        (rx.rxCode || '').toLowerCase().includes(q) ||
        (rx.diagnosis || '').toLowerCase().includes(q)
      ) {
        results.push({ kind: 'Prescription', label: `${rx.rxCode} · ${rx.petName}`, to: '/prescriptions' })
      }
    })
    medicines.forEach((m) => {
      if ((m.name || '').toLowerCase().includes(q) || (m.brand || '').toLowerCase().includes(q)) {
        results.push({ kind: 'Medicine', label: `${m.name} · ${m.brand}`, to: '/inventory' })
      }
    })
    return results.slice(0, 8)
  }, [query, patients, appointments, prescriptions, medicines])

  const goTo = (to) => {
    setSearchOpen(false)
    setQuery('')
    navigate(to)
  }

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-line bg-paper/70 backdrop-blur-xl px-4 md:px-8 py-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuClick}
          className="md:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-soft shrink-0"
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <h1 className="font-display text-xl md:text-2xl font-medium text-ink truncate">{title}</h1>
          <p className="text-sm text-ink-faint truncate">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="relative hidden md:block" ref={searchRef}>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-faint pointer-events-none" />
          <input
            className="input pl-9 w-56 lg:w-72"
            placeholder="Search patients, Rx, medicines..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSearchOpen(true)
            }}
            onFocus={() => setSearchOpen(true)}
          />
          <AnimatePresence>
            {searchOpen && query && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-80 card p-0 overflow-hidden shadow-pop origin-top-right z-30"
              >
                {searchResults.length === 0 ? (
                  <p className="px-4 py-4 text-sm text-ink-faint">No matches for "{query}".</p>
                ) : (
                  <div className="max-h-80 overflow-y-auto divide-y divide-line">
                    {searchResults.map((r, i) => (
                      <button
                        key={i}
                        onClick={() => goTo(r.to)}
                        className="w-full flex items-center justify-between px-4 py-2.5 text-left hover:bg-white/5 transition-colors"
                      >
                        <span className="text-sm text-ink truncate">{r.label}</span>
                        <span className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint shrink-0 ml-2">{r.kind}</span>
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative" ref={ref}>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setOpen((v) => !v)}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface2 text-ink-soft transition-colors hover:bg-white/10"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" strokeWidth={1.75} />
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 flex h-4 min-w-[18px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white shadow-[0_0_8px_rgba(255,107,117,0.7)]"
              >
                {unreadCount}
              </motion.span>
            )}
          </motion.button>

          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="absolute right-0 mt-2 w-80 card p-0 overflow-hidden shadow-pop origin-top-right"
              >
                <div className="flex items-center justify-between border-b border-line px-4 py-3">
                  <p className="font-display text-base font-medium text-ink">Notifications</p>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-brand-light px-2 py-0.5 text-[11px] font-semibold text-brand">
                        {unreadCount} new
                      </span>
                    )}
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllRead}
                        className="flex items-center gap-1 text-[11px] font-semibold text-ink-faint hover:text-brand transition-colors"
                        title="Mark all as read"
                      >
                        <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                      </button>
                    )}
                  </div>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 && (
                    <p className="px-4 py-6 text-sm text-ink-faint text-center">You're all caught up.</p>
                  )}
                  {notifications.map((n) => {
                    const Icon = ICONS[n.type]
                    return (
                      <button
                        key={n.id}
                        onClick={() => markRead(n.id)}
                        className={`w-full flex items-start gap-3 px-4 py-3 border-b border-line last:border-b-0 hover:bg-white/5 transition-colors text-left ${
                          n.read ? 'opacity-50' : ''
                        }`}
                      >
                        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${ICON_TONE[n.type]}`}>
                          <Icon className="h-4 w-4" strokeWidth={1.75} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-ink truncate">{n.title}</p>
                          <p className="text-xs text-ink-faint">{n.detail}</p>
                        </div>
                        {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" />}
                      </button>
                    )
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={handleLogout}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface2 text-ink-soft transition-colors hover:bg-danger-light hover:text-danger hover:border-danger/30"
          aria-label="Log out"
          title="Log out"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.75} />
        </motion.button>
      </div>
    </header>
  )
}
