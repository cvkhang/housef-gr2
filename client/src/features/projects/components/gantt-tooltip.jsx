import ChartTooltipContent from '@/components/ui/chart-tooltip-content'
import { TASK_STATUS_LABELS } from '@/lib/constants'

const formatDate = (date) => {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('vi-VN')
}

export default function GanttTooltip({ statusStyle, task, x, y }) {
  if (!task) return null

  const statusColor = statusStyle[task.status]?.bg
  const payload = [
    {
      color: statusColor,
      dataKey: 'status',
      name: 'Trạng thái',
      value: TASK_STATUS_LABELS[task.status] || task.status,
    },
    {
      dataKey: 'assignee',
      name: 'Phụ trách',
      value: task.assignee?.fullName || 'Chưa giao',
    },
    {
      dataKey: 'dueDate',
      name: 'Hạn chót',
      value: formatDate(task.dueDate),
    },
  ]

  return (
    <div
      className="fixed z-[9999] pointer-events-none"
      style={{
        top: y + 16,
        left: x + 16 > window.innerWidth - 320 ? x - 320 : x + 16,
      }}
    >
      <ChartTooltipContent
        active
        payload={payload}
        title={task.title}
        valueFormatter={(value) => value}
      />
    </div>
  )
}
