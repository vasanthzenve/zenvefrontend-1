import { useState } from 'react'
import { Routes, Route, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Stethoscope } from 'lucide-react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import Dashboard from '../pages/Dashboard'
import Appointments from '../pages/Appointments'
import Patients from '../pages/Patients'
import Prescriptions from '../pages/Prescriptions'
import FollowUps from '../pages/FollowUps'
import Inventory from '../pages/Inventory'
import Billing from '../pages/Billing'
import DoctorProfile from '../pages/DoctorProfile'
import { useAuth } from '../context/AuthContext'

const PAGE_META = {
  '/appointments': { title: 'Appointments', subtitle: "Today's schedule across all rooms" },
  '/patients': { title: 'Patients', subtitle: 'Registered pets across species' },
  '/prescriptions': { title: 'Prescriptions', subtitle: 'Weight-based dosing · Auto-generated PDF · WhatsApp share' },
  '/follow-ups': { title: 'Follow-up reminders', subtitle: 'Scheduled check-ins · One-tap WhatsApp send' },
  '/inventory': { title: 'Medicine inventory', subtitle: 'Stock by batch · FEFO dispensing · Expiry & reorder alerts' },
  '/billing': { title: 'Billing', subtitle: 'Invoices, payments and outstanding dues' },
  '/profile': { title: 'Doctor profile', subtitle: 'Practice identity, registration and default fees' },
}

const NAV = [
  { to: '/', label: 'Dashboard' },
  { to: '/appointments', label: 'Appointments' },
  { to: '/patients', label: 'Patients' },
  { to: '/prescriptions', label: 'Prescriptions' },
  { to: '/follow-ups', label: 'Follow-ups' },
  { to: '/inventory', label: 'Inventory' },
  { to: '/billing', label: 'Billing' },
  { to: '/profile', label: 'Doctor profile' },
]

function MobileNav({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="absolute left-0 top-0 h-full w-64 bg-[#0D1220]/95 backdrop-blur-xl border-r border-line p-4 shadow-pop flex flex-col"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand to-brand-dark text-[#04231C]">
                  <Stethoscope className="h-4 w-4" strokeWidth={2} />
                </div>
                <p className="font-display text-lg font-semibold text-ink">Zenve</p>
              </div>
              <button onClick={onClose} className="p-1.5 text-ink-soft" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="space-y-0.5">
              {NAV.filter((n) => n.to !== '/profile').map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-2.5 text-sm font-medium ${
                      isActive ? 'bg-brand-light text-brand border border-brand/30' : 'text-ink-soft hover:bg-white/5'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-3 pt-3 border-t border-line">
              <NavLink
                to="/profile"
                onClick={onClose}
                className={({ isActive }) =>
                  `block rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive ? 'bg-brand-light text-brand border border-brand/30' : 'text-ink-soft hover:bg-white/5'
                  }`
                }
              >
                Doctor profile
              </NavLink>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export default function AppShell() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const location = useLocation()
  const { doctor } = useAuth()

  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })
  const firstName = (doctor?.fullName || 'Doctor').replace(/^Dr\.?\s*/i, '').split(' ')[0]
  const homeMeta = {
    title: `Good morning, ${firstName}`,
    subtitle: doctor?.clinicName ? `${doctor.clinicName} · ${today}` : today,
  }
  const meta = location.pathname === '/' ? homeMeta : PAGE_META[location.pathname] || { title: 'Zenve Doctors', subtitle: doctor?.clinicName || '' }

  return (
    <div className="flex min-h-screen bg-transparent">
      <Sidebar />
      <MobileNav open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar title={meta.title} subtitle={meta.subtitle} onMenuClick={() => setMobileNavOpen(true)} />
        <main className="flex-1 px-4 md:px-8 py-6 max-w-[1400px] w-full mx-auto overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <Routes location={location}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/appointments" element={<Appointments />} />
                <Route path="/patients" element={<Patients />} />
                <Route path="/prescriptions" element={<Prescriptions />} />
                <Route path="/follow-ups" element={<FollowUps />} />
                <Route path="/inventory" element={<Inventory />} />
                <Route path="/billing" element={<Billing />} />
                <Route path="/profile" element={<DoctorProfile />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>
        <footer className="px-4 md:px-8 py-4 border-t border-line text-xs text-ink-faint">
          {doctor?.fullName || 'Doctor'}{doctor?.clinicName ? ` / ${doctor.clinicName}` : ''}
        </footer>
      </div>
    </div>
  )
}
