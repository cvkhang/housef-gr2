import { useState } from 'react'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import { Search } from 'lucide-react'
import ProjectFinancialTableRow from './project-financial-table-row'
import ReportTableSortHeader from './report-table-sort-header'
import {
  getBranchLabel,
  getProjectStatusLabel,
  getProjectTypeLabel,
} from '../utils/report-formatters'

const SORT_ACCESSORS = {
  actualCost: row => Number(row.actualCost) || 0,
  budget: row => Number(row.budget) || 0,
  name: row => row.name || row.projectName || '',
  progress: row => Number(row.progress) || 0,
  status: row => getProjectStatusLabel(row.status),
  variance: row => Number(row.variance) || 0,
}

const sortRows = ({ direction, rows, sortKey }) => {
  const accessor = SORT_ACCESSORS[sortKey] || SORT_ACCESSORS.name
  const modifier = direction === 'asc' ? 1 : -1

  return [...rows].sort((a, b) => {
    const aValue = accessor(a)
    const bValue = accessor(b)
    if (typeof aValue === 'string') return aValue.localeCompare(bValue, 'vi') * modifier
    return (aValue - bValue) * modifier
  })
}

export const ProjectFinancialsTable = ({ data = [] }) => {
  const [query, setQuery] = useState('')
  const [sortState, setSortState] = useState({ key: 'progress', direction: 'desc' })

  const normalizedQuery = query.trim().toLowerCase()
  const filteredRows = data.filter(row => {
    const searchableText = [
      row.name || row.projectName || '',
      getProjectStatusLabel(row.status),
      getProjectTypeLabel(row.type),
      getBranchLabel(row.branch),
    ].join(' ')

    return searchableText.toLowerCase().includes(normalizedQuery)
  })
  const sortedRows = sortRows({
    direction: sortState.direction,
    rows: filteredRows,
    sortKey: sortState.key,
  })

  const handleSort = (key) => {
    setSortState(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc',
    }))
  }

  return (
    <Card className="p-0 overflow-hidden bg-surface-container-low animate-in fade-in slide-in-from-bottom-6 duration-1000">
      <div className="p-6 md:p-8 border-b border-outline-variant/10 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <h3 className="text-[0.6875rem] uppercase tracking-[0.2em] font-black text-on-surface mb-1">
              Tài Chính Dự Án
            </h3>
            <p className="text-[10px] text-on-surface-variant uppercase tracking-widest">
              Tiến độ thi công, ngân sách dự kiến và chi phí thực tế
            </p>
          </div>
          <div className="w-full lg:w-80">
            <Input
              icon={Search}
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Tìm dự án, trạng thái hoặc chi nhánh"
            />
          </div>
        </div>
        <p className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant">
          Hiển thị {sortedRows.length}/{data.length} dự án
        </p>
      </div>
      
      <div className="overflow-x-auto no-scrollbar">
        <table className="w-full min-w-[1040px] text-left border-collapse">
          <thead>
            <tr className="bg-surface">
              <ReportTableSortHeader currentKey={sortState.key} direction={sortState.direction} onSort={handleSort} sortKey="name">
                Dự án
              </ReportTableSortHeader>
              <ReportTableSortHeader align="center" currentKey={sortState.key} direction={sortState.direction} onSort={handleSort} sortKey="status">
                Trạng thái
              </ReportTableSortHeader>
              <ReportTableSortHeader align="center" currentKey={sortState.key} direction={sortState.direction} onSort={handleSort} sortKey="progress">
                Tiến độ
              </ReportTableSortHeader>
              <ReportTableSortHeader align="right" currentKey={sortState.key} direction={sortState.direction} onSort={handleSort} sortKey="budget">
                Ngân sách dự kiến
              </ReportTableSortHeader>
              <ReportTableSortHeader align="right" currentKey={sortState.key} direction={sortState.direction} onSort={handleSort} sortKey="actualCost">
                Chi phí thực tế
              </ReportTableSortHeader>
              <ReportTableSortHeader align="right" currentKey={sortState.key} direction={sortState.direction} onSort={handleSort} sortKey="variance">
                Chênh lệch
              </ReportTableSortHeader>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/5">
            {sortedRows.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-12 text-center text-on-surface-variant text-[10px] uppercase font-bold tracking-widest">
                  Không có dữ liệu phù hợp
                </td>
              </tr>
            ) : (
              sortedRows.map((row) => (
                <ProjectFinancialTableRow key={row.id || row.name} row={row} />
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
