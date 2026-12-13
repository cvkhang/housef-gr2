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
    <tr className="hover:bg-subtle transition-colors group">
      <td className="py-5 px-6">
        <div className="font-semibold text-text text-sm mb-2 group-hover:text-brand-text transition-colors">
          {row.name || row.projectName}
        </div>
        <p className="text-xs text-text-secondary">
          {getBranchLabel(row.branch)} / {getProjectTypeLabel(row.type)}
        </p>
      </td>
      <td className="py-5 px-6 text-center">
        <Badge className="bg-subtle border-none text-text-secondary">
          {getProjectStatusLabel(row.status)}
        </Badge>
      </td>
      <td className="py-5 px-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-text">{Math.round(row.progress || 0)}%</span>
            <span className="text-xs text-text-secondary font-semibold">{row.tasksDone || 0}/{row.totalTasks || 0} việc</span>
          </div>
          <div className="w-full bg-subtle h-1 overflow-hidden relative">
            <div
              className="bg-brand h-1 absolute left-0 top-0 transition-all duration-1000"
              style={{ width: `${Math.max(row.progress || 0, 2)}%` }}
            />
          </div>
        </div>
      </td>
      <td className="py-5 px-6 text-right font-medium text-sm text-text-secondary">
        {hasBudget ? formatVND(budget) : <span className="text-xs">Chưa cập nhật</span>}
      </td>
      <td className="py-5 px-6 text-right font-semibold text-sm text-text">
        {hasBudget ? formatVND(actualCost) : '—'}
      </td>
      <td className="py-5 px-6 text-right">
        {hasBudget ? (
          <>
            <div className={`flex items-center justify-end gap-2 text-sm font-semibold ${varianceMeta.textClass}`}>
              {variance >= 0 ? <TrendingDown size={14} /> : <TrendingUp size={14} />}
              {formatVND(Math.abs(variance))}
            </div>
            <div className="text-xs font-semibold mt-1 text-text-secondary text-right">
              {varianceMeta.label} ({variancePercent.toFixed(1)}%)
            </div>
            {variance < 0 && variancePercent > 10 && (
              <div className="flex justify-end mt-2 text-danger">
                <AlertTriangle size={14} />
              </div>
            )}
          </>
        ) : (
          <span className="text-xs text-text-secondary">—</span>
        )}
      </td>
    </tr>
  )
}
