export default function ReportKpiMetric({ barClass = 'bg-primary', label, value }) {
  const numericValue = Math.max(0, Math.min(100, Number(value) || 0))

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[9px] uppercase tracking-[0.14em] font-bold text-on-surface-variant">
          {label}
        </span>
        <span className="text-[10px] font-black tabular-nums text-on-surface">
          {Math.round(numericValue)}
        </span>
      </div>
      <div className="h-1 bg-surface-container-highest overflow-hidden">
        <div className={`h-full ${barClass}`} style={{ width: `${numericValue}%` }} />
      </div>
    </div>
  )
}
