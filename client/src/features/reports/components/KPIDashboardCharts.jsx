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
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart as RePieChart, Pie, Cell } from 'recharts'
import { DEPARTMENT_LABELS } from '@/lib/constants'

// Housef Palette
const COLORS = [
  CHART_THEME.primary,
  CHART_THEME.primaryContainer,
  CHART_THEME.axis,
  CHART_THEME.neutral,
  CHART_THEME.textMuted,
]

export const KPIDashboardCharts = ({ data }) => {
  const { departmentMetrics } = data;

  const deptData = departmentMetrics.map(d => ({
    name: DEPARTMENT_LABELS[d.department] || d.department || 'Khác',
    'Hoàn thành': d.tasksDone || 0,
    'Tổng việc': d.totalTasks || 0,
    'Điểm chất lượng': d.avgQuality || 0
  }));

  const pieData = departmentMetrics.map(d => ({
    name: DEPARTMENT_LABELS[d.department] || d.department || 'Khác',
    value: d.tasksDone || 0
  })).filter(d => d.value > 0);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
      <Card className="flex flex-col gap-8">
        <div>
          <h3 className="text-[0.6875rem] uppercase tracking-[0.2em] font-black text-on-surface mb-1">Khối Lượng Theo Bộ Phận</h3>
          <p className="text-[10px] text-on-surface-variant uppercase tracking-widest">So sánh tổng việc & tỷ lệ hoàn thành</p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={deptData}
              margin={{ top: 20, right: 0, left: -20, bottom: 0 }}
            >
              <CartesianGrid {...getChartGridProps()} />
              <XAxis dataKey="name" {...getChartXAxisProps({ tick: { textTransform: 'uppercase' } })} />
              <YAxis {...getChartYAxisProps()} />
              <RechartsTooltip 
                {...getChartTooltipProps({
                  content: (
                    <ChartTooltipContent
                      nameFormatter={(name) => name}
                      valueFormatter={(value) => `${value} việc`}
                    />
                  ),
                })}
              />
              <Legend 
                {...getChartLegendProps({ wrapperStyle: { paddingTop: '20px' } })} 
                formatter={(value, entry) => <span style={{ color: entry.color }}>{value}</span>}
              />
              <Bar dataKey="Hoàn thành" fill={CHART_THEME.primary} radius={[0, 0, 0, 0]} />
              <Bar dataKey="Tổng việc" fill={CHART_THEME.axis} radius={[0, 0, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="flex flex-col gap-8">
        <div>
          <h3 className="text-[0.6875rem] uppercase tracking-[0.2em] font-black text-on-surface mb-1">Tỷ Trọng Năng Suất</h3>
          <p className="text-[10px] text-on-surface-variant uppercase tracking-widest">Đóng góp công việc theo khối kiến trúc</p>
        </div>
        <div className="h-72 w-full flex items-center justify-center">
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip
                  {...getChartTooltipProps({
                    content: (
                      <ChartTooltipContent
                        title="Tỷ trọng năng suất"
                        valueFormatter={(value) => `${value} việc`}
                      />
                    ),
                  })}
                />
              </RePieChart>
            </ResponsiveContainer>
          ) : (
             <div className="text-on-surface-variant text-[10px] uppercase font-bold tracking-widest">Không có dữ liệu hoàn thành</div>
          )}
        </div>
      </Card>
    </div>
  )
}
