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
        <div className="text-text-secondary text-xs font-semibold">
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
          <h3 className="text-lg font-semibold text-text">
            Tổng quan dự án
          </h3>
          <p className="text-xs text-text-secondary">
            Phân bố trạng thái — {total} dự án
          </p>
        </div>
        <span className="text-2xl font-normal text-text">{total}</span>
      </div>

      {/* Stacked horizontal bar */}
      <div className="h-3 w-full flex overflow-hidden bg-subtle">
        {statusOrder.map(status => {
          const count = statusMap[status] || 0
          const pct = total > 0 ? (count / total) * 100 : 0
          if (pct <= 0) return null
          return (
            <div
              key={status}
              className="h-full transition-all"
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
              <span className="text-xs font-semibold text-text-secondary">
                {PROJECT_STATUS_LABELS[status] || status}
              </span>
              <span className="text-xs font-semibold text-text tabular-nums">{count}</span>
              <span className="text-xs text-text-secondary tabular-nums">({pct} %)</span>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
