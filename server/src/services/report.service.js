import { sequelize, Project, Task, ProjectMember } from '../models/index.js'
import { Op, QueryTypes, fn, col, literal } from 'sequelize'
import ExcelJS from 'exceljs'
import { assertCanViewProject, getUserManagedProjectIds } from '../utils/project-auth.js'

const DEPARTMENT_LABELS = {
  DESIGN: 'Thiết kế',
  TECHNICAL: 'Kỹ thuật',
  CONSTRUCTION: 'Thi công',
}

const BRANCH_LABELS = {
  NORTH: 'Miền Bắc',
  CENTRAL: 'Miền Trung',
  SOUTH: 'Miền Nam',
}

const PROJECT_STATUS_LABELS = {
  PLANNING: 'Chuẩn bị',
  IN_PROGRESS: 'Đang tiến hành',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
}

const PROJECT_TYPE_LABELS = {
  RESIDENTIAL: 'Nhà ở',
  COMMERCIAL: 'Thương mại',
  OFFICE: 'Văn phòng',
  OTHER: 'Khác',
}

// Số liệu trang Tổng quan. ADMIN thấy toàn công ty, vai trò khác chỉ thấy dự án mình tham gia.
export const getDashboardMetrics = async ({ userId, role }) => {
  const projectWhere = { status: 'IN_PROGRESS' }
  const taskWhere = {}

  if (role !== 'ADMIN') {
    const memberships = await ProjectMember.findAll({ where: { userId }, attributes: ['projectId'] })
    const projectIds = memberships.map(m => m.projectId)
    projectWhere.id = { [Op.in]: projectIds }
    taskWhere.projectId = { [Op.in]: projectIds }
  }

  const [activeProjects, recentProjects, pendingReviews, completedTasks, overdueTasks] = await Promise.all([
    Project.count({ where: projectWhere }),
    Project.findAll({
      where: projectWhere,
      attributes: ['id', 'name', 'address', 'status'],
      limit: 5,
      order: [['updatedAt', 'DESC']],
    }),
    Task.count({ where: { ...taskWhere, status: 'PENDING_REVIEW' } }),
    Task.count({ where: { ...taskWhere, status: 'DONE' } }),
    Task.count({
      where: {
        ...taskWhere,
        status: { [Op.notIn]: ['DONE', 'CANCELLED'] },
        dueDate: { [Op.lt]: new Date() },
      },
    }),
  ])

  // Một truy vấn GROUP BY cho cả 5 dự án, thay vì 2 truy vấn đếm cho mỗi dự án (N+1).
  const taskCounts = recentProjects.length === 0 ? [] : await Task.findAll({
    where: { projectId: { [Op.in]: recentProjects.map(p => p.id) } },
    attributes: [
      'projectId',
      [fn('COUNT', col('id')), 'total'],
      [literal("COUNT(*) FILTER (WHERE status = 'DONE')"), 'done'],
    ],
    group: ['projectId'],
    raw: true,
  })
  const countsByProject = new Map(taskCounts.map(c => [c.projectId, c]))

  const projectList = recentProjects.map(project => {
    const counts = countsByProject.get(project.id)
    const total = Number(counts?.total ?? 0)
    const done = Number(counts?.done ?? 0)
    return {
      id: project.id,
      name: project.name,
      address: project.address || 'N/A',
      progress: total > 0 ? (done / total) * 100 : 0,
      status: project.status,
    }
  })

  return { activeProjects, pendingReviews, overdueTasks, completedTasks, projectList }
}

export const getKPIMetrics = async (filters = {}) => {
  const replacements = {};
  let staffWhere = "u.role IN ('STAFF', 'MANAGER') AND u.deleted_at IS NULL";
  let deptWhere = "u.department IS NOT NULL AND u.deleted_at IS NULL";

  if (filters.branch && filters.branch !== 'ALL') {
    staffWhere += " AND u.branch = :branch";
    deptWhere += " AND u.branch = :branch";
    replacements.branch = filters.branch;
  }

  if (filters.department && filters.department !== 'ALL') {
    staffWhere += " AND u.department = :department";
    deptWhere += " AND u.department = :department";
    replacements.department = filters.department;
  }
  
  const staffQuery = `
    SELECT 
      u.id, 
      u.full_name as "fullName", 
      u.role, 
      u.department, 
      u.branch,
      u.avatar_url as "avatarUrl",
      COUNT(t.id)::int as "totalTasks",
      COUNT(t.id) FILTER (WHERE t.status = 'DONE')::int as "tasksDone",
      COUNT(t.id) FILTER (WHERE t.status != 'DONE' AND t.status != 'CANCELLED' AND t.due_date < CURRENT_DATE)::int as "tasksOverdue",
      COALESCE(SUM(t.rejection_count), 0)::int as "totalRejections",
      ROUND(COALESCE(AVG(tr.quality_score), 0), 2)::float as "avgQuality",
      ROUND(COALESCE(AVG(tr.evidence_score), 0), 2)::float as "avgEvidence",

      -- Computed KPI fields for Radar Chart
      ROUND(
        CASE WHEN COUNT(t.id) > 0 
        THEN (COUNT(t.id) FILTER (WHERE t.status = 'DONE')::decimal / COUNT(t.id)) * 100 
        ELSE 0 END
      , 1)::float as "completionRate",

      ROUND(
        CASE WHEN COUNT(t.id) FILTER (WHERE t.status = 'DONE') > 0
        THEN (COUNT(t.id) FILTER (WHERE t.status = 'DONE' AND t.rejection_count = 0)::decimal 
              / COUNT(t.id) FILTER (WHERE t.status = 'DONE')) * 100
        ELSE 0 END
      , 1)::float as "firstTimePassRate",

      ROUND(
        CASE WHEN COUNT(t.id) FILTER (WHERE t.status = 'DONE') > 0
        THEN (COUNT(t.id) FILTER (WHERE t.status = 'DONE' AND t.submitted_at <= t.due_date)::decimal 
              / COUNT(t.id) FILTER (WHERE t.status = 'DONE')) * 100
        ELSE 0 END
      , 1)::float as "onTimeRate",

      -- Composite KPI score (weighted formula from spec 5.3.2)
      -- Quality(30%) + Timeliness(30%) + PassRate(20%) + Evidence(20%)
      ROUND(
        (COALESCE(AVG(tr.quality_score), 0) * 20 * 0.30) +
        (CASE WHEN COUNT(t.id) FILTER (WHERE t.status = 'DONE') > 0
          THEN (COUNT(t.id) FILTER (WHERE t.status = 'DONE' AND t.submitted_at <= t.due_date)::decimal 
                / COUNT(t.id) FILTER (WHERE t.status = 'DONE')) * 100
          ELSE 0 END * 0.30) +
        (CASE WHEN COUNT(t.id) FILTER (WHERE t.status = 'DONE') > 0
          THEN (COUNT(t.id) FILTER (WHERE t.status = 'DONE' AND t.rejection_count = 0)::decimal 
                / COUNT(t.id) FILTER (WHERE t.status = 'DONE')) * 100
          ELSE 0 END * 0.20) +
        (COALESCE(AVG(tr.evidence_score), 0) * 20 * 0.20)
      , 1)::float as "avgKpi"

    FROM users u
    LEFT JOIN tasks t ON u.id = t.assignee_id AND t.deleted_at IS NULL
    LEFT JOIN task_reviews tr ON t.id = tr.task_id AND tr.verdict = 'APPROVED'
    WHERE ${staffWhere}
    GROUP BY u.id, u.full_name, u.role, u.department, u.branch, u.avatar_url
    ORDER BY "tasksDone" DESC;
  `;

  const deptQuery = `
    SELECT
      u.department,
      COUNT(t.id)::int as "totalTasks",
      COUNT(t.id) FILTER (WHERE t.status = 'DONE')::int as "tasksDone",
      ROUND(COALESCE(AVG(tr.quality_score), 0), 2)::float as "avgQuality"
    FROM users u
    LEFT JOIN tasks t ON u.id = t.assignee_id AND t.deleted_at IS NULL
    LEFT JOIN task_reviews tr ON t.id = tr.task_id AND tr.verdict = 'APPROVED'
    WHERE ${deptWhere}
    GROUP BY u.department;
  `;

  const staffMetrics = await sequelize.query(staffQuery, { type: QueryTypes.SELECT, replacements });
  const departmentMetrics = await sequelize.query(deptQuery, { type: QueryTypes.SELECT, replacements });

  return { staffMetrics, departmentMetrics };
}

export const getProjectMetrics = async (filters, user) => {
  const replacements = {};
  let projectWhere = `p.deleted_at IS NULL`;
  let summaryWhere = `deleted_at IS NULL`;
  let priorityWhere = `t.deleted_at IS NULL AND t.status NOT IN ('DONE', 'CANCELLED')`;

  if (filters.branch && filters.branch !== 'ALL') {
    projectWhere += ` AND p.branch = :branch`;
    summaryWhere += ` AND branch = :branch`;
    priorityWhere += ` AND p.branch = :branch`;
    replacements.branch = filters.branch;
  }

  const projectQuery = `
    SELECT
      p.id, 
      p.name, 
      p.branch, 
      p.budget::text as "budget",
      COALESCE(mc.actual_cost, 0)::text as "actualCost",
      p.status, 
      p.project_type as "type",
      p.start_date as "startDate",
      p.end_date as "endDate",
      COUNT(t.id)::int as "totalTasks",
      COUNT(t.id) FILTER (WHERE t.status = 'DONE')::int as "tasksDone",
      CASE WHEN COUNT(t.id) > 0 THEN ROUND((COUNT(t.id) FILTER (WHERE t.status = 'DONE')::decimal / COUNT(t.id)) * 100, 1)::float ELSE 0 END as "progress",
      (p.budget - COALESCE(mc.actual_cost, 0))::text as "variance"
    FROM projects p
    LEFT JOIN project_material_costs mc ON mc.project_id = p.id
    LEFT JOIN tasks t ON p.id = t.project_id AND t.deleted_at IS NULL
    WHERE ${projectWhere}
    GROUP BY p.id, mc.actual_cost
    ORDER BY "progress" DESC;
  `;

  const summaryQuery = `
    SELECT
      status,
      COUNT(id)::int as "count"
    FROM projects
    WHERE ${summaryWhere}
    GROUP BY status;
  `;

  const priorityQuery = `
    SELECT
      t.priority,
      COUNT(t.id)::int as "count"
    FROM tasks t
    JOIN projects p ON t.project_id = p.id AND p.deleted_at IS NULL
    WHERE ${priorityWhere}
    GROUP BY t.priority;
  `;

  const [rows, statusSummary, priorityDistribution, managedIds] = await Promise.all([
    sequelize.query(projectQuery, { type: QueryTypes.SELECT, replacements }),
    sequelize.query(summaryQuery, { type: QueryTypes.SELECT, replacements }),
    sequelize.query(priorityQuery, { type: QueryTypes.SELECT, replacements }),
    ['ADMIN', 'BOD'].includes(user.role) ? null : getUserManagedProjectIds(user.userId),
  ]);
  const managedProjects = managedIds && new Set(managedIds);
  const projectMetrics = rows.map((row) => {
    if (!managedProjects || managedProjects.has(row.id)) return row;
    const data = { ...row };
    delete data.budget;
    delete data.actualCost;
    delete data.variance;
    return data;
  });

  return { projectMetrics, statusSummary, priorityDistribution };
}

const excelMoney = (value) => {
  if (value == null) return null;
  const amount = Number(value);
  return Number.isSafeInteger(amount) ? amount : value;
}

export const generateExcelExport = async ({ type, branch, department }, user) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(type === 'kpi' ? 'Báo cáo KPI' : 'Báo cáo Dự án');

  worksheet.mergeCells('A1:H1');
  const mainTitle = worksheet.getCell('A1');
  mainTitle.value = type === 'kpi' ? 'BÁO CÁO HIỆU SUẤT NHÂN SỰ (KPI)' : 'BÁO CÁO TIẾN ĐỘ & TÀI CHÍNH DỰ ÁN';
  mainTitle.font = { name: 'Segoe UI', size: 14, bold: true, color: { argb: 'FFC89F59' } };
  mainTitle.alignment = { horizontal: 'center', vertical: 'middle' };
  worksheet.getRow(1).height = 30;

  worksheet.mergeCells('A2:H2');
  const subtitle = worksheet.getCell('A2');
  const branchText = branch && branch !== 'ALL' ? `Chi nhánh: ${BRANCH_LABELS[branch] || branch}` : 'Chi nhánh: Tất cả';
  const deptText = type === 'kpi' && department && department !== 'ALL' ? `, Phòng ban: ${DEPARTMENT_LABELS[department] || department}` : '';
  subtitle.value = `${branchText}${deptText} | Ngày xuất: ${new Date().toLocaleDateString('vi-VN')}`;
  subtitle.font = { name: 'Segoe UI', size: 9, italic: true, color: { argb: 'FF666666' } };
  subtitle.alignment = { horizontal: 'center', vertical: 'middle' };
  worksheet.getRow(2).height = 20;

  worksheet.addRow([]);

  if (type === 'kpi') {
    const { staffMetrics } = await getKPIMetrics({ branch, department });
    
    const headers = [
      { header: 'Nhân sự', key: 'fullName', width: 25 },
      { header: 'Chức danh/Vai trò', key: 'role', width: 18 },
      { header: 'Bộ phận', key: 'department', width: 18 },
      { header: 'Chi nhánh', key: 'branch', width: 18 },
      { header: 'Tổng công việc', key: 'totalTasks', width: 16 },
      { header: 'Đã hoàn thành', key: 'tasksDone', width: 16 },
      { header: 'Bị trễ hạn', key: 'tasksOverdue', width: 16 },
      { header: 'Đánh giá KPI', key: 'avgKpi', width: 16 }
    ];

    worksheet.columns = headers;

    worksheet.getRow(4).values = headers.map(h => h.header);
    worksheet.getRow(4).height = 25;

    staffMetrics.forEach(m => {
      worksheet.addRow({
        fullName: m.fullName || 'Chưa đặt tên',
        role: m.role || 'N/A',
        department: DEPARTMENT_LABELS[m.department] || m.department || 'Chưa phân phòng',
        branch: BRANCH_LABELS[m.branch] || m.branch || 'N/A',
        totalTasks: m.totalTasks || 0,
        tasksDone: m.tasksDone || 0,
        tasksOverdue: m.tasksOverdue || 0,
        avgKpi: Math.round(m.avgKpi || 0)
      });
    });
  } else if (type === 'projects') {
    const { projectMetrics } = await getProjectMetrics({ branch }, user);
    
    const headers = [
      { header: 'Tên dự án', key: 'name', width: 30 },
      { header: 'Chi nhánh', key: 'branch', width: 18 },
      { header: 'Loại dự án', key: 'type', width: 18 },
      { header: 'Trạng thái', key: 'status', width: 18 },
      { header: 'Tiến độ (%)', key: 'progress', width: 15 },
      { header: 'Ngân sách (VND)', key: 'budget', width: 20 },
      { header: 'Chi phí vật tư đã duyệt (VND)', key: 'actualCost', width: 28 },
      { header: 'Chênh lệch (VND)', key: 'variance', width: 20 }
    ];

    worksheet.columns = headers;
    worksheet.getRow(4).values = headers.map(h => h.header);
    worksheet.getRow(4).height = 25;

    projectMetrics.forEach(m => {
      worksheet.addRow({
        name: m.name,
        branch: BRANCH_LABELS[m.branch] || m.branch || 'N/A',
        type: PROJECT_TYPE_LABELS[m.type] || m.type || 'Khác',
        status: PROJECT_STATUS_LABELS[m.status] || m.status || 'Chưa rõ',
        progress: m.progress || 0,
        budget: excelMoney(m.budget),
        actualCost: excelMoney(m.actualCost),
        variance: excelMoney(m.variance)
      });
    });

    worksheet.getColumn('F').numFmt = '#,##0';
    worksheet.getColumn('G').numFmt = '#,##0';
    worksheet.getColumn('H').numFmt = '#,##0';
  } else {
    throw new Error('Loại báo cáo không hợp lệ');
  }

  const headerRow = worksheet.getRow(4);
  headerRow.eachCell((cell) => {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFC89F59' }
    };
    cell.font = { name: 'Segoe UI', bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });

  worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
    if (rowNumber > 4) {
      row.height = 22;
      row.eachCell((cell) => {
        cell.font = { name: 'Segoe UI', size: 10 };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
        cell.border = {
          bottom: { style: 'thin', color: { argb: 'FFE0E0E0' } },
          right: { style: 'thin', color: { argb: 'FFE0E0E0' } },
          left: { style: 'thin', color: { argb: 'FFE0E0E0' } },
          top: { style: 'thin', color: { argb: 'FFE0E0E0' } }
        };
      });

      row.getCell(1).alignment = { vertical: 'middle', horizontal: 'left' };

      if (rowNumber % 2 === 0) {
        row.eachCell((cell) => {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF9F9F9' } };
        });
      }
    }
  });

  return await workbook.xlsx.writeBuffer();
}

// KPI Trend monthly avg KPI by department (with branch filter)
export const getKPITrend = async (months = 6, department, branch) => {
  const replacements = {};
  let whereClauses = `t.status = 'DONE' AND t.deleted_at IS NULL
    AND t.completed_at >= NOW() - INTERVAL '${parseInt(months)} months'`;

  if (department && department !== 'ALL') {
    whereClauses += ` AND u.department = :department`;
    replacements.department = department;
  }
  if (branch && branch !== 'ALL') {
    whereClauses += ` AND u.branch = :branch`;
    replacements.branch = branch;
  }

  const query = `
    SELECT 
      TO_CHAR(DATE_TRUNC('month', t.completed_at), 'YYYY-MM') as "period",
      u.department,
      COUNT(t.id)::int as "taskCount",
      ROUND(AVG(
        (COALESCE(tr.quality_score, 0) * 20 * 0.30) +
        (CASE WHEN t.submitted_at <= t.due_date THEN 100 ELSE 
          CASE WHEN (t.submitted_at::date - t.due_date) = 1 THEN 85
               WHEN (t.submitted_at::date - t.due_date) <= 3 THEN 65
               WHEN (t.submitted_at::date - t.due_date) <= 7 THEN 40
               ELSE 15 END
        END * 0.30) +
        (CASE WHEN t.rejection_count = 0 THEN 100 
              WHEN t.rejection_count = 1 THEN 50 ELSE 20 END * 0.20) +
        (COALESCE(tr.evidence_score, 0) * 20 * 0.20)
      ), 1)::float as "avgScore"
    FROM tasks t
    JOIN users u ON t.assignee_id = u.id
    LEFT JOIN task_reviews tr ON t.id = tr.task_id AND tr.verdict = 'APPROVED'
    WHERE ${whereClauses}
    GROUP BY "period", u.department
    ORDER BY "period";
  `;

  const rows = await sequelize.query(query, { type: QueryTypes.SELECT, replacements });

  // Pivot data: [{ period: '2026-01', DESIGN: 78, TECHNICAL: 65, CONSTRUCTION: 72 }, ...]
  const pivoted = {};
  rows.forEach(r => {
    if (!pivoted[r.period]) pivoted[r.period] = { period: r.period };
    pivoted[r.period][r.department || 'OTHER'] = r.avgScore;
  });

  return Object.values(pivoted);
}

// Burndown Chart daily remaining tasks for a project
export const getBurndown = async (projectId, user) => {
  await assertCanViewProject(projectId, user)

  // Get project date range
  const projectQuery = `
    SELECT 
      p.start_date as "startDate",
      p.end_date as "endDate",
      COUNT(t.id)::int as "totalTasks"
    FROM projects p
    LEFT JOIN tasks t ON t.project_id = p.id AND t.deleted_at IS NULL AND t.status != 'CANCELLED'
    WHERE p.id = :projectId AND p.deleted_at IS NULL
    GROUP BY p.id, p.start_date, p.end_date;
  `;

  const [project] = await sequelize.query(projectQuery, { 
    type: QueryTypes.SELECT, 
    replacements: { projectId } 
  });

  if (!project) return { data: [], totalTasks: 0 };

  const startDate = project.startDate || new Date();
  const endDate = project.endDate || new Date();
  const totalTasks = project.totalTasks || 0;

  // Daily completion data
  const completionQuery = `
    SELECT 
      DATE(t.completed_at) as "completedDate",
      COUNT(t.id)::int as "completed"
    FROM tasks t
    WHERE t.project_id = :projectId 
      AND t.deleted_at IS NULL
      AND t.status = 'DONE' 
      AND t.completed_at IS NOT NULL
    GROUP BY DATE(t.completed_at)
    ORDER BY "completedDate";
  `;

  const completions = await sequelize.query(completionQuery, { 
    type: QueryTypes.SELECT, 
    replacements: { projectId } 
  });

  // Build day-by-day burndown
  const completionMap = {};
  completions.forEach(c => {
    completionMap[c.completedDate] = c.completed;
  });

  const data = [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  const now = new Date();
  const todayStr = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().split('T')[0];

  const totalDays = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
  
  let cumulativeCompleted = 0;
  const current = new Date(start);

  while (current <= end) {
    const dateStr = current.toISOString().split('T')[0];
    cumulativeCompleted += (completionMap[dateStr] || 0);
    
    const dayIndex = Math.ceil((current - start) / (1000 * 60 * 60 * 24));
    const idealRemaining = Math.max(0, totalTasks - (totalTasks / totalDays) * dayIndex);

    data.push({
      date: dateStr,
      ideal: Math.round(idealRemaining * 10) / 10,
      actual: dateStr <= todayStr ? Math.max(0, totalTasks - cumulativeCompleted) : null,
      isPast: dateStr <= todayStr,
    });

    current.setDate(current.getDate() + 1);
  }

  return { data, totalTasks, startDate, endDate };
}

