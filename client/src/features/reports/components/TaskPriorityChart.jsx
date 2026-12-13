import Card from '@/components/ui/Card'
import ChartTooltipContent from '@/components/ui/chart-tooltip-content'
import { CHART_THEME, getChartTooltipProps } from '@/components/ui/chart-coordinate'
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  Tooltip as RechartsTooltip
} from 'recharts'

const PRIORITY_CONFIG = {
  URGENT: { label: 'Khẩn cấp', color: CHART_THEME.danger },
  HIGH:   { label: 'Cao', color: CHART_THEME.orange },
  MEDIUM: { label: 'Trung bình', color: CHART_THEME.warning },
  LOW:    { label: 'Thấp', color: CHART_THEME.blue },
}


export const TaskPriorityChart = ({ data = [] }) => {
  if (!data || data.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center gap-4 min-h-[240px]">
        <div className="text-text-secondary text-xs font-semibold">
          Không có dữ liệu phân bổ ưu tiên
        </div>
      </Card>
    )
  }

  const priorityOrder = ['URGENT', 'HIGH', 'MEDIUM', 'LOW']
  const dataMap = Object.fromEntries(data.map(d => [d.priority, d.count || 0]))
  
  const chartData = priorityOrder
    .filter(p => dataMap[p] > 0)
    .map(p => ({
      name: PRIORITY_CONFIG[p]?.label || p,
      value: dataMap[p],
      color: PRIORITY_CONFIG[p]?.color || CHART_THEME.neutral,
    }))

  const total = chartData.reduce((sum, d) => sum + d.value, 0)

  return (
    <Card className="flex flex-col gap-8">
      <div>
        <h3 className="text-lg font-semibold text-text">
          Phân bổ theo độ ưu tiên
        </h3>
        <p className="text-xs text-text-secondary">
          Công việc đang hoạt động theo mức ưu tiên
        </p>
      </div>

      <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
        {/* Donut Chart */}
        <div className="h-52 w-52 shrink-0 relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={85}
                paddingAngle={2}
                dataKey="value"
                stroke="none"
              >
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <RechartsTooltip
                {...getChartTooltipProps({
                  content: (
                    <ChartTooltipContent
                      title="Phân bổ ưu tiên"
                      valueFormatter={(value) => `${value} việc`}
                    />
                  ),
                  wrapperStyle: { zIndex: 30 },
                })}
              />
            </PieChart>
          </ResponsiveContainer>
          {/* Center label */}
          <div className="absolute inset-0 z-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-2xl font-normal text-text">{total}</span>
            <span className="text-xs font-semibold text-text-secondary mt-1">
              Tổng việc
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className="w-full space-y-4 sm:flex-1">
          {chartData.map((d, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 shrink-0" style={{ backgroundColor: d.color }} />
                <span className="text-xs font-semibold text-text-secondary">
                  {d.name}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-text tabular-nums">{d.value}</span>
                <span className="text-xs text-text-secondary font-semibold tabular-nums w-12 text-right">
                  {total > 0 ? Math.round((d.value / total) * 100) : 0} %
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
