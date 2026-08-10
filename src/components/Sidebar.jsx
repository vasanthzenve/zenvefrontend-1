import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutGrid,
  CalendarClock,
  PawPrint,
  FileText,
  BellRing,
  Boxes,
  Receipt,
  Stethoscope,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/appointments', label: 'Appointments', icon: CalendarClock },
  { to: '/patients', label: 'Patients', icon: PawPrint },
  { to: '/prescriptions', label: 'Prescriptions', icon: FileText },
  { to: '/follow-ups', label: 'Follow-ups', icon: BellRing },
  { to: '/inventory', label: 'Inventory', icon: Boxes },
  { to: '/billing', label: 'Billing', icon: Receipt },
]

export default function Sidebar() {
  const { doctor } = useAuth()
  const name = doctor?.fullName || 'Doctor'
  const initials = name
    .replace(/^Dr\.?\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()

  return (
    <aside className="hidden md:flex md:w-60 lg:w-64 shrink-0 flex-col border-r border-line bg-surface backdrop-blur-xl relative z-10 sticky top-0 h-screen overflow-y-auto">
      <div className="flex items-center gap-2.5 px-6 py-6">
        <motion.div
          initial={{ scale: 0.6, rotate: -12, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand to-brand-dark text-[#04231C] shadow-glowBrand"
        >
          <Stethoscope className="h-4 w-4" strokeWidth={2} />
        </motion.div>
        <div className="leading-tight">
          <p className="font-display text-lg font-semibold text-ink">Zenve</p>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-faint">Doctors</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-0.5">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `relative group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200 ${
                isActive ? 'text-brand' : 'text-ink-soft hover:bg-white/5 hover:text-ink'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="doctor-nav-pill"
                    className="absolute inset-0 rounded-lg bg-brand-light border border-brand/30"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <Icon className="relative h-4 w-4" strokeWidth={isActive ? 2.25 : 1.75} />
                <span className="relative">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-line px-3 py-4">
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-2 py-2 transition-colors duration-200 ${
              isActive ? 'bg-brand-light border border-brand/30' : 'hover:bg-white/5 border border-transparent'
            }`
          }
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-species-dogLight to-species-dog/20 border border-species-dog/30 font-display text-sm font-semibold text-species-dog">
            {initials || 'DR'}
          </div>
          <div className="leading-tight min-w-0">
            <p className="truncate text-sm font-semibold text-ink">{name}</p>
            <p className="truncate text-xs text-ink-faint">View profile</p>
          </div>
        </NavLink>
      </div>
    </aside>
  )
}
