# Task Management — Housef Diagram & Analytics

> **Tổng quan:** 4 Phases | 15 Diagrams | ~14 ngày phát triển
> **Tracking:** Đánh `[x]` khi hoàn thành, `[/]` khi đang làm

---

## Phase 1 — Quick Wins (Ngày 1-2)

### 1.1. Radar Chart — KPI Breakdown
- [x] **Backend:** Bổ sung computed fields vào `staffQuery` trong `report.service.js`
  - [x] Thêm `completionRate` = `tasksDone / totalTasks * 100`
  - [x] Thêm `firstTimePassRate` = `% tasks DONE với rejection_count = 0`
  - [x] Thêm `onTimeRate` = `% tasks submitted_at <= due_date`
  - [x] Test query trên Supabase SQL Editor
- [x] **Frontend:** Tạo `RadarKPIChart.jsx` trong `client/src/features/reports/components/`
  - [x] Import `RadarChart, PolarGrid, PolarAngleAxis, Radar` từ Recharts
  - [x] 5 trục: Quality, Timeliness, PassRate, Evidence, Completion
  - [x] Support `compareData` prop cho overlay 2 datasets
  - [x] Responsive: thu nhỏ trên mobile
- [x] **Integration:** Tích hợp vào `Reports.jsx` tab KPI
  - [x] Click vào dòng trong `StaffKPITable` → hiện Radar bên cạnh
  - [x] State management: `selectedStaff`
- [x] **Test:** Build passed, verify data hiển thị đúng với 1 nhân viên có reviews

### 1.2. Task Priority Distribution — Donut Chart
- [x] **Backend:** Thêm priority distribution vào `getProjectMetrics()`
  - [x] Query: `SELECT priority, COUNT(*) FROM tasks GROUP BY priority`
  - [x] Trả về trong response `priorityDistribution`
- [x] **Frontend:** Tạo `TaskPriorityChart.jsx`
  - [x] Donut chart (Recharts PieChart, innerRadius=60)
  - [x] 4 segments: URGENT(đỏ), HIGH(cam), MEDIUM(primary), LOW(xám)
  - [x] Center text: tổng số tasks
- [x] **Integration:** Thêm vào Reports page, tab "Tài chính & Tiến độ"
- [x] **Test:** Build passed

### 1.3. Project Status Stacked Bar
- [x] **Frontend:** Tạo `ProjectStatusChart.jsx`
  - [x] Horizontal stacked bar dùng data `statusSummary` (đã có từ backend)
  - [x] 4 colors: PLANNING(xám), IN_PROGRESS(primary), COMPLETED(xanh), CANCELLED(đỏ)
- [x] **Integration:** Thêm vào Reports page tab "Tài chính & Tiến độ"
- [x] **Test:** Build passed

### 1.4. Fix ProjectFinancialsTable Mock Data
- [x] Xóa mock `mockBudget`/`mockCost` logic
- [x] Dùng `row.budget`, `row.actualCost`, `row.variance` thật từ API
- [x] Handle null budget: hiển thị "Chưa cập nhật"
- [x] Fix field name `projectName` → `name`

### Phase 1 Checkpoint
- [x] `npm run build` — no errors
- [ ] Reports page loads < 2s
- [ ] All new charts hiển thị correctly trên Desktop (1440px)
- [ ] All new charts responsive trên Tablet (768px)

---

## Phase 2 — Core Analytics (Ngày 3-6)

### 2.1. KPI Trend Line Chart
- [x] **Backend:** Tạo `getKPITrend()` function trong `report.service.js`
  - [x] SQL query group by `DATE_TRUNC('month', completed_at)` + `department` + `branch`
  - [x] Áp dụng đúng 4-criteria weighted formula từ spec (5.3.2)
  - [x] Support filter: `months` (3/6/12), `department`, `branch` (**chi nhánh quan trọng**)
  - [x] Pivot data to `{ period, DESIGN: score, TECHNICAL: score, ... }` format
- [x] **Backend:** Thêm route `GET /reports/kpi/trend`
  - [x] Thêm vào `report.routes.js`
  - [x] Thêm controller function `getKPITrend` vào `report.controller.js`
  - [x] Accept query params: `months`, `department`, `branch`
- [x] **Frontend:** Tạo `KPITrendChart.jsx`
  - [x] Multi-line chart (Recharts LineChart)
  - [x] Dynamic lines per department detected from data
  - [x] Button group filter: khoảng thời gian (3/6/12 tháng)
  - [x] Dropdown filter: chi nhánh (branch) — dùng BRANCH_LABELS
  - [x] Tooltip synced với Blueprint Aesthetic
  - [x] Empty state: "Chưa đủ dữ liệu để hiển thị xu hướng"
- [x] **Integration:** Reports → Tab "Xu hướng" (mới)
- [x] **Test:** Build passed

### 2.2. Gantt Chart — Project Timeline
- [x] **Frontend:** Tạo `GanttChart.jsx` trong `client/src/features/projects/components/`
  - [x] Pure CSS Grid layout (không thêm dependency)
  - [x] Left column: Task names (sorted by status + due date)
  - [x] Right area: Horizontal bars (proportional to date range)
  - [x] Today marker: dashed red vertical line
  - [x] Bar colors synced với TASK_STATUS_LABELS colors
  - [x] Hover tooltip: task name, assignee, dates
  - [x] Horizontal scroll for long projects
  - [x] Weekend shading, month separators
  - [x] Overdue tasks: red + pulse animation
  - [x] Auto-scroll to today on mount
- [x] **Integration:** Project Detail page → Tab "Timeline"
  - [x] Tab navigation: Kanban | **Timeline**
  - [x] State-based tab switching
- [x] **Test:** Build passed

### 2.3. Burndown Chart
- [x] **Backend:** Tạo `getBurndown(projectId)` trong `report.service.js`
  - [x] Query: daily task completion count
  - [x] Tính ideal line: linear từ total → 0
  - [x] Tính actual line: remaining tasks per day
- [x] **Backend:** Thêm route `GET /reports/burndown/:projectId`
- [x] **Frontend:** Tạo `BurndownChart.jsx`
  - [x] Area chart (Recharts AreaChart)
  - [x] Ideal line: dashed grey
  - [x] Actual line: solid primary with fill
  - [x] Annotations: today red dashed marker
  - [x] Date formatting DD/MM, smart tick intervals
- [x] **Integration:** Project Detail → Tab Timeline (below Gantt)
  - [x] Lazy loading: only fetch when timeline tab active
- [x] **Test:** Build passed

### 2.4. Fix ProjectFinancialsTable Mock Data
- [x] *(Đã hoàn thành trong Phase 1)*

### 2.5. Budget Waterfall Chart
- [x] **Frontend:** Tạo `BudgetWaterfallChart.jsx`
  - [x] Bar chart: positive (green-400), negative (red-400)
  - [x] Baseline = 0 reference line
  - [x] Net total variance header
  - [x] VND format (B/M/K abbreviations)
- [x] **Integration:** Reports → Tab "Tài chính & Tiến độ"
- [x] **Test:** Build passed

### Phase 2 Checkpoint
- [x] `npm run build` — no errors (2449 modules, 713ms)
- [x] New API endpoints: `/kpi/trend`, `/burndown/:projectId`
- [ ] Gantt chart → deferred to Project Detail integration
- [ ] Burndown integration → deferred to Project Detail integration
- [x] ProjectFinancialsTable shows real data
- [ ] Burndown chart handles edge case: project with 0 completed tasks
- [ ] ProjectFinancialsTable shows real data (no mock)

---

## Phase 3 — Advanced Analytics (Ngày 7-10)

### 3.1. Workload Heatmap
- [ ] **Backend:** Tạo `getWorkloadMatrix()` trong `report.service.js`
  - [ ] CROSS JOIN users × projects → count active tasks per cell
  - [ ] Filter: only active staff + in-progress projects
- [ ] **Backend:** Thêm route `GET /reports/workload`
- [ ] **Frontend:** Tạo `WorkloadHeatmap.jsx`
  - [ ] CSS Grid: rows=employees, cols=projects
  - [ ] Cell color scale: grey→green→primary→orange→red
  - [ ] Hover: show exact task count
  - [ ] Row header: employee name + department badge
  - [ ] Column header: project name (truncated)
- [ ] **Integration:** Reports → Tab "Phân bổ" (mới)
- [ ] **Test:** Verify with 5+ employees × 3+ projects

### 3.2. Task Flow Sankey Diagram
- [x] **Pre-check:** ✅ Confirmed — `task.service.js` line 253-257 lưu `{ from: oldStatus, to: newStatus }` trong `details` JSONB
  - [x] Fields: `details->>'from'` và `details->>'to'` đã sẵn sàng
  - [x] Không cần update logger middleware
- [ ] **Backend:** Tạo `getTaskFlow()` trong `report.service.js`
  - [ ] Aggregate transitions: from → to → count
- [ ] **Backend:** Thêm route `GET /reports/flow`
- [ ] **Frontend:** Tạo `TaskFlowChart.jsx`
  - [ ] Custom SVG Sankey (5 nodes: TODO, IN_PROGRESS, PENDING_REVIEW, DONE, CANCELLED)
  - [ ] Link thickness = transition count
  - [ ] Animated flow effect
- [ ] **Integration:** Reports → Tab "Phân bổ"
- [ ] **Test:** Verify flow arrows match actual transition data

### 3.3. Gauge Chart — Overall Company KPI
- [ ] **Frontend:** Tạo `GaugeChart.jsx`
  - [ ] Custom SVG semi-circle
  - [ ] 5 color zones matching spec Performance Labels (5.3.3)
  - [ ] Animated needle pointing to current score
  - [ ] Center text: score number + label (e.g., "78 — Good")
- [ ] **Integration:** Reports → Tab "Tổng quan" → Hero section
- [ ] **Test:** Verify gauge updates when KPI changes
- [ ] **Test:** Verify 5 color zones boundaries: 0-39, 40-59, 60-74, 75-89, 90-100

### Phase 3 Checkpoint
- [ ] `npm run build` — no errors
- [ ] Heatmap renders correctly with real data
- [ ] Sankey diagram gracefully handles missing transition data
- [ ] Gauge needle animation is smooth (60fps)

---

## Phase 4 — Staff Personal + Polish (Ngày 11-14)

### 4.1. Staff Personal Radar (Mobile-first)
- [ ] **Backend:** Tạo endpoint `GET /reports/kpi/me`
  - [ ] Reuse `staffQuery` logic nhưng filter `WHERE u.id = :userId`
  - [ ] Return 5 KPI dimensions normalized 0-100
- [ ] **Frontend:** Tạo `PersonalKPICard.jsx` trong `dashboard/components/`
  - [ ] Compact radar chart (240px × 240px)
  - [ ] Below radar: 5 metric rows with progress bars
  - [ ] Performance label badge (Excellent/Good/...)
  - [ ] Touch-friendly, no hover-dependent interactions
- [ ] **Integration:** Staff Dashboard → New section below metric cards
- [ ] **Test:** Mobile viewport (375px) — verify readability

### 4.2. Monthly Progress Bar Chart (Staff)
- [ ] **Frontend:** Tạo `MonthlyProgressChart.jsx`
  - [ ] Simple bar chart: 4 bars (Tuần 1-4)
  - [ ] Data: count tasks completed per week in current month
  - [ ] Compact design for mobile
- [ ] **Integration:** Staff Dashboard → Below PersonalKPICard
- [ ] **Test:** Verify week calculation respects month boundaries

### 4.3. Reports Page Restructure
- [ ] **Frontend:** Restructure `Reports.jsx` tab system
  - [ ] Tab 1: "Tổng quan" → Gauge + KPI Trend + Radar (BOD only)
  - [ ] Tab 2: "Nhân sự (KPI)" → Staff Table + Radar Detail (existing + enhanced)
  - [ ] Tab 3: "Dự án" → Project Status + Financials + Burndown
  - [ ] Tab 4: "Phân bổ" → Workload Heatmap + Task Flow
- [ ] **Frontend:** Role-based tab visibility
  - [ ] BOD: All 4 tabs
  - [ ] MANAGER: Tabs 1-3
  - [ ] STAFF: Redirect to personal KPI view
  - [ ] ADMIN: All 4 tabs
- [ ] **Test:** Login as each role → verify correct tabs visible

### 4.4. Dashboard Enhancement
- [ ] **Frontend:** Sửa `Dashboard.jsx`
  - [ ] BOD view: Thêm mini KPI Trend sparkline + Gauge
  - [ ] Manager view: Thêm overdue tasks alert card
  - [ ] Staff view: Thêm PersonalKPICard + MonthlyProgress
- [ ] **Test:** Verify role-based rendering

### 4.5. Final Polish
- [ ] Consistent color scheme across all charts (Housef palette)
- [ ] Loading skeletons cho tất cả chart components
- [ ] Empty states cho tất cả chart components
- [ ] Smooth animations (fade-in, slide-up) cho chart renders
- [ ] Export CSV vẫn hoạt động sau restructure
- [ ] Accessibility: chart labels readable, color-blind safe
- [ ] Performance audit: Reports page load < 2s with 100+ tasks

### Phase 4 Checkpoint
- [ ] `npm run build` — no errors
- [ ] Full E2E: BOD login → Reports → all tabs → export
- [ ] Full E2E: Manager login → Project Detail → Gantt + Burndown
- [ ] Full E2E: Staff login (mobile) → Dashboard → Personal KPI
- [ ] All charts have loading + empty states
- [ ] Screenshot all charts for documentation

---

## Summary Metrics

| Phase | Items | Est. Days | New Files | Modified Files |
|---|---|---|---|---|
| Phase 1 | 4 diagrams | 2 | 3 components | 1 service |
| Phase 2 | 5 diagrams | 4 | 5 components + 1 bar + 1 header | 3 backend + 1 frontend |
| Phase 3 | 3 diagrams | 4 | 3 components | 2 backend |
| Phase 4 | 3 diagrams + polish | 4 | 3 components | 2 pages |
| **Total** | **15 diagrams** | **~14 days** | **~16 files** | **~9 files** |
