import { motion } from 'framer-motion'

export default function StatCard({ label, value, sub, tone = 'default', icon: Icon }) {
  const toneStyles = {
    default: 'text-ink',
    danger: 'text-danger',
    brand: 'text-brand',
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -3 }}
      className="card card-hover p-5 flex flex-col gap-2"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-ink-faint">{label}</span>
        {Icon && <Icon className="h-4 w-4 text-ink-faint" strokeWidth={1.75} />}
      </div>
      <span className={`font-display text-3xl font-medium ${toneStyles[tone]}`}>{value}</span>
      {sub && <span className="text-xs text-ink-faint">{sub}</span>}
    </motion.div>
  )
}
