import {
  BRANCH_LABELS,
  DEPARTMENT_LABELS,
  PROJECT_STATUS_LABELS,
  PROJECT_TYPE_LABELS,
} from '@/lib/constants'

export const KPI_SCORE_DESCRIPTION = 'Điểm 0-100: Được đánh giá theo chất lượng và tiến độ công việc.'

const VND_FORMATTER = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

export const formatVND = (value = 0) => VND_FORMATTER.format(Number(value) || 0)

export const formatCompactVND = (value = 0) => {
  const numericValue = Number(value) || 0
  const absoluteValue = Math.abs(numericValue)

  if (absoluteValue >= 1e9) return `${(numericValue / 1e9).toFixed(1)} tỷ`
  if (absoluteValue >= 1e6) return `${(numericValue / 1e6).toFixed(0)} triệu`
  if (absoluteValue >= 1e3) return `${(numericValue / 1e3).toFixed(0)} nghìn`
  return String(numericValue)
}

export const getDepartmentLabel = (department) => DEPARTMENT_LABELS[department] || department || 'Chưa phân phòng'

export const getProjectStatusLabel = (status) => PROJECT_STATUS_LABELS[status] || status || 'Chưa rõ'

export const getProjectTypeLabel = (type) => PROJECT_TYPE_LABELS[type] || type || 'Khác'

export const getBranchLabel = (branch) => BRANCH_LABELS[branch] || branch || ''

export const getKpiScoreMeta = (score = 0) => {
  if (score >= 90) return { label: 'Xuất sắc', textClass: 'text-success', barClass: 'bg-success' }
  if (score >= 75) return { label: 'Tốt', textClass: 'text-brand-text', barClass: 'bg-brand' }
  if (score >= 60) return { label: 'Đạt', textClass: 'text-warning', barClass: 'bg-warning' }
  return { label: 'Cần cải thiện', textClass: 'text-danger', barClass: 'bg-danger' }
}

export const getVarianceMeta = (variance = 0) => {
  if (variance >= 0) {
    return { label: 'Ngân sách còn lại', textClass: 'text-success', color: 'var(--color-success)' }
  }

  return { label: 'Vượt ngân sách', textClass: 'text-danger', color: 'var(--color-danger)' }
}
