import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import apiClient from '@/lib/apiClient'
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
import { DEPARTMENT_LABELS, BRANCH_LABELS } from '@/lib/constants'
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
  { value: 3, label: '3 tháng' },
  { value: 6, label: '6 tháng' },
  { value: 12, label: '1 năm' },
]


export const KPITrendChart = () => {
  const [months, setMonths] = useState(6)
  const [branch, setBranch] = useState('ALL')

  const { data: trendData, isLoading } = useQuery({
    queryKey: ['kpi-trend', months, branch],
    queryFn: async () => {
      const params = new URLSearchParams({ months, branch })
      const res = await apiClient.get(`/reports/kpi/trend?${params}`)
      return res.data.data
    }
  })

  // Detect available departments from data
  const departments = trendData && trendData.length > 0
    ? [...new Set(trendData.flatMap(d => Object.keys(d).filter(k => k !== 'period')))]
    : []

  return (
    <Card className="flex flex-col gap-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h3 className="text-[0.6875rem] uppercase tracking-[0.2em] font-black text-on-surface mb-1">
            Xu Hướng KPI
          </h3>
          <p className="text-[10px] text-on-surface-variant uppercase tracking-widest">
            Điểm KPI trung bình theo bộ phận — {months} tháng gần nhất
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 pdf-exclude">
          {/* Month filter */}
          <div className="flex bg-surface-container-high overflow-hidden">
            {MONTH_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => setMonths(opt.value)}
                className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${
                  months === opt.value
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Branch filter */}
          <select
            value={branch}
            onChange={e => setBranch(e.target.value)}
            className="bg-surface-container-high text-[10px] font-bold uppercase tracking-widest px-4 py-2 text-on-surface-variant outline-none border-none appearance-none cursor-pointer"
          >
            <option value="ALL">Tất cả chi nhánh</option>
            {Object.entries(BRANCH_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="h-72 w-full">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : !trendData || trendData.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <span className="text-on-surface-variant text-[10px] uppercase font-bold tracking-widest">
              Chưa đủ dữ liệu để hiển thị xu hướng
            </span>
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
