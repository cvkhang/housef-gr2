import Card from '@/components/ui/Card'
import ChartTooltipContent from '@/components/ui/chart-tooltip-content'
import {
  CHART_THEME,
  getChartLegendProps,
  getChartPolarAngleAxisProps,
  getChartPolarGridProps,
  getChartPolarRadiusAxisProps,
  getChartTooltipProps,
} from '@/components/ui/chart-coordinate'
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Radar, ResponsiveContainer, Tooltip as RechartsTooltip, Legend
} from 'recharts'

const CHART_GOLD_DIM = 'rgba(225, 194, 153, 0.18)'
const CHART_COMPARE_DIM = 'rgba(84, 95, 116, 0.15)'

const CRITERIA_LABELS = {
  quality: 'Chất lượng thi công',
  timeliness: 'Tỷ lệ đúng hạn',
  passRate: 'Đạt lần đầu',
  evidence: 'Chất lượng hồ sơ',
  completion: 'Tỷ lệ hoàn thành',
}

const AXIS_LABELS = {
  quality: 'Chất lượng',
  timeliness: 'Đúng hạn',
  passRate: 'Lần đầu đạt',
  evidence: 'Hồ sơ',
  completion: 'Hoàn thành',
}

export const RadarKPIChart = ({ data, label = '', compareData = null, compareLabel = '' }) => {
  if (!data) return null

  // Transform to Recharts format
  const chartData = Object.keys(AXIS_LABELS).map(key => ({
    subject: AXIS_LABELS[key],
    value: data[key] || 0,
    ...(compareData ? { compare: compareData[key] || 0 } : {}),
    fullMark: 100,
  }))

  return (
    <Card className="flex flex-col gap-6">
      <div>
        <h3 className="text-[0.6875rem] uppercase tracking-[0.2em] font-black text-on-surface mb-1">
          Phân Tích Đa Chiều
        </h3>
        <p className="text-[10px] text-on-surface-variant uppercase tracking-widest">
          {label ? `${label} — ` : ''}5 tiêu chí KPI (thang 100)
        </p>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
            <PolarGrid {...getChartPolarGridProps()} />
            <PolarAngleAxis
              dataKey="subject"
              {...getChartPolarAngleAxisProps()}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 100]}
              {...getChartPolarRadiusAxisProps()}
            />
            <Radar
              name={label || 'KPI'}
              dataKey="value"
              stroke={CHART_THEME.primary}
              fill={CHART_GOLD_DIM}
              fillOpacity={1}
              strokeWidth={2}
              dot={{ r: 3, fill: CHART_THEME.primary, stroke: CHART_THEME.primary }}
            />
            {compareData && (
              <Radar
                name={compareLabel || 'So sánh'}
                dataKey="compare"
                stroke={CHART_THEME.compare}
                fill={CHART_COMPARE_DIM}
                fillOpacity={1}
                strokeWidth={2}
                dot={{ r: 3, fill: CHART_THEME.compare, stroke: CHART_THEME.compare }}
              />
            )}
            <RechartsTooltip
              {...getChartTooltipProps({
                content: (
                  <ChartTooltipContent
                    nameFormatter={(name) => name}
                    valueFormatter={(value) => `${Math.round(value)}/100`}
                  />
                ),
              })}
            />
            {compareData && (
              <Legend {...getChartLegendProps()} />
            )}
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Breakdown rows — full Vietnamese labels */}
      <div className="space-y-3 pt-2 border-t border-outline-variant/10">
        {Object.keys(CRITERIA_LABELS).map(key => {
          const val = data[key] || 0
          const color = val >= 80 ? 'text-success' : val >= 60 ? 'text-warning' : 'text-danger'
          const barColor = val >= 80 ? 'bg-success' : val >= 60 ? 'bg-warning' : 'bg-danger'

          return (
            <div key={key} className="flex items-center gap-4">
              <span className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant w-32 shrink-0">
                {CRITERIA_LABELS[key]}
              </span>
              <div className="flex-1 h-1 bg-surface-container-highest overflow-hidden">
                <div
                  className={`h-full ${barColor} transition-all duration-700`}
                  style={{ width: `${val}%` }}
                />
              </div>
              <span className={`text-xs font-bold tabular-nums w-10 text-right ${color}`}>
                {Math.round(val)}
              </span>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
