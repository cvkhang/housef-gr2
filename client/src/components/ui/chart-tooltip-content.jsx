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
    <div className="max-w-80 min-w-56 rounded-md border border-border bg-surface p-3 text-text shadow-overlay">
      {heading && (
        <div className="mb-2 border-b border-border pb-2">
          <p className="text-sm font-semibold text-text">{heading}</p>
          {summaryText && <p className="mt-1 text-xs text-text-secondary">{summaryText}</p>}
        </div>
      )}

      <dl className="flex flex-col gap-1.5">
        {rows.map((item) => {
          const itemColor = item.color || item.fill || item.stroke || CHART_THEME.primary
          const itemName = nameFormatter ? nameFormatter(item.name || item.dataKey, item) : item.name || item.dataKey
          const itemValue = valueFormatter ? valueFormatter(item.value, item) : formatDefaultValue(item.value)

          return (
            <div key={`${item.dataKey}-${itemName}`} className="flex items-center gap-2 text-sm">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: itemColor }} />
              <dt className="min-w-0 flex-1 truncate text-text-secondary">{itemName}</dt>
              <dd className="font-medium text-text tabular-nums">{itemValue}</dd>
            </div>
          )
        })}
      </dl>
    </div>
  )
}
