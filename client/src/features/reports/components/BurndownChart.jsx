import Card from '@/components/ui/Card'
import ChartTooltipContent from '@/components/ui/chart-tooltip-content'
import {
  CHART_THEME,
  getChartGridProps,
  getChartTooltipProps,
  getChartXAxisProps,
  getChartYAxisProps,
} from '@/components/ui/chart-coordinate'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceLine
} from 'recharts'


export const BurndownChart = ({ burndownData, isLoading = false }) => {
  if (isLoading) {
    return (
      <Card className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </Card>
    )
  }

  if (!burndownData || !burndownData.data || burndownData.data.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center gap-3 h-64">
        <span className="text-on-surface-variant text-[10px] uppercase font-bold tracking-widest">
          Không đủ dữ liệu burndown
        </span>
        <span className="text-on-surface-variant text-[10px] opacity-50">
          Cần có ngày bắt đầu và kết thúc dự án
        </span>
      </Card>
    )
  }

  const { data, totalTasks } = burndownData
  const today = new Date()
  const todayStr = new Date(today.getTime() - (today.getTimezoneOffset() * 60000)).toISOString().split('T')[0]

  // Format date labels to show DD/MM
  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    const [, m, d] = dateStr.split('-')
    return `${d}/${m}`
  }

  // Show fewer ticks if too many days
  const tickInterval = data.length > 30 ? Math.ceil(data.length / 10) : data.length > 15 ? 2 : 0

  return (
    <Card className="flex flex-col gap-6">
      <div className="flex items-end justify-between">
        <div>
          <h3 className="text-[0.6875rem] uppercase tracking-[0.2em] font-black text-on-surface mb-1">
            Burndown Chart
          </h3>
          <p className="text-[10px] text-on-surface-variant uppercase tracking-widest">
            Lý tưởng và thực tế — {totalTasks} công việc
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-0 border-t-2 border-dashed" style={{ borderColor: CHART_THEME.axis }} />
            <span className="text-[9px] uppercase tracking-widest font-bold text-on-surface-variant">Lý tưởng</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-0.5 bg-primary" />
            <span className="text-[9px] uppercase tracking-widest font-bold text-on-surface-variant">Thực tế</span>
          </div>
        </div>
      </div>

      <div style={{ width: '100%', minWidth: '200px', height: '256px', minHeight: '256px' }}>
        <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={200}>
          <AreaChart data={data} margin={{ top: 30, right: 30, left: -20, bottom: 0 }}>
            <CartesianGrid {...getChartGridProps()} />
            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              interval={tickInterval}
              {...getChartXAxisProps({ tick: { fontSize: 9 } })}
            />
            <YAxis
              domain={[0, totalTasks]}
              {...getChartYAxisProps()}
            />
            <RechartsTooltip
              {...getChartTooltipProps({
                content: (
                  <ChartTooltipContent
                    labelFormatter={formatDate}
                    nameFormatter={(name) => name}
                    valueFormatter={(value) => `${value} việc`}
                  />
                ),
              })}
              labelFormatter={formatDate}
            />
            {/* Today marker */}
            <ReferenceLine
              x={todayStr}
              stroke={CHART_THEME.danger}
              strokeDasharray="4 4"
              strokeWidth={1}
              label={{ value: 'Hôm nay', fontSize: 9, fill: CHART_THEME.danger, position: 'insideTopLeft', offset: 10 }}
            />
            <Area
              type="monotone"
              dataKey="ideal"
              name="Lý tưởng"
              stroke={CHART_THEME.axis}
              strokeDasharray="5 5"
              fill="none"
              strokeWidth={1.5}
            />
            <Area
              type="monotone"
              dataKey="actual"
              name="Thực tế"
              stroke={CHART_THEME.primary}
              fill={CHART_THEME.primarySurface}
              strokeWidth={2}
              connectNulls={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
