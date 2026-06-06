import Card from '@/components/ui/Card'
import { CHART_THEME } from '@/components/ui/chart-coordinate'
import { PROJECT_STATUS_LABELS } from '@/lib/constants'

const STATUS_COLORS = {
  PLANNING:    CHART_THEME.axis,
  IN_PROGRESS: CHART_THEME.primary,
  COMPLETED:   CHART_THEME.success,
  CANCELLED:   CHART_THEME.danger,
}

export const ProjectStatusChart = ({ data = [] }) => {
  if (!data || data.length === 0) {
    return (
      <Card className="flex items-center justify-center min-h-[140px]">
        <div className="text-on-surface-variant text-[10px] uppercase font-bold tracking-widest">
          Không có dữ liệu dự án
        </div>
      </Card>
    )
  }

  const total = data.reduce((sum, d) => sum + (d.count || 0), 0)

  // Maintain consistent ordering
  const statusOrder = ['PLANNING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']
  const statusMap = Object.fromEntries(data.map(d => [d.status, d.count || 0]))

  return (
    <Card className="flex flex-col gap-6">
      <div className="flex items-end justify-between">
        <div>
          <h3 className="text-[0.6875rem] uppercase tracking-[0.2em] font-black text-on-surface mb-1">
            Tổng Quan Dự Án
          </h3>
          <p className="text-[10px] text-on-surface-variant uppercase tracking-widest">
            Phân bố trạng thái — {total} dự án
          </p>
        </div>
        <span className="text-3xl font-light tracking-tighter text-on-surface">{total}</span>
      </div>

      {/* Stacked horizontal bar */}
      <div className="h-3 w-full flex overflow-hidden bg-surface-container-highest">
        {statusOrder.map(status => {
          const count = statusMap[status] || 0
          const pct = total > 0 ? (count / total) * 100 : 0
          if (pct <= 0) return null
          return (
            <div
              key={status}
              className="h-full transition-all duration-700"
              style={{
                width: `${pct}%`,
                backgroundColor: STATUS_COLORS[status] || CHART_THEME.neutral,
              }}
              title={`${PROJECT_STATUS_LABELS[status] || status}: ${count}`}
            />
          )
        })}
      </div>

      {/* Legend row — use centralized labels */}
      <div className="flex flex-wrap gap-x-8 gap-y-3">
        {statusOrder.map(status => {
          const count = statusMap[status] || 0
          const pct = total > 0 ? Math.round((count / total) * 100) : 0
          return (
            <div key={status} className="flex items-center gap-2.5">
              <div
                className="w-2 h-2 shrink-0"
                style={{ backgroundColor: STATUS_COLORS[status] || CHART_THEME.neutral }}
              />
              <span className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant">
                {PROJECT_STATUS_LABELS[status] || status}
              </span>
              <span className="text-xs font-bold text-on-surface tabular-nums">{count}</span>
              <span className="text-[10px] text-on-surface-variant tabular-nums">({pct}%)</span>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
