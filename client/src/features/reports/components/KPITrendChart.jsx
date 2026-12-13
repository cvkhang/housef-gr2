import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Card from '@/components/ui/Card'
import Select from '@/components/ui/Select'
import Skeleton from '@/components/ui/Skeleton'
import ChartTooltipContent from '@/components/ui/chart-tooltip-content'
import {
  CHART_THEME,
  getChartGridProps,
  getChartLegendProps,
  getChartTooltipProps,
  getChartXAxisProps,
  getChartYAxisProps,
} from '@/components/ui/chart-coordinate'
import { DEPARTMENT_LABELS } from '@/lib/constants'
import { fetchKpiTrend } from '../api/reportApi'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, Legend, ResponsiveContainer
} from 'recharts'

const DEPT_COLORS = {
  DESIGN: CHART_THEME.primary,
  TECHNICAL: CHART_THEME.compare,
  CONSTRUCTION: CHART_THEME.axis,
  OTHER: CHART_THEME.neutral,
}

const MONTH_OPTIONS = [
  { value: '3', label: '3 tháng' },
  { value: '6', label: '6 tháng' },
  { value: '12', label: '12 tháng' },
]

export const KPITrendChart = ({ branch = 'ALL' }) => {
  const [months, setMonths] = useState('6')

  const { data: trendData, isLoading } = useQuery({
    queryKey: ['reports', 'kpi-trend', { months, branch }],
    queryFn: () => fetchKpiTrend({ months, branch }),
  })

  const departments = [...new Set((trendData ?? []).flatMap((d) => Object.keys(d).filter((k) => k !== 'period')))]

  return (
    <Card className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-text">Xu hướng KPI</h3>
          <p className="text-sm text-text-secondary">Điểm KPI trung bình theo phòng ban, {months} tháng gần nhất.</p>
        </div>
        <Select
          label="Khoảng thời gian"
          className="pdf-exclude md:w-40"
          value={months}
          onChange={(e) => setMonths(e.target.value)}
          options={MONTH_OPTIONS}
        />
      </div>

      <div className="h-72 w-full">
        {isLoading ? (
          <Skeleton className="h-full w-full" />
        ) : !trendData || trendData.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <span className="text-sm text-text-secondary">Chưa đủ dữ liệu để vẽ xu hướng.</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid {...getChartGridProps()} />
              <XAxis
                dataKey="period"
                {...getChartXAxisProps()}
              />
              <YAxis
                domain={[0, 100]}
                {...getChartYAxisProps()}
              />
              <RechartsTooltip
                {...getChartTooltipProps({
                  content: (
                    <ChartTooltipContent
                      nameFormatter={(name) => DEPARTMENT_LABELS[name] || name}
                      valueFormatter={(value) => `${value}/100`}
                    />
                  ),
                })}
              />
              <Legend {...getChartLegendProps()} />
              {departments.map(dept => (
                <Line
                  key={dept}
                  type="monotone"
                  dataKey={dept}
                  name={DEPARTMENT_LABELS[dept] || dept}
                  stroke={DEPT_COLORS[dept] || CHART_THEME.neutral}
                  strokeWidth={2}
                  dot={{ r: 3, fill: DEPT_COLORS[dept] || CHART_THEME.neutral, stroke: CHART_THEME.surfaceLow, strokeWidth: 1 }}
                  connectNulls
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  )
}
