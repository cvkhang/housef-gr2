export default function ReportKpiMetric({ barClass = 'bg-brand', label, value }) {
  const numericValue = Math.max(0, Math.min(100, Number(value) || 0))

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-text-secondary">
          {label}
        </span>
        <span className="text-xs font-semibold tabular-nums text-text">
          {Math.round(numericValue)}
        </span>
      </div>
      <div className="h-1 bg-subtle overflow-hidden">
        <div className={`h-full ${barClass}`} style={{ width: `${numericValue}%` }} />
      </div>
    </div>
  )
}
