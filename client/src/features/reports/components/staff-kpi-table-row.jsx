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
        isSelected ? 'bg-primary/5' : 'hover:bg-surface-container/50'
      }`}
    >
      <td className="py-5 px-6">
        <div className="flex items-center gap-4">
          <img
            src={row.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(staffName)}&background=191a1a&color=c89f59`}
            alt={staffName}
            className="w-10 h-10 grayscale object-cover"
          />
          <div>
            <div className="flex items-center gap-2">
              <p className="font-bold text-on-surface text-sm group-hover:text-primary transition-colors">
                {staffName}
              </p>
              <span className={`inline-flex items-center gap-1 text-[9px] uppercase tracking-widest font-bold transition-opacity ${
                isSelected ? 'text-primary opacity-100' : 'text-on-surface-variant/45 opacity-0 group-hover:opacity-100'
              }`}>
                <Radar size={10} />
                <span>{isSelected ? 'Đang xem' : 'Xem chi tiết'}</span>
              </span>
            </div>
            <p className="text-[10px] text-on-surface-variant uppercase tracking-widest mt-1">
              {getBranchLabel(row.branch)}
            </p>
          </div>
        </div>
      </td>
      <td className="py-5 px-6 text-center">
        <Badge className="bg-surface-container-highest border-none text-on-surface-variant">
          {getDepartmentLabel(row.department)}
        </Badge>
      </td>
      <td className="py-5 px-6 text-center">
        <p className="text-sm font-black text-on-surface tabular-nums">{row.tasksDone || 0}/{row.totalTasks || 0}</p>
        <p className="text-[9px] uppercase tracking-widest text-on-surface-variant mt-1">Hoàn thành</p>
        {(row.tasksOverdue || 0) > 0 && (
          <Badge variant="error" className="inline-flex items-center gap-1 mt-2 bg-error/10 border-error/10">
            <AlertCircle size={10} /> Trễ {row.tasksOverdue}
          </Badge>
        )}
      </td>
      <td className="py-5 px-6 text-center">
        <p className={`text-3xl font-light tracking-tighter tabular-nums ${scoreMeta.textClass}`}>{kpiScore}</p>
        <p className="text-[9px] uppercase tracking-widest font-bold text-on-surface-variant mt-1">{scoreMeta.label}</p>
      </td>
    </tr>
  )
}
