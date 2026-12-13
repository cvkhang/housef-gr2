import { useState } from 'react'
import { Search, Users } from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import Input from '@/components/ui/Input'
import Table from '@/components/ui/Table'
import { getBranchLabel, getDepartmentLabel, getKpiScoreMeta, KPI_SCORE_DESCRIPTION } from '../utils/report-formatters'

const staffName = (row) => row.fullName || row.staffName || 'Chưa đặt tên'

const SORT_ACCESSORS = {
  name: (row) => staffName(row),
  department: (row) => getDepartmentLabel(row.department),
  tasks: (row) => Number(row.totalTasks) || 0,
  kpi: (row) => Number(row.avgKpi) || 0,
}

const sortRows = (rows, sort) => {
  const accessor = SORT_ACCESSORS[sort.key] ?? SORT_ACCESSORS.kpi
  const modifier = sort.direction === 'asc' ? 1 : -1
  return [...rows].sort((a, b) => {
    const x = accessor(a)
    const y = accessor(b)
    return (typeof x === 'string' ? x.localeCompare(y, 'vi') : x - y) * modifier
  })
}

function KpiScore({ row }) {
  const score = Math.round(row.avgKpi || 0)
  const meta = getKpiScoreMeta(score)
  return (
    <span className="tabular-nums">
      <span className={`font-semibold ${meta.textClass}`}>{score}</span>
      <span className="ml-2 text-text-secondary">{meta.label}</span>
    </span>
  )
}

export const StaffKPITable = ({ data = [], selectedStaffId, onSelectStaff }) => {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ key: 'kpi', direction: 'desc' })

  const keyword = query.trim().toLowerCase()
  const rows = sortRows(
    data.filter((row) => `${staffName(row)} ${getDepartmentLabel(row.department)}`.toLowerCase().includes(keyword)),
    sort,
  )

  const columns = [
    {
      key: 'name',
      header: 'Nhân viên',
      sortable: true,
      render: (row) => (
        <div className="flex min-w-0 items-center gap-3 py-2">
          <Avatar name={staffName(row)} src={row.avatarUrl} />
          <div className="min-w-0">
            <p className={`truncate font-medium ${selectedStaffId === row.id ? 'text-brand-text' : 'text-text'}`}>{staffName(row)}</p>
            {row.branch && <p className="truncate text-xs text-text-secondary">{getBranchLabel(row.branch)}</p>}
          </div>
        </div>
      ),
    },
    { key: 'department', header: 'Phòng ban', width: 'w-36', sortable: true, render: (row) => getDepartmentLabel(row.department) },
    {
      key: 'tasks',
      header: 'Hoàn thành',
      width: 'w-36',
      numeric: true,
      sortable: true,
      render: (row) => (
        <span>
          {row.tasksDone || 0}/{row.totalTasks || 0}
          {(row.tasksOverdue || 0) > 0 && <span className="ml-2 text-danger">trễ {row.tasksOverdue}</span>}
        </span>
      ),
    },
    { key: 'kpi', header: 'Điểm hiệu suất', width: 'w-44', numeric: true, sortable: true, render: (row) => <KpiScore row={row} /> },
  ]

  return (
    <section>
      <div className="mb-3 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-text">Hiệu suất cá nhân</h3>
          <p className="text-sm text-text-secondary">{KPI_SCORE_DESCRIPTION} Chọn một người để xem biểu đồ chi tiết.</p>
        </div>
        <Input
          className="pdf-exclude md:w-72"
          type="search"
          aria-label="Tìm nhân viên"
          icon={Search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm nhân viên hoặc phòng ban…"
        />
      </div>
      <Table
        caption="Hiệu suất cá nhân"
        columns={columns}
        data={rows}
        rowKey={(row) => row.id ?? staffName(row)}
        sort={sort}
        onSortChange={setSort}
        onRowClick={onSelectStaff ? (row) => onSelectStaff(selectedStaffId === row.id ? null : row) : undefined}
        empty={{ icon: Users, title: 'Không có nhân viên phù hợp', description: 'Đổi từ khoá tìm kiếm hoặc bộ lọc phía trên.' }}
        mobileItem={(row) => (
          <div className="flex items-center gap-3">
            <Avatar name={staffName(row)} src={row.avatarUrl} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-text">{staffName(row)}</p>
              <p className="truncate text-sm text-text-secondary">{getDepartmentLabel(row.department)}</p>
            </div>
            <KpiScore row={row} />
          </div>
        )}
      />
    </section>
  )
}
