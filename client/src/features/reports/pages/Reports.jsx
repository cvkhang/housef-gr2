import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChevronDown, FileDown, FileSpreadsheet, FileText } from 'lucide-react'
import toast from 'react-hot-toast'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import PageHeader from '@/components/ui/PageHeader'
import Popover from '@/components/ui/Popover'
import Select from '@/components/ui/Select'
import Skeleton from '@/components/ui/Skeleton'
import Tabs from '@/components/ui/Tabs'
import { BRANCH_LABELS, DEPARTMENT_LABELS } from '@/lib/constants'
import useSearchParamState from '@/lib/use-search-param-state'
import { downloadReportExcel, fetchKpiReport, fetchProjectReport } from '../api/reportApi'
import { BudgetWaterfallChart } from '../components/BudgetWaterfallChart'
import { KPIDashboardCharts } from '../components/KPIDashboardCharts'
import { KPITrendChart } from '../components/KPITrendChart'
import { ProjectFinancialsTable } from '../components/ProjectFinancialsTable'
import { ProjectStatusChart } from '../components/ProjectStatusChart'
import { RadarKPIChart } from '../components/RadarKPIChart'
import { StaffKPITable } from '../components/StaffKPITable'
import { TaskPriorityChart } from '../components/TaskPriorityChart'
import { exportReportPdf } from '../utils/export-report-pdf'

const TABS = [
  { value: 'kpi', label: 'Hiệu suất nhân viên' },
  { value: 'trend', label: 'Xu hướng' },
  { value: 'projects', label: 'Tài chính và tiến độ' },
]

const toOptions = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }))

const saveBlob = (blob, fileName) => {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}

const radarOf = (staff) => ({
  quality: (staff.avgQuality || 0) * 20,
  timeliness: staff.onTimeRate || 0,
  passRate: staff.firstTimePassRate || 0,
  evidence: (staff.avgEvidence || 0) * 20,
  completion: staff.completionRate || 0,
})

function LoadingCharts() {
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <Skeleton className="h-80" />
      <Skeleton className="h-80" />
    </div>
  )
}

function LoadError({ onRetry }) {
  return (
    <Card className="flex flex-col items-start gap-3">
      <p className="text-sm text-text">Không tải được số liệu báo cáo. Kiểm tra kết nối rồi thử lại.</p>
      <Button variant="secondary" onClick={onRetry}>Thử lại</Button>
    </Card>
  )
}

export const Reports = () => {
  const [tab, setTab] = useSearchParamState('tab', 'kpi')
  const [branch, setBranch] = useSearchParamState('branch', 'ALL')
  const [department, setDepartment] = useSearchParamState('department', 'ALL')
  const [selectedStaff, setSelectedStaff] = useState(null)
  const [exporting, setExporting] = useState(false)

  const kpiQuery = useQuery({
    queryKey: ['reports', 'kpi', { branch, department }],
    queryFn: () => fetchKpiReport({ branch, department }),
    enabled: tab === 'kpi',
  })
  const projectQuery = useQuery({
    queryKey: ['reports', 'projects', { branch }],
    queryFn: () => fetchProjectReport({ branch }),
    enabled: tab === 'projects',
  })

  const changeTab = (next) => {
    setTab(next)
    setSelectedStaff(null)
  }

  const exportFile = async (format) => {
    const type = tab === 'projects' ? 'projects' : 'kpi'
    const stamp = new Date().toISOString().slice(0, 10)
    setExporting(true)
    const toastId = toast.loading('Đang tạo tệp…')
    try {
      if (format === 'excel') {
        const blob = await downloadReportExcel({ type, branch, department: type === 'kpi' ? department : undefined })
        saveBlob(blob, `bao-cao-${type}-${stamp}.xlsx`)
      } else {
        await exportReportPdf(`bao-cao-${tab}-${stamp}.pdf`)
      }
      toast.success('Đã tải tệp báo cáo', { id: toastId })
    } catch (error) {
      console.error('[Report export]', error)
      toast.error('Không tạo được tệp báo cáo. Thử lại sau ít phút.', { id: toastId })
    } finally {
      setExporting(false)
    }
  }

  const scope = [
    TABS.find((t) => t.value === tab)?.label,
    branch !== 'ALL' && BRANCH_LABELS[branch],
    tab === 'kpi' && department !== 'ALL' && DEPARTMENT_LABELS[department],
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <div>
      <div id="pdf-header">
        <PageHeader
          title="Báo cáo quản trị"
          description={scope}
          actions={
            <Popover
              className="w-52"
              trigger={({ props }) => (
                <Button {...props} variant="secondary" icon={FileDown} loading={exporting} className="pdf-exclude">
                  Xuất báo cáo
                  <ChevronDown size={16} strokeWidth={1.75} aria-hidden="true" />
                </Button>
              )}
            >
              {({ close }) => (
                <div role="menu" className="flex flex-col py-1">
                  <MenuItem icon={FileSpreadsheet} onClick={() => { close(); exportFile('excel') }}>
                    Tệp Excel (.xlsx)
                  </MenuItem>
                  <MenuItem icon={FileText} onClick={() => { close(); exportFile('pdf') }}>
                    Tệp PDF
                  </MenuItem>
                </div>
              )}
            </Popover>
          }
        />
      </div>

      <Tabs label="Loại báo cáo" items={TABS} value={tab} onChange={changeTab} className="pdf-exclude mb-4" />

      <div className="pdf-exclude mb-6 flex flex-col gap-3 md:flex-row">
        <Select
          label="Chi nhánh"
          className="md:w-48"
          value={branch}
          onChange={(e) => {
            setBranch(e.target.value)
            setSelectedStaff(null)
          }}
          options={[{ value: 'ALL', label: 'Tất cả chi nhánh' }, ...toOptions(BRANCH_LABELS)]}
        />
        {tab === 'kpi' && (
          <Select
            label="Phòng ban"
            className="md:w-48"
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value)
              setSelectedStaff(null)
            }}
            options={[{ value: 'ALL', label: 'Tất cả phòng ban' }, ...toOptions(DEPARTMENT_LABELS)]}
          />
        )}
      </div>

      {tab === 'kpi' &&
        (kpiQuery.isLoading ? (
          <LoadingCharts />
        ) : kpiQuery.isError ? (
          <LoadError onRetry={kpiQuery.refetch} />
        ) : (
          <div className="flex flex-col gap-8">
            <div className="pdf-section">
              <KPIDashboardCharts data={kpiQuery.data} />
            </div>
            <div className={`pdf-section grid grid-cols-1 gap-6 ${selectedStaff ? 'xl:grid-cols-3' : ''}`}>
              <div className={selectedStaff ? 'min-w-0 xl:col-span-2' : 'min-w-0'}>
                <StaffKPITable data={kpiQuery.data.staffMetrics} selectedStaffId={selectedStaff?.id} onSelectStaff={setSelectedStaff} />
              </div>
              {selectedStaff && (
                <div className="xl:sticky xl:top-20 xl:self-start">
                  <RadarKPIChart data={radarOf(selectedStaff)} label={selectedStaff.fullName || selectedStaff.staffName} />
                </div>
              )}
            </div>
          </div>
        ))}

      {tab === 'trend' && (
        <div className="pdf-section">
          <KPITrendChart branch={branch} />
        </div>
      )}

      {tab === 'projects' &&
        (projectQuery.isLoading ? (
          <LoadingCharts />
        ) : projectQuery.isError ? (
          <LoadError onRetry={projectQuery.refetch} />
        ) : (
          <div className="flex flex-col gap-8">
            <div className="pdf-section grid grid-cols-1 gap-6 xl:grid-cols-2">
              <ProjectStatusChart data={projectQuery.data.statusSummary} />
              <TaskPriorityChart data={projectQuery.data.priorityDistribution} />
            </div>
            <div className="pdf-section">
              <BudgetWaterfallChart data={projectQuery.data.projectMetrics} />
            </div>
            <div className="pdf-section">
              <ProjectFinancialsTable data={projectQuery.data.projectMetrics} />
            </div>
          </div>
        ))}
    </div>
  )
}

function MenuItem({ icon, children, onClick }) {
  const Icon = icon
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className="flex h-11 items-center gap-2 px-3 text-left text-sm text-text hover:bg-subtle md:h-9"
    >
      <Icon size={16} strokeWidth={1.75} aria-hidden="true" className="text-text-secondary" />
      {children}
    </button>
  )
}
