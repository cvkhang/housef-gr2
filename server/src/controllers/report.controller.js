import * as reportService from '../services/report.service.js'
import AppError from '../utils/app-error.js'

export const getDashboardMetrics = async (req, res) => {
  const data = await reportService.getDashboardMetrics(req.user)
  res.status(200).json({ success: true, data })
}

export const getKPIMetrics = async (req, res) => {
  const { branch, department } = req.query
  const data = await reportService.getKPIMetrics({ branch, department })
  res.status(200).json({ success: true, data })
}

export const getProjectMetrics = async (req, res) => {
  const { branch } = req.query
  const data = await reportService.getProjectMetrics({ branch }, req.user)
  res.status(200).json({ success: true, data })
}

export const exportReport = async (req, res) => {
  const { type, branch, department } = req.query
  if (!['kpi', 'projects'].includes(type)) {
    throw new AppError(400, 'Invalid report type for export.', 'INVALID_REPORT_TYPE')
  }

  const excelBuffer = await reportService.generateExcelExport({ type, branch, department }, req.user)

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  res.setHeader('Content-Disposition', `attachment; filename=report_${type}_${Date.now()}.xlsx`)
  res.send(excelBuffer)
}

export const getKPITrend = async (req, res) => {
  const { months = 6, department, branch } = req.query
  const data = await reportService.getKPITrend(parseInt(months, 10), department, branch)
  res.status(200).json({ success: true, data })
}

export const getBurndown = async (req, res) => {
  const data = await reportService.getBurndown(parseInt(req.params.projectId, 10), req.user)
  res.status(200).json({ success: true, data })
}
