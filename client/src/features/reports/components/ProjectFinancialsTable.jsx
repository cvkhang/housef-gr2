import { useState } from 'react'
import { FolderOpen, Search } from 'lucide-react'
import Input from '@/components/ui/Input'
import ProgressBar from '@/components/ui/ProgressBar'
import StatusBadge from '@/components/ui/StatusBadge'
import Table from '@/components/ui/Table'
import { PROJECT_STATUS_TONES } from '@/lib/constants'
import { formatMoney } from '@/lib/format'
import { getBranchLabel, getProjectStatusLabel, getProjectTypeLabel } from '../utils/report-formatters'

const projectName = (row) => row.name || row.projectName || ''
const budgetOf = (row) => Number(row.budget) || 0
const costOf = (row) => Number(row.actualCost) || 0
const varianceOf = (row) => (row.variance != null ? Number(row.variance) : budgetOf(row) - costOf(row))

const SORT_ACCESSORS = {
  name: projectName,
  status: (row) => getProjectStatusLabel(row.status),
  progress: (row) => Number(row.progress) || 0,
  budget: budgetOf,
  actualCost: costOf,
  variance: varianceOf,
}

const sortRows = (rows, sort) => {
  const accessor = SORT_ACCESSORS[sort.key] ?? SORT_ACCESSORS.name
  const modifier = sort.direction === 'asc' ? 1 : -1
  return [...rows].sort((a, b) => {
    const x = accessor(a)
    const y = accessor(b)
    return (typeof x === 'string' ? x.localeCompare(y, 'vi') : x - y) * modifier
  })
}

function Variance({ row }) {
  const budget = budgetOf(row)
  if (budget <= 0) return <span className="text-text-secondary">—</span>
  const variance = varianceOf(row)
  const percent = ((Math.abs(variance) / budget) * 100).toFixed(1).replace('.', ',')
  return (
    <span className={variance >= 0 ? 'text-success' : 'text-danger'} title={variance >= 0 ? 'Còn trong ngân sách' : 'Vượt ngân sách'}>
      {variance >= 0 ? '' : '−'}
      {formatMoney(Math.abs(variance))}
      <span className="ml-1 text-text-secondary">({percent} %)</span>
    </span>
  )
}

export const ProjectFinancialsTable = ({ data = [] }) => {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ key: 'progress', direction: 'desc' })

  const keyword = query.trim().toLowerCase()
  const rows = sortRows(
    data.filter((row) =>
      [projectName(row), getProjectStatusLabel(row.status), getProjectTypeLabel(row.type), getBranchLabel(row.branch)]
        .join(' ')
        .toLowerCase()
        .includes(keyword),
    ),
    sort,
  )

  const columns = [
    {
      key: 'name',
      header: 'Dự án',
      sortable: true,
      render: (row) => (
        <div className="min-w-0 py-2">
          <p className="truncate font-medium text-text">{projectName(row)}</p>
          <p className="truncate text-xs text-text-secondary">
            {[getBranchLabel(row.branch), getProjectTypeLabel(row.type)].filter(Boolean).join(' · ')}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Trạng thái',
      width: 'w-36',
      sortable: true,
      render: (row) => <StatusBadge tone={PROJECT_STATUS_TONES[row.status]}>{getProjectStatusLabel(row.status)}</StatusBadge>,
    },
    {
      key: 'progress',
      header: 'Tiến độ',
      width: 'w-44',
      sortable: true,
      render: (row) => (
        <div title={`${row.tasksDone || 0}/${row.totalTasks || 0} việc`}>
          <ProgressBar value={Math.round(row.progress || 0)} />
        </div>
      ),
    },
    {
      key: 'budget',
      header: 'Ngân sách',
      width: 'w-40',
      numeric: true,
      sortable: true,
      render: (row) => (budgetOf(row) > 0 ? formatMoney(budgetOf(row)) : <span className="text-text-secondary">Chưa có</span>),
    },
    {
      key: 'actualCost',
      header: 'Vật tư đã duyệt',
      width: 'w-40',
      numeric: true,
      sortable: true,
      render: (row) => (row.actualCost != null ? formatMoney(row.actualCost) : '—'),
    },
    { key: 'variance', header: 'Chênh lệch', width: 'w-52', numeric: true, sortable: true, render: (row) => <Variance row={row} /> },
  ]

  return (
    <section>
      <div className="mb-3 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-text">Tài chính dự án</h3>
          <p className="text-sm text-text-secondary">Tiến độ, ngân sách nội bộ và chi phí vật tư đã duyệt của từng dự án.</p>
        </div>
        <Input
          className="pdf-exclude md:w-72"
          type="search"
          aria-label="Tìm dự án"
          icon={Search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm dự án, trạng thái, chi nhánh…"
        />
      </div>
      <Table
        caption="Tài chính dự án"
        columns={columns}
        data={rows}
        rowKey={(row) => row.id ?? projectName(row)}
        sort={sort}
        onSortChange={setSort}
        empty={{ icon: FolderOpen, title: 'Không có dự án phù hợp', description: 'Đổi từ khoá tìm kiếm hoặc bộ lọc phía trên.' }}
        mobileItem={(row) => (
          <div className="flex flex-col gap-2">
            <div className="flex items-start justify-between gap-3">
              <span className="font-medium text-text">{projectName(row)}</span>
              <StatusBadge tone={PROJECT_STATUS_TONES[row.status]}>{getProjectStatusLabel(row.status)}</StatusBadge>
            </div>
            <ProgressBar value={Math.round(row.progress || 0)} />
            <dl className="grid grid-cols-2 gap-x-3 text-sm">
              <dt className="text-text-secondary">Ngân sách</dt>
              <dd className="text-right tabular-nums">{budgetOf(row) > 0 ? formatMoney(budgetOf(row)) : 'Chưa có'}</dd>
              <dt className="text-text-secondary">Vật tư đã duyệt</dt>
              <dd className="text-right tabular-nums">{row.actualCost != null ? formatMoney(row.actualCost) : '—'}</dd>
              <dt className="text-text-secondary">Chênh lệch</dt>
              <dd className="text-right tabular-nums">
                <Variance row={row} />
              </dd>
            </dl>
          </div>
        )}
      />
    </section>
  )
}
