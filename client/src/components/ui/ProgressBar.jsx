// Thanh tiến độ kèm số phần trăm ("75 %", DESIGN.md mục 7).
export default function ProgressBar({ value = 0, label, className = '' }) {
  const pct = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? 'Tiến độ'}
        className="h-1.5 min-w-12 flex-1 overflow-hidden rounded-full bg-subtle"
      >
        <div className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
      </div>
      <span className="w-11 shrink-0 text-right text-xs text-text-secondary tabular-nums">{pct} %</span>
    </div>
  );
}
