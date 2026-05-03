import { CHART_THEME } from './chart-coordinate'

const formatDefaultValue = (value) => {
  if (typeof value === 'number') return Number.isInteger(value) ? value : value.toFixed(1)
  return value
}

export default function ChartTooltipContent({
  active,
  payload = [],
  label,
  labelFormatter,
  nameFormatter,
  summary,
  title,
  valueFormatter,
}) {
  const rows = payload.filter((item) => item.value !== null && item.value !== undefined)
  if (!active || rows.length === 0) return null

  const heading = title || (labelFormatter ? labelFormatter(label, rows) : label)
  const summaryText = typeof summary === 'function' ? summary({ label, payload: rows }) : summary

  return (
    <div className="min-w-60 max-w-80 bg-surface-container-low/95 backdrop-blur-xl p-3 text-on-surface shadow-[0_20px_40px_rgba(0,0,0,0.28)] ring-1 ring-outline-variant/25">
      {heading && (
        <div className="mb-3 border-b border-outline-variant/10 pb-2">
          <p className="text-[10px] uppercase tracking-[0.18em] font-black text-on-surface">
            {heading}
          </p>
          {summaryText && (
            <p className="mt-1 text-[10px] leading-relaxed text-on-surface-variant">
              {summaryText}
            </p>
          )}
        </div>
      )}

      <div className="space-y-1.5">
        {rows.map((item) => {
          const itemColor = item.color || item.fill || item.stroke || CHART_THEME.primary
          const itemName = nameFormatter ? nameFormatter(item.name || item.dataKey, item) : item.name || item.dataKey
          const itemValue = valueFormatter ? valueFormatter(item.value, item) : formatDefaultValue(item.value)

          return (
            <div
              key={`${item.dataKey}-${itemName}`}
              className="grid grid-cols-[0.25rem_1fr_auto] items-center gap-3 bg-surface/55 px-2.5 py-2"
            >
              <span className="h-full min-h-7" style={{ backgroundColor: itemColor }} />
              <span className="min-w-0 truncate text-[10px] uppercase tracking-[0.12em] font-bold text-on-surface-variant">
                {itemName}
              </span>
              <span className="text-xs font-black tabular-nums text-on-surface">
                {itemValue}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
