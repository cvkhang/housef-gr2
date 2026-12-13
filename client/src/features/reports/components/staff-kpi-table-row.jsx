import Badge from '@/components/ui/Badge'
import { AlertCircle, Radar } from 'lucide-react'
import {
  getBranchLabel,
  getDepartmentLabel,
  getKpiScoreMeta,
} from '../utils/report-formatters'

export default function StaffKpiTableRow({ isSelected, onSelectStaff, row }) {
  const staffName = row.fullName || row.staffName || 'Chưa đặt tên'
  const kpiScore = Math.round(row.avgKpi || 0)
  const scoreMeta = getKpiScoreMeta(kpiScore)

  return (
    <tr
      onClick={() => onSelectStaff?.(isSelected ? null : row)}
      className={`group transition-colors ${onSelectStaff ? 'cursor-pointer' : ''} ${
 isSelected ? 'bg-brand-soft' : 'hover:bg-subtle'
 }`}
    >
      <td className="py-5 px-6">
        <div className="flex items-center gap-4">
          <img
            src={row.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(staffName)}&background=191a1a&color=c89f59`}
            alt={staffName}
            className="w-10 h-10 object-cover"
          />
          <div>
            <div className="flex items-center gap-2">
              <p className="font-semibold text-text text-sm group-hover:text-brand-text transition-colors">
                {staffName}
              </p>
              <span className={`inline-flex items-center gap-1 text-xs font-semibold transition-opacity ${
 isSelected ? 'text-brand-text opacity-100' : 'text-text-secondary opacity-0 group-hover:opacity-100'
 }`}>
                <Radar size={10} />
                <span>{isSelected ? 'Đang xem' : 'Xem chi tiết'}</span>
              </span>
            </div>
            <p className="text-xs text-text-secondary mt-1">
              {getBranchLabel(row.branch)}
            </p>
          </div>
        </div>
      </td>
      <td className="py-5 px-6 text-center">
        <Badge className="bg-subtle border-none text-text-secondary">
          {getDepartmentLabel(row.department)}
        </Badge>
      </td>
      <td className="py-5 px-6 text-center">
        <p className="text-sm font-semibold text-text tabular-nums">{row.tasksDone || 0}/{row.totalTasks || 0}</p>
        <p className="text-xs text-text-secondary mt-1">Hoàn thành</p>
        {(row.tasksOverdue || 0) > 0 && (
          <Badge variant="error" className="inline-flex items-center gap-1 mt-2 bg-danger-soft border-danger">
            <AlertCircle size={10} /> Trễ {row.tasksOverdue}
          </Badge>
        )}
      </td>
      <td className="py-5 px-6 text-center">
        <p className={`text-2xl font-normal tabular-nums ${scoreMeta.textClass}`}>{kpiScore}</p>
        <p className="text-xs font-semibold text-text-secondary mt-1">{scoreMeta.label}</p>
      </td>
    </tr>
  )
}
