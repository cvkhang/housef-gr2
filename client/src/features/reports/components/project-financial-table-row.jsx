import Badge from '@/components/ui/Badge'
import { AlertTriangle, TrendingDown, TrendingUp } from 'lucide-react'
import {
  formatVND,
  getBranchLabel,
  getProjectStatusLabel,
  getProjectTypeLabel,
  getVarianceMeta,
} from '../utils/report-formatters'

export default function ProjectFinancialTableRow({ row }) {
  const budget = Number(row.budget) || 0
  const actualCost = Number(row.actualCost) || 0
  const variance = row.variance != null ? Number(row.variance) : budget - actualCost
  const variancePercent = budget > 0 ? (Math.abs(variance) / budget) * 100 : 0
  const hasBudget = budget > 0
  const varianceMeta = getVarianceMeta(variance)

  return (
    <tr className="hover:bg-surface-container/50 transition-colors group">
      <td className="py-5 px-6">
        <div className="font-bold text-on-surface text-sm mb-2 group-hover:text-primary transition-colors">
          {row.name || row.projectName}
        </div>
        <p className="text-[10px] uppercase tracking-widest text-on-surface-variant">
          {getBranchLabel(row.branch)} / {getProjectTypeLabel(row.type)}
        </p>
      </td>
      <td className="py-5 px-6 text-center">
        <Badge className="bg-surface-container-highest border-none text-on-surface-variant">
          {getProjectStatusLabel(row.status)}
        </Badge>
      </td>
      <td className="py-5 px-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-on-surface">{Math.round(row.progress || 0)}%</span>
            <span className="text-[10px] text-on-surface-variant font-bold">{row.tasksDone || 0}/{row.totalTasks || 0} việc</span>
          </div>
          <div className="w-full bg-surface-container-high h-1 overflow-hidden relative">
            <div
              className="bg-primary h-1 absolute left-0 top-0 transition-all duration-1000"
              style={{ width: `${Math.max(row.progress || 0, 2)}%` }}
            />
          </div>
        </div>
      </td>
      <td className="py-5 px-6 text-right font-medium text-sm text-on-surface-variant">
        {hasBudget ? formatVND(budget) : <span className="text-[10px] uppercase tracking-widest">Chưa cập nhật</span>}
      </td>
      <td className="py-5 px-6 text-right font-bold text-sm text-on-surface">
        {hasBudget ? formatVND(actualCost) : '—'}
      </td>
      <td className="py-5 px-6 text-right">
        {hasBudget ? (
          <>
            <div className={`flex items-center justify-end gap-2 text-sm font-bold ${varianceMeta.textClass}`}>
              {variance >= 0 ? <TrendingDown size={14} /> : <TrendingUp size={14} />}
              {formatVND(Math.abs(variance))}
            </div>
            <div className="text-[10px] uppercase font-bold tracking-widest mt-1 text-on-surface-variant text-right">
              {varianceMeta.label} ({variancePercent.toFixed(1)}%)
            </div>
            {variance < 0 && variancePercent > 10 && (
              <div className="flex justify-end mt-2 text-error">
                <AlertTriangle size={14} />
              </div>
            )}
          </>
        ) : (
          <span className="text-[10px] text-on-surface-variant uppercase tracking-widest">—</span>
        )}
      </td>
    </tr>
  )
}
