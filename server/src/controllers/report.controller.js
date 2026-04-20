import { Project, Task, ProjectMember, sequelize } from '../models/index.js'
import { Op } from 'sequelize'
import * as reportService from '../services/report.service.js'

export const getDashboardMetrics = async (req, res) => {
  try {
    const { userId, role } = req.user;

    let projectFilter = { status: 'IN_PROGRESS' };
    let taskFilter = {};

    // Cá nhân hóa: ADMIN thấy hết, role khác chỉ thấy dữ liệu dự án mình tham gia
    if (role !== 'ADMIN') {
      const userMemberships = await ProjectMember.findAll({ where: { userId } });
      const projectIds = userMemberships.map(pm => pm.projectId);
      
      projectFilter.id = { [Op.in]: projectIds };
      taskFilter.projectId = { [Op.in]: projectIds };
      
      // Nếu là STAFF bình thường, có thể muốn filter kỹ hơn chỉ task được assign (tuỳ nghiệp vụ),
      // nhưng ở đây ta gom theo Dự Án mà user đó thuộc về.
    }

    // 1. Calculate Projects
    const activeProjectsCount = await Project.count({
      where: projectFilter
    });

    const activeProjects = await Project.findAll({
      where: projectFilter,
      limit: 5,
      order: [['updatedAt', 'DESC']],
    });

    // Calculate progress for projects
    const projectList = await Promise.all(activeProjects.map(async (project) => {
      const totalTasks = await Task.count({ where: { projectId: project.id } });
      const completedTasks = await Task.count({ where: { projectId: project.id, status: 'DONE' } });
      const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
      
      return {
        id: project.id,
        name: project.name,
        address: project.address || 'N/A',
        progress,
        status: project.status
      };
    }));

    // 2. Calculate Tasks
    const pendingReviewsCount = await Task.count({
      where: { ...taskFilter, status: 'PENDING_REVIEW' }
    });

    const completedTasksCount = await Task.count({
      where: { ...taskFilter, status: 'DONE' }
    });

    const overdueTasksCount = await Task.count({
      where: {
        ...taskFilter,
        status: { [Op.notIn]: ['DONE', 'CANCELLED'] },
        dueDate: { [Op.lt]: new Date() }
      }
    });

    res.json({
      success: true,
      data: {
        activeProjects: activeProjectsCount,
        pendingReviews: pendingReviewsCount,
        overdueTasks: overdueTasksCount,
        completedTasks: completedTasksCount,
        projectList: projectList
      }
    });
  } catch (error) {
    console.error('[Dashboard Metrics] Error:', error);
    res.status(500).json({ success: false, error: { message: 'Internal server error while computing metrics.' } });
  }
}

export const getKPIMetrics = async (req, res) => {
  try {
    const { branch, department } = req.query;
    const data = await reportService.getKPIMetrics({ branch, department });
    res.status(200).json({ success: true, data });
  } catch (error) {
    console.error('[KPI Metrics] Error:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to fetch KPI metrics.' } });
  }
}

export const getProjectMetrics = async (req, res) => {
  try {
    const { branch } = req.query;
    const data = await reportService.getProjectMetrics({ branch });
    res.status(200).json({ success: true, data });
  } catch (error) {
    console.error('[Project Metrics] Error:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to fetch Project metrics.' } });
  }
}

export const exportReport = async (req, res) => {
  try {
    const { type, branch, department } = req.query;
    if (!type || !['kpi', 'projects'].includes(type)) {
      return res.status(400).json({ success: false, error: { message: 'Invalid report type for export.' } });
    }

    const excelBuffer = await reportService.generateExcelExport({ type, branch, department });
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=report_${type}_${new Date().getTime()}.xlsx`);
    
    res.send(excelBuffer);
  } catch (error) {
    console.error('[Export Report] Error:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to export report.' } });
  }
}

export const getKPITrend = async (req, res) => {
  try {
    const { months = 6, department, branch } = req.query;
    const data = await reportService.getKPITrend(parseInt(months), department, branch);
    res.json({ success: true, data });
  } catch (error) {
    console.error('[KPI Trend] Error:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to fetch KPI trend.' } });
  }
}

export const getBurndown = async (req, res) => {
  try {
    const { projectId } = req.params;
    const data = await reportService.getBurndown(parseInt(projectId));
    res.json({ success: true, data });
  } catch (error) {
    console.error('[Burndown] Error:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to fetch burndown data.' } });
  }
}
