import { useState } from 'react'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import { Search } from 'lucide-react'
import ReportTableSortHeader from './report-table-sort-header'
import StaffKpiTableRow from './staff-kpi-table-row'
import {
  getDepartmentLabel,
  KPI_SCORE_DESCRIPTION,
} from '../utils/report-formatters'

const SORT_ACCESSORS = {
  department: row => getDepartmentLabel(row.department),
  kpi: row => Number(row.avgKpi) || 0,
  name: row => row.fullName || row.staffName || '',
  tasks: row => Number(row.totalTasks) || 0,
}

const sortRows = ({ direction, rows, sortKey }) => {
  const accessor = SORT_ACCESSORS[sortKey] || SORT_ACCESSORS.kpi
  const modifier = direction === 'asc' ? 1 : -1

  return [...rows].sort((a, b) => {
    const aValue = accessor(a)
    const bValue = accessor(b)
    if (typeof aValue === 'string') return aValue.localeCompare(bValue, 'vi') * modifier
    return (aValue - bValue) * modifier
  })
}

export const StaffKPITable = ({ data = [], selectedStaffId, onSelectStaff }) => {
  const [query, setQuery] = useState('')
  const [sortState, setSortState] = useState({ key: 'kpi', direction: 'desc' })

  const normalizedQuery = query.trim().toLowerCase()
  const filteredRows = data.filter(row => {
    const staffName = row.fullName || row.staffName || ''
    const department = getDepartmentLabel(row.department)
    return `${staffName} ${department}`.toLowerCase().includes(normalizedQuery)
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
    <Card className="p-0 overflow-hidden bg-surface-container-low">
      <div className="p-6 md:p-8 border-b border-outline-variant/10 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <h3 className="text-[0.6875rem] uppercase tracking-[0.2em] font-black text-on-surface mb-1">
              Hiệu Suất Cá Nhân
            </h3>
            <p className="text-[10px] text-on-surface-variant uppercase tracking-widest">
              {KPI_SCORE_DESCRIPTION}
            </p>
          </div>
          <div className="w-full lg:w-80 pdf-exclude">
            <Input
              icon={Search}
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Tìm nhân sự hoặc phòng ban"
            />
          </div>
        </div>
        <p className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant">
          Hiển thị {sortedRows.length}/{data.length} nhân sự
        </p>
      </div>

      <div className="overflow-x-auto no-scrollbar">
        <table className="w-full min-w-[760px] text-left border-collapse">
          <thead>
            <tr className="bg-surface">
              <ReportTableSortHeader currentKey={sortState.key} direction={sortState.direction} onSort={handleSort} sortKey="name">
                Nhân sự
              </ReportTableSortHeader>
              <ReportTableSortHeader align="center" currentKey={sortState.key} direction={sortState.direction} onSort={handleSort} sortKey="department">
                Phòng ban
              </ReportTableSortHeader>
              <ReportTableSortHeader align="center" currentKey={sortState.key} direction={sortState.direction} onSort={handleSort} sortKey="tasks">
                Công việc
              </ReportTableSortHeader>
              <ReportTableSortHeader align="center" currentKey={sortState.key} direction={sortState.direction} onSort={handleSort} sortKey="kpi">
                Điểm hiệu suất
              </ReportTableSortHeader>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/5">
            {sortedRows.length === 0 ? (
              <tr>
                <td colSpan="4" className="py-12 text-center text-on-surface-variant text-[10px] uppercase font-bold tracking-widest">
                  Không có dữ liệu phù hợp
                </td>
              </tr>
            ) : (
              sortedRows.map((row) => (
                <StaffKpiTableRow
                  key={row.id || row.fullName || row.staffName}
                  isSelected={selectedStaffId === row.id}
                  onSelectStaff={onSelectStaff}
                  row={row}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
