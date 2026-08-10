import { motion } from 'framer-motion'
import { Stethoscope, ShieldCheck, Syringe, ClipboardList } from 'lucide-react'

const HIGHLIGHTS = [
  { icon: ClipboardList, text: 'Digital prescriptions' },
  { icon: Syringe, text: 'Vaccination reminders' },
  { icon: ShieldCheck, text: 'Admin-reviewed accounts' },
]

export default function AuthLayout({ eyebrow, title, subtitle, children }) {
  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-12 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-md"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 240, damping: 18 }}
          className="flex flex-col items-center text-center mb-7"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand-dark text-[#04231C] shadow-glowBrand mb-4 animate-glow-pulse">
            <Stethoscope className="h-6 w-6" strokeWidth={2} />
          </div>
          <p className="font-display text-lg font-semibold text-ink leading-none">Zenve</p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-faint mt-1">Doctors</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.4 }}
          className="card card-hover p-7 sm:p-8"
        >
          <div className="text-center mb-7">
            {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
            <h1 className="font-display text-2xl font-medium text-ink mb-1.5">{title}</h1>
            {subtitle && <p className="text-sm text-ink-faint">{subtitle}</p>}
          </div>

          {children}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex items-center justify-center gap-5 mt-6"
        >
          {HIGHLIGHTS.map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-1.5 text-ink-faint">
              <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="text-[11px] font-medium">{text}</span>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  )
}
