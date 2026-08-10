const STYLES = {
  COMPLETED: 'bg-ink-faint/15 text-ink-soft',
  'IN CONSULTATION': 'bg-brand-light text-brand',
  WAITING: 'bg-amber-light text-amber',
  CONFIRMED: 'bg-species-rabbitLight text-species-rabbit',
  EMERGENCY: 'bg-danger-light text-danger',
  Paid: 'bg-brand-light text-brand',
  Pending: 'bg-amber-light text-amber',
  Overdue: 'bg-danger-light text-danger',
  'In stock': 'bg-brand-light text-brand',
  'Low stock': 'bg-danger-light text-danger',
  'Expiring soon': 'bg-amber-light text-amber',
  Scheduled: 'bg-brand-light text-brand',
  Done: 'bg-ink-faint/15 text-ink-soft',
}

export default function StatusBadge({ status }) {
  const style = STYLES[status] || 'bg-white/8 text-ink-soft'
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide ${style}`}>
      {status}
    </span>
  )
}
