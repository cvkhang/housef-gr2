import Card from '@/components/ui/Card'
import ChartTooltipContent from '@/components/ui/chart-tooltip-content'
import {
  CHART_THEME,
  getChartGridProps,
  getChartLegendProps,
  getChartTooltipProps,
  getChartXAxisProps,
  getChartYAxisProps,
} from '@/components/ui/chart-coordinate'
import { formatCompactVND, formatVND, getVarianceMeta } from '../utils/report-formatters'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Cell,
  Tooltip as RechartsTooltip, ResponsiveContainer, Legend
} from 'recharts'

const BUDGET_LEGEND_PAYLOAD = [
  { value: 'Ngân sách ban đầu', type: 'square', color: '#7D7873' },
  { value: 'Chi phí trong ngân sách', type: 'square', color: CHART_THEME.primary },
  { value: 'Chi phí vượt ngân sách', type: 'square', color: CHART_THEME.danger },
]

export const BudgetWaterfallChart = ({ data = [] }) => {
  const projectsWithBudget = data.filter(project => Number(project.budget) > 0)

  if (projectsWithBudget.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center gap-3 min-h-[200px]">
        <span className="text-on-surface-variant text-[10px] uppercase font-bold tracking-widest">
          Chưa có dự án nào có ngân sách
        </span>
        <span className="text-on-surface-variant text-[10px] opacity-50">
          Cập nhật ngân sách dự án để xem so sánh kế hoạch và thực tế
        </span>
      </Card>
    )
  }

  const chartData = projectsWithBudget.map(project => {
    const budget = Number(project.budget) || 0
    const actualCost = Number(project.actualCost) || 0
    const variance = project.variance != null ? Number(project.variance) : budget - actualCost
    const variancePct = budget > 0 ? (variance / budget) * 100 : 0

    return {
      actualCost,
      budget,
      fullName: project.name,
      isPositive: variance >= 0,
      name: project.name.length > 15 ? `${project.name.substring(0, 15)}...` : project.name,
      variance: Math.round(variance),
      variancePct: Math.round(variancePct * 10) / 10,
    }
  })

  const netVariance = chartData.reduce((sum, item) => sum + item.variance, 0)
  const netVarianceMeta = getVarianceMeta(netVariance)

  return (
    <Card className="flex flex-col gap-8">
      <div className="flex items-end justify-between">
        <div>
          <h3 className="text-[0.6875rem] uppercase tracking-[0.2em] font-black text-on-surface mb-1">
            Ngân Sách: Kế Hoạch và Thực Tế
          </h3>
          <p className="text-[10px] text-on-surface-variant uppercase tracking-widest">
            So sánh ngân sách ban đầu và chi phí sau thi công — {projectsWithBudget.length} dự án
          </p>
        </div>
        <div className="text-right">
          <span className={`text-xl font-light tracking-tighter ${netVarianceMeta.textClass}`}>
            {netVariance >= 0 ? '+' : '-'}{formatCompactVND(Math.abs(netVariance))}
          </span>
          <p className="text-[9px] uppercase tracking-widest font-bold text-on-surface-variant mt-1">
            {netVarianceMeta.label} ròng
          </p>
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            <CartesianGrid {...getChartGridProps()} />
            <XAxis
              dataKey="name"
              {...getChartXAxisProps({ tick: { fontSize: 9 } })}
            />
            <YAxis
              tickFormatter={formatCompactVND}
              {...getChartYAxisProps()}
            />
            <RechartsTooltip
              {...getChartTooltipProps({
                content: (
                  <ChartTooltipContent
                    labelFormatter={(label) => chartData.find(item => item.name === label)?.fullName || label}
                    nameFormatter={(name) => {
                      if (name === 'budget') return 'Ngân sách ban đầu'
                      if (name === 'actualCost') return 'Chi phí sau thi công'
                      return name
                    }}
                    summary={({ payload }) => {
                      const row = payload[0]?.payload
                      if (!row) return ''
                      const varianceMeta = getVarianceMeta(row.variance)
                      return `${varianceMeta.label}: ${formatVND(Math.abs(row.variance))} (${Math.abs(row.variancePct).toFixed(1)}%)`
                    }}
                    valueFormatter={(value) => formatVND(value)}
                  />
                ),
                cursor: { fill: 'rgba(225, 194, 153, 0.04)' },
              })}
            />
            <Legend {...getChartLegendProps({ payload: BUDGET_LEGEND_PAYLOAD })} />
            <Bar dataKey="budget" name="Ngân sách ban đầu" fill="#7D7873" />
            <Bar dataKey="actualCost" name="Chi phí sau thi công" fill={CHART_THEME.primary}>
              {chartData.map((entry) => (
                <Cell
                  key={entry.fullName}
                  fill={entry.isPositive ? CHART_THEME.primary : CHART_THEME.danger}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
