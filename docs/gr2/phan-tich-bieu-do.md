# 📊 Phân Tích Diagram/Chart Tích Hợp Cho Housef
## Góc nhìn Hệ Thống Thông Tin Quản Lý (MIS)

---

## 1. Tổng Quan Hiện Trạng

### Hệ thống hiện có (✅ Đã triển khai)

| Component | Loại Chart | Data Source |
|---|---|---|
| `KPIDashboardCharts` | **Bar Chart** (Recharts) — Khối lượng theo bộ phận | `departmentMetrics` |
| `KPIDashboardCharts` | **Donut/Pie Chart** — Tỷ trọng năng suất | `departmentMetrics.tasksDone` |
| `KpiBarChart` | **Horizontal Bar** (CSS) — KPI nhân viên | `kpiUsers` (dashboard) |
| `StaffKPITable` | **Data Table** — Hiệu suất cá nhân | `staffMetrics` |
| `ProjectFinancialsTable` | **Data Table** — Tài chính & tiến độ dự án | `projectMetrics` |
| `StatCard` (x4) | **KPI Cards** — Dự án active, chờ review, quá hạn, hoàn thành | `dashboardMetrics` |

### Nhận xét thiếu sót (Gap Analysis)

> [!WARNING]
> Hệ thống hiện tại **thiếu nghiêm trọng** các biểu đồ phân tích chiến lược mà BOD/Manager cần cho việc ra quyết định. Theo mô hình MIS, hệ thống mới chỉ đáp ứng cấp **TPS (Transaction Processing System)** — hiển thị dữ liệu giao dịch. Chưa đạt cấp **DSS (Decision Support System)** hay **EIS (Executive Information System)**.

---

## 2. Đề Xuất Diagram Theo Vai Trò

### 🔷 Tầng MIS: Phân loại theo Kim tự tháp Anthony

```mermaid
graph TB
    subgraph "Strategic Level (BOD)"
        A["EIS — Executive Information System"]
        A1["Trend Analysis"]
        A2["KPI Scorecard"]
        A3["Resource Allocation"]
    end
    subgraph "Tactical Level (MANAGER)"
        B["DSS — Decision Support System"]
        B1["Project Monitoring"]
        B2["Performance Tracking"]
        B3["Workflow Bottleneck"]
    end
    subgraph "Operational Level (STAFF)"
        C["TPS — Transaction Processing System"]
        C1["Personal Task View"]
        C2["Evidence Status"]
        C3["Review Feedback"]
    end
    A --> B --> C
    style A fill:#e1c299,color:#000
    style B fill:#545f74,color:#fff
    style C fill:#2c3437,color:#fff
```

---

## 3. Chi Tiết 15 Diagram Đề Xuất

---

### 📊 NHÓM A — BOD (Board of Directors) — Executive Dashboard

> Mục tiêu: **Cung cấp cái nhìn bao quát (bird's-eye view)** để ra quyết định chiến lược.
> Lý thuyết MIS: **Executive Information System (EIS)** + **Balanced Scorecard**

---

#### A1. 📈 KPI Trend Line Chart (Xu hướng KPI theo thời gian)

**Loại:** Multi-Line Chart | **Thư viện:** Recharts `<LineChart>`
**Mục đích:** Theo dõi xu hướng KPI nhân sự/bộ phận qua các tháng/quý.

```
Trục X: Thời gian (Tháng 1, Tháng 2, ..., Quý I, Quý II)
Trục Y: Điểm KPI trung bình (0-100)
Lines: Mỗi line = 1 bộ phận (DESIGN, TECHNICAL, CONSTRUCTION)
```

**Data cần từ backend:**
```sql
SELECT 
  DATE_TRUNC('month', t.completed_at) as period,
  u.department,
  AVG(tsv.final_score) as avg_kpi
FROM task_scores_view tsv
JOIN tasks t ON tsv.task_id = t.id
JOIN users u ON t.assignee_id = u.id
WHERE t.status = 'DONE'
GROUP BY period, u.department
ORDER BY period;
```

**Giá trị MIS:** Phát hiện xu hướng suy giảm chất lượng sớm → can thiệp kịp thời. Đây là chức năng **Trend Analysis** cốt lõi của EIS.

| Status | Priority |
|---|---|
| 🔴 Chưa có | ⭐⭐⭐⭐⭐ **Bắt buộc** |

---

#### A2. 🕸️ Radar Chart — KPI Breakdown (Phân tích đa chiều)

**Loại:** Radar/Spider Chart | **Thư viện:** Recharts `<RadarChart>`
**Mục đích:** So sánh năng lực đa chiều giữa các bộ phận hoặc nhân viên.

```
5 trục:
  - Quality Score (Chất lượng thi công) — 30%
  - Timeliness (Đúng hạn) — 30%
  - First-time Pass Rate (Lần đầu đạt) — 20%
  - Evidence Quality (Chất lượng hồ sơ) — 20%
  - Completion Rate (Tỷ lệ hoàn thành) — tính ở user-level
```

**Giá trị MIS:** Balanced Scorecard approach — nhìn nhân viên/bộ phận trên nhiều chiều, không chỉ 1 con số KPI. **System docs (5.3.5)** đã yêu cầu: *"Staff results view: Shows final_score + breakdown of 5 criteria as radar chart"*.

> [!IMPORTANT]
> Đây là diagram **đã có trong spec** (Section 5.3.5) nhưng **chưa được implement**!

| Status | Priority |
|---|---|
| 🔴 Chưa có (spec đã yêu cầu) | ⭐⭐⭐⭐⭐ **Bắt buộc** |

---

#### A3. 🔥 Heatmap — Workload Distribution (Bản đồ nhiệt phân bổ công việc)

**Loại:** Heatmap Grid | **Thư viện:** Custom CSS Grid hoặc `nivo/heatmap`
**Mục đích:** Hiển thị ai đang overload, ai underload, theo bộ phận & dự án.

```
Trục X: Dự án (Project A, B, C...)
Trục Y: Nhân viên (hoặc Bộ phận)
Màu: Số lượng task active (đỏ = quá tải, xanh = bình thường, xám = rảnh)
```

**Data cần:** Cross-join `Users × Projects` → count tasks per cell.

**Giá trị MIS:** **Resource planning** — phát hiện bottleneck nhân sự. Theo lý thuyết **Critical Path Method (CPM)** trong quản lý dự án.

| Status | Priority |
|---|---|
| 🔴 Chưa có | ⭐⭐⭐⭐ Rất quan trọng |

---

#### A4. 📊 Stacked Bar Chart — Project Status Distribution

**Loại:** Stacked Bar Chart | **Thư viện:** Recharts `<BarChart>` với stacked bars
**Mục đích:** Tổng quan trạng thái tất cả dự án theo thời gian.

```
Trục X: Tháng
Trục Y: Số lượng dự án
Segments: PLANNING | IN_PROGRESS | COMPLETED | CANCELLED
```

**Data cần:** `statusSummary` đã có trong `report.service.js`, chỉ cần thêm dimension thời gian.

**Giá trị MIS:** **Portfolio Management** — theo dõi pipeline dự án của công ty.

| Status | Priority |
|---|---|
| 🟡 Có data, chưa có chart | ⭐⭐⭐ Quan trọng |

---

#### A5. 💰 Budget vs Actual — Waterfall Chart

**Loại:** Waterfall/Cascade Chart | **Thư viện:** Recharts custom hoặc `nivo`
**Mục đích:** So sánh ngân sách dự kiến vs chi phí thực tế — phương sai (variance).

```
Mỗi bar = 1 dự án
Bar xanh = tiết kiệm (under budget)
Bar đỏ = vượt ngân sách (over budget)  
Đường tham chiếu = Budget line
```

**Data có sẵn:** `projectMetrics` đã có `budget`, `actualCost`, `variance` trong backend.

> [!NOTE]
> `ProjectFinancialsTable` hiện đang dùng **mock data** (`mockBudget`, `mockCost`). Cần chuyển sang dùng `budget` & `actual_cost` thật từ DB.

| Status | Priority |
|---|---|
| 🟡 Có data (mock), chưa có chart | ⭐⭐⭐⭐ Rất quan trọng |

---

#### A6. 🎯 Gauge Chart — Company Overall KPI

**Loại:** Gauge/Speedometer | **Thư viện:** Custom SVG hoặc `recharts-gauge`
**Mục đích:** Hiển thị KPI tổng thể công ty dưới dạng đồng hồ đo.

```
Thang: 0 — 100
Vùng đỏ: 0-39 (Below Standard)
Vùng cam: 40-59 (Needs Improvement)
Vùng vàng: 60-74 (Satisfactory)
Vùng xanh: 75-89 (Good)
Vùng vàng kim: 90-100 (Excellent)
```

**Giá trị MIS:** **Drill-down starting point** — BOD click vào gauge → xem chi tiết từng bộ phận → từng nhân viên. Đây là pattern **EIS Drill-Down** kinh điển.

| Status | Priority |
|---|---|
| 🔴 Chưa có | ⭐⭐⭐ Quan trọng |

---

### 📊 NHÓM B — MANAGER — Tactical Dashboard

> Mục tiêu: **Theo dõi tiến độ dự án, hiệu suất đội nhóm, phát hiện rủi ro sớm.**
> Lý thuyết MIS: **Decision Support System (DSS)** + **Management by Exception**

---

#### B1. 📅 Gantt Chart — Project Timeline

**Loại:** Gantt/Timeline Bar | **Thư viện:** Custom CSS hoặc `frappe-gantt`
**Mục đích:** Hiển thị timeline tất cả tasks trong 1 project theo trục thời gian.

```
Trục Y: Task list (theo department grouping)
Trục X: Timeline (ngày)
Bar: Thời gian thực hiện (start → due_date)
Marker: Ngày hiện tại (vertical red line)
Color: Task status (TODO=xám, IN_PROGRESS=xanh, DONE=primary, OVERDUE=đỏ)
```

**Data:** `Tasks` table — `created_at`, `due_date`, `completed_at`, `status`.

**Giá trị MIS:** **Critical Path Analysis** — Manager thấy ngay task nào đang blocking tiến độ. Đây là công cụ quản lý dự án cấp **tactical**.

| Status | Priority |
|---|---|
| 🔴 Chưa có | ⭐⭐⭐⭐⭐ **Bắt buộc** |

---

#### B2. 🌊 Flow Diagram — Task State Machine Visualization

**Loại:** Sankey/Flow Diagram | **Thư viện:** `nivo/sankey` hoặc custom SVG
**Mục đích:** Hiển thị luồng chuyển trạng thái task qua các stage.

```
TODO → IN_PROGRESS → PENDING_REVIEW → DONE
                           ↓
                    (REJECTED → back to IN_PROGRESS)

Node size = Số task ở trạng thái đó
Link thickness = Số lượng chuyển đổi
```

**Data cần:** Count tasks by status + count transitions (từ `Activity_Logs` với `action = STATUS_CHANGE`).

**Giá trị MIS:** **Process Mining** — phát hiện workflow bottleneck. Nếu nhiều task "kẹt" ở PENDING_REVIEW → Manager biết cần tăng tốc review.

| Status | Priority |
|---|---|
| 🔴 Chưa có | ⭐⭐⭐ Quan trọng |

---

#### B3. 🏗️ Kanban Burndown Chart

**Loại:** Area/Line Chart | **Thư viện:** Recharts `<AreaChart>`
**Mục đích:** Tracking số task remaining theo thời gian cho 1 project.

```
Trục X: Ngày (từ start_date → end_date)
Trục Y: Số task remaining (tổng - done - cancelled)
Đường lý tưởng: Linear burndown (đường thẳng từ total → 0)
Đường thực tế: Actual remaining
```

**Giá trị MIS:** **Earned Value Management (EVM)** — so sánh kế hoạch vs thực tế. Nếu đường thực tế > đường lý tưởng → project đang trễ.

| Status | Priority |
|---|---|
| 🔴 Chưa có | ⭐⭐⭐⭐ Rất quan trọng |

---

#### B4. 🥧 Task Distribution Pie Chart (theo Priority)

**Loại:** Donut Chart | **Thư viện:** Recharts `<PieChart>`
**Mục đích:** Phân bổ task theo priority trong 1 dự án.

```
Segments: URGENT | HIGH | MEDIUM | LOW
Label: Số lượng + %
Center text: Tổng tasks
```

**Giá trị MIS:** **Risk Assessment** — Quá nhiều URGENT → project đang cháy. Healthy project nên có pyramid-shape distribution.

| Status | Priority |
|---|---|
| 🔴 Chưa có | ⭐⭐⭐ Quan trọng |

---

#### B5. 👥 Team Performance Comparison — Grouped Bar Chart

**Loại:** Grouped Bar Chart | **Thư viện:** Recharts `<BarChart>`
**Mục đích:** So sánh hiệu suất giữa các thành viên trong project.

```
Trục X: Nhân viên
Bars (grouped): Quality | Timeliness | First-time Pass | Evidence
Color-coded by performance level
```

**Data:** `staffMetrics` đã có, chỉ cần filter theo `project_id`.

| Status | Priority |
|---|---|
| 🟡 Có data, chưa có chart | ⭐⭐⭐⭐ Rất quan trọng |

---

### 📊 NHÓM C — STAFF — Operational Dashboard

> Mục tiêu: **Xem nhanh task cá nhân, feedback, và tự đánh giá hiệu suất.**
> Lý thuyết MIS: **Transaction Processing System (TPS)**

---

#### C1. 🕸️ Personal Radar Chart — Self KPI

**Loại:** Radar Chart | **Thư viện:** Recharts `<RadarChart>`
**Mục đích:** Staff tự nhìn điểm mạnh/yếu của mình trên 5 chiều KPI.

> [!IMPORTANT]
> Đã được **yêu cầu trong spec** (Section 5.3.5): *"Staff results view: Shows final_score + breakdown of 5 criteria as **radar chart**"*

| Status | Priority |
|---|---|
| 🔴 Chưa có (spec đã yêu cầu) | ⭐⭐⭐⭐⭐ **Bắt buộc** |

---

#### C2. 📊 Monthly Progress Bar Chart — Personal Stats

**Loại:** Vertical Bar Chart | **Thư viện:** Recharts hoặc CSS
**Mục đích:** Số task hoàn thành theo tuần/tháng.

```
Trục X: Tuần 1, Tuần 2, Tuần 3, Tuần 4
Trục Y: Số task hoàn thành
Bar color: Gradient primary → primary_dim
```

| Status | Priority |
|---|---|
| 🔴 Chưa có | ⭐⭐⭐ Quan trọng |

---

#### C3. ⏱️ Timeline — Personal Activity Feed

**Loại:** Vertical Timeline | **Thư viện:** Custom CSS
**Mục đích:** Dòng thời gian các hoạt động cá nhân (submit evidence, nhận review, status change).

**Đã có một phần** trong Dashboard (`Activity Feed` bên phải), nhưng chưa có cho STAFF view cá nhân.

| Status | Priority |
|---|---|
| 🟡 Có một phần | ⭐⭐ Bổ sung |

---

## 4. Ma Trận Tổng Hợp — Role × Diagram

| # | Diagram | BOD | Manager | Staff | Status | Priority |
|---|---|:---:|:---:|:---:|---|---|
| A1 | KPI Trend Line | ✅ | ✅ | | 🔴 | ⭐⭐⭐⭐⭐ |
| A2 | Radar Chart (KPI Breakdown) | ✅ | ✅ | ✅ | 🔴 | ⭐⭐⭐⭐⭐ |
| A3 | Workload Heatmap | ✅ | ✅ | | 🔴 | ⭐⭐⭐⭐ |
| A4 | Stacked Bar (Project Status) | ✅ | | | 🟡 | ⭐⭐⭐ |
| A5 | Budget Waterfall | ✅ | ✅ | | 🟡 | ⭐⭐⭐⭐ |
| A6 | Gauge (Overall KPI) | ✅ | | | 🔴 | ⭐⭐⭐ |
| B1 | Gantt Chart (Timeline) | | ✅ | ✅ | 🔴 | ⭐⭐⭐⭐⭐ |
| B2 | Task Flow (Sankey) | ✅ | ✅ | | 🔴 | ⭐⭐⭐ |
| B3 | Burndown Chart | | ✅ | | 🔴 | ⭐⭐⭐⭐ |
| B4 | Task Priority Pie | | ✅ | | 🔴 | ⭐⭐⭐ |
| B5 | Team Performance Bar | | ✅ | | 🟡 | ⭐⭐⭐⭐ |
| C1 | Personal Radar (Self KPI) | | | ✅ | 🔴 | ⭐⭐⭐⭐⭐ |
| C2 | Monthly Progress Bar | | | ✅ | 🔴 | ⭐⭐⭐ |
| C3 | Personal Timeline | | | ✅ | 🟡 | ⭐⭐ |

---

## 5. Mapping Theo Mô Hình MIS

```mermaid
graph LR
    subgraph "Data Layer (TPS)"
        DB["PostgreSQL<br/>Tasks, Reviews, Evidences"]
        VIEW["task_scores_view<br/>Computed KPI"]
    end
    subgraph "Processing Layer (DSS)"
        SVC["report.service.js<br/>Aggregation Queries"]
        API["REST API<br/>/api/v1/reports/*"]
    end
    subgraph "Presentation Layer (EIS)"
        DASH["Dashboard<br/>StatCards + Activity"]
        RPT["Reports Page<br/>Charts + Tables"]
        NEW["🆕 Proposed Diagrams<br/>Gantt, Radar, Heatmap..."]
    end
    DB --> VIEW --> SVC --> API --> DASH
    API --> RPT
    API --> NEW
    style NEW fill:#e1c299,color:#000,stroke:#584324,stroke-width:2px
```

### Phân loại theo framework MIS:

| Cấp MIS | Vai trò | Diagrams | Đặc điểm |
|---|---|---|---|
| **EIS** (Executive) | BOD | A1, A2, A3, A4, A5, A6 | Tổng hợp, xu hướng, drill-down |
| **DSS** (Decision Support) | Manager | B1, B2, B3, B4, B5 | What-if, monitoring, comparison |
| **TPS** (Transaction) | Staff | C1, C2, C3 | Cá nhân, real-time, feedback loop |

---

## 6. Lộ Trình Đề Xuất (Implementation Roadmap)

### Phase 1 — Quick Wins (1-2 ngày)
> Diagrams đã có data sẵn, chỉ cần thêm chart component

- [ ] **A2 + C1: Radar Chart** — Đã có 4 metrics trong `staffMetrics`, chỉ cần thêm `<RadarChart>` component
- [ ] **B4: Task Priority Pie** — Query `GROUP BY priority` là xong
- [ ] **A4: Stacked Bar** — `statusSummary` đã có, thêm time dimension

### Phase 2 — Core Analytics (3-5 ngày)
> Cần viết thêm backend API + frontend component

- [ ] **A1: KPI Trend Line** — Cần API mới `/reports/kpi/trend?period=monthly`
- [ ] **B1: Gantt Chart** — Cần component custom, data đã có trong Tasks
- [ ] **B3: Burndown Chart** — Cần tính toán daily snapshot
- [ ] **A5: Budget Waterfall** — Fix `ProjectFinancialsTable` bỏ mock data

### Phase 3 — Advanced (5-7 ngày)
> Diagrams phức tạp, cần data modeling mới

- [ ] **A3: Workload Heatmap** — Cross-join query phức tạp
- [ ] **B2: Sankey Flow** — Parse `Activity_Logs` cho transitions
- [ ] **A6: Gauge Chart** — Custom SVG component
- [ ] **B5: Team Performance Grouped Bar** — Filter staffMetrics by project

---

## 7. Lưu Ý Kỹ Thuật

### Thư viện chart đề xuất:
- **Recharts** (đã cài) — Dùng cho Line, Bar, Pie, Radar, Area
- **Custom CSS** — Dùng cho Gantt, Heatmap, Gauge, Timeline
- Tránh thêm dependency nặng (D3.js, Chart.js) khi Recharts đã cover đủ

### Backend cần bổ sung:
```
GET /api/v1/reports/kpi/trend    → KPI theo thời gian (A1)
GET /api/v1/reports/kpi/radar    → Breakdown 5 chiều (A2)
GET /api/v1/reports/workload     → Cross-join user×project (A3)
GET /api/v1/reports/burndown/:projectId → Daily snapshot (B3)
GET /api/v1/reports/flow         → Task transitions (B2)
```

### Responsive considerations:
- **BOD charts** → Desktop-optimized (>= 1024px), complex multi-axis
- **Manager charts** → Desktop + Tablet, collapsible panels
- **Staff charts** → **Mobile-first** (< 768px), simple, touch-friendly

---

> [!TIP]
> **Gợi ý cho bài luận/báo cáo MIS**: Hệ thống Housef có thể được phân tích qua mô hình **Kim tự tháp Anthony (1965)** và **Gorry & Scott Morton (1971)** — mapping 3 tầng quản lý (Strategic → Tactical → Operational) với 3 loại hệ thống (EIS → DSS → TPS). Mỗi diagram ở trên đều thuộc một tầng cụ thể, thể hiện cách HTTTQL hỗ trợ ra quyết định ở từng cấp quản lý.
