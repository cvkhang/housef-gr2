# Implementation Plan — Housef Diagram & Analytics System

## Mục tiêu

Nâng cấp hệ thống báo cáo Housef từ cấp TPS (hiển thị dữ liệu giao dịch) lên **DSS/EIS** (hỗ trợ ra quyết định), bổ sung 15 diagram/chart phục vụ 3 nhóm người dùng: BOD, Manager, Staff.

## User Review Required

> [!IMPORTANT]
> Plan chia thành **4 Phase** với tổng ước lượng **10-14 ngày** phát triển. Mỗi phase độc lập, có thể ship riêng. Phase 1 (Quick Wins) có thể hoàn thành trong 1-2 ngày vì data đã sẵn trong backend.

> [!WARNING]
> `ProjectFinancialsTable` hiện đang dùng **mock data** (`mockBudget`, `mockCost`). Phase 2 sẽ fix bằng cách dùng `budget` & `actual_cost` thật từ DB fields đã có sẵn trong `report.service.js`.

---

## Phase 1 — Quick Wins (Ngày 1-2)

> Data đã có sẵn trong backend. Chỉ cần tạo frontend chart components.

### 1.1. Radar Chart — KPI Breakdown (BOD + Manager + Staff)

**Đây là diagram được yêu cầu trong spec (Section 5.3.5) nhưng chưa implement.**

#### [NEW] [RadarKPIChart.jsx](file:///d:/CODE/tri/housef/client/src/features/reports/components/RadarKPIChart.jsx)

Component `<RadarChart>` (Recharts) hiển thị 5 trục KPI:
- Quality Score (Chất lượng thi công)
- Timeliness (Đúng hạn)  
- First-time Pass Rate (Lần đầu đạt)
- Evidence Quality (Chất lượng hồ sơ)
- Completion Rate (Tỷ lệ hoàn thành)

**Props:**
```jsx
<RadarKPIChart 
  data={{
    quality: 78,      // normalized 0-100
    timeliness: 85,
    passRate: 90,
    evidence: 72,
    completion: 88
  }}
  label="Nguyễn Văn A"     // tên nhân viên hoặc bộ phận
  compareData={null}        // optional: data thứ 2 để so sánh overlay
/>
```

**Data mapping từ `staffMetrics` hiện có:**
```
quality    = avgQuality * 20        (1-5 → 0-100)
evidence   = avgEvidence * 20       (1-5 → 0-100)
timeliness = cần tính từ tasks (submitted_at vs due_date)
passRate   = cần tính từ rejection_count
completion = tasksDone / totalTasks * 100
```

**Vị trí hiển thị:**
- **Reports page** → Tab KPI → Bên cạnh `StaffKPITable`, click vào 1 dòng nhân viên → hiện Radar
- **Staff Dashboard** → Card "Hiệu suất cá nhân" → Radar cố định

---

### 1.2. Task Priority Distribution — Donut Chart (Manager)

#### [NEW] [TaskPriorityChart.jsx](file:///d:/CODE/tri/housef/client/src/features/reports/components/TaskPriorityChart.jsx)

Donut chart phân bổ task theo priority: `URGENT | HIGH | MEDIUM | LOW`

**Data:** Query đơn giản `SELECT priority, COUNT(*) FROM tasks WHERE project_id = ? GROUP BY priority`

**Color scheme:**
```
URGENT  → #dc2626 (đỏ)
HIGH    → #f59e0b (cam) 
MEDIUM  → #545f74 (primary)
LOW     → #757575 (xám)
```

**Vị trí:** Reports page → Tab "Tài chính & Tiến độ" → Thêm section mới bên trên `ProjectFinancialsTable`

---

### 1.3. Project Status Stacked Bar (BOD)

#### [NEW] [ProjectStatusChart.jsx](file:///d:/CODE/tri/housef/client/src/features/reports/components/ProjectStatusChart.jsx)

Stacked bar chart hiển thị phân bố trạng thái dự án.

**Data đã có:** `statusSummary` trong `report.service.js` → `getProjectMetrics()` đã trả về `{ status, count }`.

**Color scheme:**
```
PLANNING    → #757575
IN_PROGRESS → #545f74
COMPLETED   → #22c55e
CANCELLED   → #dc2626
```

---

### 1.4. Backend — Bổ sung KPI computed fields

#### [MODIFY] [report.service.js](file:///d:/CODE/tri/housef/server/src/services/report.service.js)

Thêm computed fields vào `staffQuery`:
```sql
-- Thêm vào SELECT clause:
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
, 1)::float as "onTimeRate"
```

Trả về: `{ ..., completionRate, firstTimePassRate, onTimeRate }` cho mỗi staff.

---

## Phase 2 — Core Analytics (Ngày 3-6)

> Cần viết thêm backend API endpoints mới + frontend components phức tạp hơn.

---

### 2.1. KPI Trend Line Chart (BOD)

#### [NEW] [KPITrendChart.jsx](file:///d:/CODE/tri/housef/client/src/features/reports/components/KPITrendChart.jsx)

Multi-line chart — mỗi line = 1 bộ phận, trục X = tháng, trục Y = avg KPI score.

**Recharts config:**
```jsx
<LineChart data={trendData}>
  <Line type="monotone" dataKey="DESIGN" stroke="#e1c299" strokeWidth={2} />
  <Line type="monotone" dataKey="TECHNICAL" stroke="#545f74" strokeWidth={2} />
  <Line type="monotone" dataKey="CONSTRUCTION" stroke="#757575" strokeWidth={2} />
</LineChart>
```

**Filters:**
- Dropdown chọn khoảng thời gian (3 tháng / 6 tháng / 1 năm / Custom)
- Dropdown chọn chi nhánh (`branch`): Tất cả / Chi nhánh cụ thể — **Branch là trường quan trọng trong đánh giá dữ liệu**

#### [NEW] Backend endpoint

```
GET /api/v1/reports/kpi/trend?months=6&department=ALL&branch=ALL
```

#### [MODIFY] [report.service.js](file:///d:/CODE/tri/housef/server/src/services/report.service.js)

Thêm function `getKPITrend(months, department, branch)`:
```sql
SELECT 
  DATE_TRUNC('month', t.completed_at) as period,
  u.department,
  u.branch,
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
WHERE t.status = 'DONE' AND t.deleted_at IS NULL
  AND t.completed_at >= NOW() - INTERVAL '{months} months'
  -- Branch filter (optional):
  AND ('{branch}' = 'ALL' OR u.branch = '{branch}')
GROUP BY period, u.department, u.branch
ORDER BY period;
```

#### [MODIFY] [report.routes.js](file:///d:/CODE/tri/housef/server/src/routes/report.routes.js)

```js
router.get('/kpi/trend', asyncHandler(reportController.getKPITrend))
```

#### [MODIFY] [report.controller.js](file:///d:/CODE/tri/housef/server/src/controllers/report.controller.js)

```js
export const getKPITrend = async (req, res) => {
  const { months = 6, department, branch } = req.query;
  const data = await reportService.getKPITrend(parseInt(months), department, branch);
  res.json({ success: true, data });
}
```

---

### 2.2. Gantt Chart — Project Timeline (Manager)

#### [NEW] [GanttChart.jsx](file:///d:/CODE/tri/housef/client/src/features/projects/components/GanttChart.jsx)

Custom component (pure CSS Grid + JS), không dùng thư viện ngoài.

**Layout:**
```
┌──────────────┬───┬───┬───┬───┬───┬───┬───┬───┬───┐
│ Task Name    │ 1 │ 2 │ 3 │ 4 │ 5 │ 6 │ 7 │ 8 │...│  ← Ngày
├──────────────┼───┴───┴───┴───┴───┴───┴───┴───┴───┤
│ Task A       │ ████████████                       │
│ Task B       │      ████████                      │
│ Task C       │           ███████████████          │
│ TODAY ───────│──────────────│──────────────────────│  ← Red line
└──────────────┴────────────────────────────────────┘
```

**Features:**
- Group by department (collapsible)
- Bar color = status (TODO=grey, IN_PROGRESS=primary, DONE=green, OVERDUE=red pulse)
- Today marker (dashed red vertical line)
- Hover tooltip: task name, assignee, % complete
- Scroll horizontal nếu project dài

**Data:** từ API sẵn có `GET /api/v1/projects/:projectId/tasks` — cần fields: `title`, `createdAt`, `dueDate`, `completedAt`, `status`, `department`, `assigneeName`

**Vị trí:** Project Detail page → Tab mới "Timeline" bên cạnh Kanban/Table

---

### 2.3. Burndown Chart (Manager)

#### [NEW] [BurndownChart.jsx](file:///d:/CODE/tri/housef/client/src/features/projects/components/BurndownChart.jsx)

Area chart so sánh lý tưởng vs thực tế.

**Recharts config:**
```jsx
<AreaChart data={burndownData}>
  <Area type="monotone" dataKey="ideal" stroke="#757575" strokeDasharray="5 5" fill="none" />
  <Area type="monotone" dataKey="actual" stroke="#e1c299" fill="rgba(225,194,153,0.1)" />
</AreaChart>
```

#### [NEW] Backend endpoint

```
GET /api/v1/reports/burndown/:projectId
```

**Logic tính toán:**
```js
// Ideal: linear từ totalTasks → 0 (start_date → end_date)
// Actual: foreach day in range, count remaining = total - done_before_that_day - cancelled_before_that_day
```

---

### 2.4. Fix ProjectFinancialsTable — Bỏ Mock Data

#### [MODIFY] [ProjectFinancialsTable.jsx](file:///d:/CODE/tri/housef/client/src/features/reports/components/ProjectFinancialsTable.jsx)

Xóa logic mock:
```diff
- const mockBudget = Math.max(100000000, parseInt(row.totalTasks) * 5000000);
- const mockCost = Math.max(80000000, parseInt(row.tasksDone) * 5500000);
- const variance = mockBudget - mockCost;
+ const budget = row.budget || 0;
+ const actualCost = row.actualCost || 0;
+ const variance = row.variance || (budget - actualCost);
```

Backend `projectMetrics` query đã có `budget`, `actualCost`, `variance` — chỉ cần frontend dùng đúng.

---

### 2.5. Budget Variance Waterfall Chart (BOD)

#### [NEW] [BudgetWaterfallChart.jsx](file:///d:/CODE/tri/housef/client/src/features/reports/components/BudgetWaterfallChart.jsx)

Waterfall chart — mỗi bar = 1 dự án, hiển thị độ lệch ngân sách.

**Layout:**
```
         Budget    ███████████████ (baseline)
Project A         ████████████ (-15% tiết kiệm, green)
Project B         ████████████████████ (+20% vượt, red)
Project C         █████████████ (-5%, green)
         Net      ████████████████ (tổng variance)
```

---

## Phase 3 — Advanced Analytics (Ngày 7-10)

---

### 3.1. Workload Heatmap (BOD + Manager)

#### [NEW] [WorkloadHeatmap.jsx](file:///d:/CODE/tri/housef/client/src/features/reports/components/WorkloadHeatmap.jsx)

CSS Grid heatmap — rows = nhân viên, cols = dự án, cell color = task count.

**Color scale:**
```
0 tasks    → #1a1a1a (dark)
1-3 tasks  → #2d4a3e (green tint)
4-6 tasks  → #545f74 (primary)
7-9 tasks  → #b8860b (warning)
10+ tasks  → #dc2626 (overload)
```

#### [NEW] Backend endpoint

```
GET /api/v1/reports/workload
```

```sql
SELECT 
  u.id as "userId", u.full_name as "userName", u.department,
  p.id as "projectId", p.name as "projectName",
  COUNT(t.id) FILTER (WHERE t.status NOT IN ('DONE', 'CANCELLED'))::int as "activeTasks"
FROM users u
CROSS JOIN projects p
LEFT JOIN tasks t ON t.assignee_id = u.id AND t.project_id = p.id AND t.deleted_at IS NULL
WHERE u.role IN ('STAFF', 'MANAGER') AND u.deleted_at IS NULL
  AND p.status = 'IN_PROGRESS' AND p.deleted_at IS NULL
GROUP BY u.id, u.full_name, u.department, p.id, p.name
HAVING COUNT(t.id) FILTER (WHERE t.status NOT IN ('DONE', 'CANCELLED')) > 0
ORDER BY u.department, u.full_name;
```

---

### 3.2. Task Flow Sankey Diagram (BOD + Manager)

#### [NEW] [TaskFlowChart.jsx](file:///d:/CODE/tri/housef/client/src/features/reports/components/TaskFlowChart.jsx)

Custom SVG Sankey diagram hiển thị luồng chuyển trạng thái task.

**Data từ Activity_Logs:**
```sql
SELECT 
  details->>'fromStatus' as "from",
  details->>'toStatus' as "to",
  COUNT(*)::int as "count"
FROM activity_logs
WHERE action = 'STATUS_CHANGE' AND entity_type = 'TASK'
GROUP BY "from", "to";
```

---

### 3.3. Gauge Chart — Overall Company KPI (BOD)

#### [NEW] [GaugeChart.jsx](file:///d:/CODE/tri/housef/client/src/features/reports/components/GaugeChart.jsx)

Custom SVG gauge (speedometer) — tính avg KPI toàn công ty.

**SVG approach:**
```jsx
// Semi-circle SVG arc
// Needle rotation = (kpiScore / 100) * 180 degrees
// 5 color zones matching Performance Labels (Section 5.3.3)
```

---

## Phase 4 — Staff Personal Analytics + Polish (Ngày 11-14)

---

### 4.1. Staff Personal Radar (Mobile-first)

#### [NEW] [PersonalKPICard.jsx](file:///d:/CODE/tri/housef/client/src/features/dashboard/components/PersonalKPICard.jsx)

Radar chart nhỏ gọn cho STAFF xem trên mobile dashboard.

**Mobile-optimized:**
- Width: 100% viewport
- Touch-friendly labels
- Below radar: 5 dòng text chi tiết từng metric
- Color: Performance label color (Gold/Green/Yellow/Orange/Red)

#### [NEW] Backend endpoint (cá nhân hóa)

```
GET /api/v1/reports/kpi/me
```

Trả về KPI của chính user đang đăng nhập.

---

### 4.2. Monthly Progress Bar (Staff)

#### [NEW] [MonthlyProgressChart.jsx](file:///d:/CODE/tri/housef/client/src/features/dashboard/components/MonthlyProgressChart.jsx)

Bar chart đơn giản — tasks hoàn thành theo tuần trong tháng hiện tại.

---

### 4.3. Reports Page Restructure

#### [MODIFY] [Reports.jsx](file:///d:/CODE/tri/housef/client/src/features/reports/pages/Reports.jsx)

Restructure tabs:
```
Tab 1: "Tổng quan"      → Gauge + KPI Trend + Radar (BOD)
Tab 2: "Nhân sự (KPI)"  → Staff Table + Radar Detail (existing + enhanced)
Tab 3: "Dự án"          → Project Status + Financials + Burndown
Tab 4: "Phân bổ"        → Workload Heatmap + Task Flow
```

Mỗi tab chỉ hiện cho role phù hợp:
- BOD: All tabs (read-only)
- Manager: Tab 1-3
- Staff: Redirect to personal KPI view

---

## Verification Plan

### Automated Tests

```bash
# Backend: Test new API endpoints
yarn test --grep "report"

# Frontend: Build check
cd client && npm run build
```

### Browser Testing

1. Login as **BOD** → Navigate to Reports → Verify all 4 tabs render correctly
2. Login as **MANAGER** → Open a Project → Check Gantt chart + Burndown
3. Login as **STAFF** → Dashboard → Check Personal Radar + Monthly Progress
4. **Mobile viewport** (375px) → Login as STAFF → Verify radar is touch-friendly
5. **Empty state** → Test all charts with 0 data → Should show graceful fallbacks

### Manual Verification

- Kiểm tra Radar chart 5 trục hiển thị đúng với data thật
- Kiểm tra Gantt chart today marker đúng vị trí
- Export CSV vẫn hoạt động sau restructure
- Performance: Reports page load < 2s với 50+ tasks

---

## Resolved Questions

> [!NOTE]
> **Q1: Gantt chart placement** → ✅ **Option A** — Tab mới "Timeline" trong Project Detail (bên cạnh Kanban/Table).

> [!NOTE]
> **Q2: Branch filter cho KPI Trend** → ✅ **Có** — Chi nhánh là trường quan trọng trong đánh giá dữ liệu. Đã thêm `branch` filter vào API `/reports/kpi/trend` và tất cả các report liên quan.

> [!NOTE]
> **Q3: Activity_Logs schema** → ✅ **Confirmed** — `task.service.js` (line 253-257) đã lưu `{ from: oldStatus, to: newStatus }` trong `details` JSONB khi `STATUS_CHANGE`. Sankey diagram có thể query trực tiếp `details->>'from'` và `details->>'to'`.
