# 📊 Nhận Xét Cơ Sở Dữ Liệu Housef v4.0+

## Tổng Quan Kiến Trúc

| Thành phần | Số lượng |
|---|---|
| Bảng dữ liệu | 9 (SQL) + 1 riêng Sequelize (`task_attachments`) |
| View | 1 (`task_scores_view` – KPI realtime) |
| Indexes | 20+ |
| Triggers | 6 (auto `updated_at`) |
| ORM | Sequelize v6 (PostgreSQL dialect) |
| Hosting | Supabase (PostgreSQL 14+) |


## Sơ Đồ Quan Hệ (ER Diagram)

```mermaid
erDiagram
    users ||--o{ project_members : "tham gia"
    projects ||--o{ project_members : "có thành viên"
    users ||--o{ tasks : "được giao (assignee)"
    projects ||--o{ tasks : "chứa"
    tasks ||--o{ task_evidences : "có minh chứng"
    tasks ||--o{ task_attachments : "có đính kèm"
    tasks ||--o{ task_reviews : "có đánh giá"
    tasks ||--o{ task_comments : "có bình luận"
    users ||--o{ task_reviews : "đánh giá (reviewer)"
    users ||--o{ task_comments : "viết (author)"
    users ||--o{ task_evidences : "upload (uploaded_by)"
    users ||--o{ notifications : "nhận"
    users ||--o{ activity_logs : "tạo"

    users {
        int id PK
        varchar email UK
        varchar full_name
        varchar phone
        varchar position
        enum role "ADMIN|MANAGER|STAFF|BOD"
        enum department "DESIGN|TECHNICAL|CONSTRUCTION"
        enum branch "NORTH|CENTRAL|SOUTH"
        enum status "ACTIVE|LOCKED"
    }

    projects {
        int id PK
        varchar name
        varchar client_name
        varchar client_phone
        varchar client_email
        text address
        enum project_type "RESIDENTIAL|COMMERCIAL|OFFICE|OTHER"
        enum branch "NORTH|CENTRAL|SOUTH"
        decimal budget
        decimal actual_cost
        date start_date
        date end_date
        enum status "PLANNING|IN_PROGRESS|COMPLETED|CANCELLED"
    }

    project_members {
        int id PK
        int project_id FK
        int user_id FK
        enum role_in_project "LEAD|DEPUTY|SUPERVISOR|DESIGNER|WORKER"
        timestamptz joined_at
    }

    tasks {
        int id PK
        int project_id FK
        int assignee_id FK
        varchar title
        enum department "DESIGN|TECHNICAL|CONSTRUCTION"
        date due_date
        enum priority "LOW|MEDIUM|HIGH|URGENT"
        enum status "TODO|IN_PROGRESS|PENDING_REVIEW|DONE|CANCELLED"
        int rejection_count
        timestamptz submitted_at
        timestamptz completed_at
    }

    task_evidences {
        int id PK
        int task_id FK
        text file_url
        varchar file_type
        varchar file_name
        int file_size
        int uploaded_by FK
        int submission_round
    }

    task_reviews {
        int id PK
        int task_id FK
        int reviewer_id FK
        enum verdict "APPROVED|REJECTED"
        smallint quality_score
        smallint evidence_score
        text comment
    }

    task_comments {
        int id PK
        int task_id FK
        int author_id FK
        text content
    }

    notifications {
        int id PK
        int user_id FK
        enum type
        varchar title
        text message
        enum reference_type "TASK|PROJECT"
        int reference_id
        boolean is_read
    }

    activity_logs {
        int id PK
        int user_id FK
        varchar action
        varchar entity_type
        int entity_id
        jsonb details
    }
```

---

## ✅ Điểm Mạnh

### 1. Thiết kế Role-based rõ ràng và phân tầng
Hệ thống tách biệt **role hệ thống** (`users.role`: ADMIN/MANAGER/STAFF/BOD) và **role dự án** (`project_members.role_in_project`: LEAD/DEPUTY/SUPERVISOR/DESIGNER/WORKER). Đây là best practice cho hệ thống phân quyền có cấu trúc.

### 2. Soft Delete nhất quán (Paranoid Mode)
- Các bảng dữ liệu chính (`users`, `projects`, `tasks`, `task_evidences`, `task_comments`, `project_members`) đều dùng `deleted_at` (paranoid).
- Các bảng immutable/append-only (`task_reviews`, `notifications`, `activity_logs`) đúng cách **không** dùng paranoid → dữ liệu audit không bao giờ bị mất.

### 3. View KPI tính toán realtime (`task_scores_view`)
- Công thức chấm điểm rõ ràng: Chất lượng 30%, Đúng hạn 30%, Đạt lần đầu 20%, Minh chứng 20%.
- Dùng `LATERAL JOIN` hiệu quả để lấy review cuối cùng.
- Không lưu điểm vào DB → luôn chính xác, tránh stale data.

### 4. Indexing tốt
- 20+ indexes bao phủ hầu hết các query pattern phổ biến.
- Có **partial indexes** (`WHERE assignee_id IS NOT NULL`, `WHERE department IS NOT NULL`) → tiết kiệm storage, tăng tốc query.
- **Composite index** cho notification (`user_id, is_read, created_at DESC`) → tối ưu cho query "thông báo chưa đọc".

### 5. Trigger tự động `updated_at`
Có trigger `update_updated_at_column()` áp dụng cho 6 bảng → đảm bảo `updated_at` luôn chính xác mà không cần logic ở app layer.

### 6. CHECK constraints ở DB level
Tất cả enum values đều có `CHECK` constraint trực tiếp ở SQL → chống invalid data ngay tại DB, không phụ thuộc hoàn toàn vào ORM validation.

---

## ⚠️ Vấn Đề Cần Lưu Ý

### Mức Nghiêm Trọng: CRITICAL

> [!CAUTION]
> #### Vấn đề 1: SQL schema và Sequelize models bị lệch (Schema Drift)

Có nhiều điểm khác biệt giữa `init.sql` và Sequelize models mà **sẽ gây lỗi runtime**:

| Khác biệt | init.sql | Sequelize model |
|---|---|---|
| `task_attachments` | ❌ Không tồn tại | ✅ Có model + association |
| `task_evidences.submission_round` | ❌ Không có cột | ✅ Có trong model (`defaultValue: 1`) |
| `projects.branch` / `users.branch` | ❌ Không có (chỉ ở migration riêng) | ✅ Có trong model |

**Hệ quả**: Nếu dùng `init.sql` để tạo DB mới mà quên chạy `migration_add_branch.sql` → sẽ crash. Bảng `task_attachments` hoàn toàn thiếu trong SQL.

**Khuyến nghị**: Hợp nhất `init.sql` + `migration_add_branch.sql` + thêm `CREATE TABLE task_attachments` vào một file `init.sql` v4.2 duy nhất.

---

> [!CAUTION]
> #### Vấn đề 2: `task_attachments` vs `task_evidences` – Trùng lặp khái niệm?

Hai bảng này có **cấu trúc gần như giống hệt** (cùng `file_url`, `file_type`, `file_name`, `file_size`, `uploaded_by`):

```
task_evidences   = Minh chứng hoàn thành task (có submission_round)
task_attachments = Tệp đính kèm task (không có submission_round)
```

Sự khác biệt duy nhất là `submission_round`. Nếu nghiệp vụ thực sự cần phân biệt, OK. Nhưng nếu không → đây là **bảng trùng lặp**, nên gộp thành 1 bảng duy nhất với cột `type` (EVIDENCE vs ATTACHMENT).

---

### Mức Nghiêm Trọng: IMPORTANT

> [!IMPORTANT]
> #### Vấn đề 3: Notification reference – Polymorphic FK không có ràng buộc

```sql
reference_type  VARCHAR(20) CHECK (reference_type IN ('TASK', 'PROJECT')),
reference_id    INTEGER,
```

`reference_id` trỏ tới `tasks.id` HOẶC `projects.id` tùy `reference_type`, nhưng **không có FK constraint** → có thể chứa ID không hợp lệ. Đây là anti-pattern "polymorphic association" phổ biến.

**Khuyến nghị**: Chấp nhận trade-off này (phổ biến trong thực tế), nhưng cần:
- Validation ở service layer trước khi insert
- Clean-up job định kỳ để phát hiện orphan notifications

---

> [!IMPORTANT]
> #### Vấn đề 4: `activity_logs` cũng dùng polymorphic nhưng nguy hiểm hơn

```sql
entity_type VARCHAR(30) NOT NULL,  -- 'TASK', 'PROJECT', 'USER', ...
entity_id   INTEGER NOT NULL,
```

Không có constraint nào giới hạn giá trị `entity_type`. Bất kỳ string nào cũng có thể được insert → khó maintain, khó query. Nên thêm CHECK constraint:

```sql
CHECK (entity_type IN ('TASK', 'PROJECT', 'USER', 'COMMENT', 'EVIDENCE'))
```

---

> [!WARNING]
> #### Vấn đề 5: `tasks.assignee_id` không validate thành viên dự án

Hiện tại, bất kỳ `users.id` nào cũng có thể làm `assignee_id` cho task, **kể cả user không thuộc dự án đó**. Không có constraint nào đảm bảo:

```
assignee_id phải tồn tại trong project_members 
WHERE project_id = tasks.project_id
```

**Khuyến nghị**: 
- Tốt nhất: Validate ở service layer (đã có hay chưa?)
- Hoặc: Thêm trigger hoặc function để kiểm tra

---

> [!WARNING]
> #### Vấn đề 6: Thiếu constraint số lượng LEAD trong dự án

Nghiệp vụ ngầm hiểu mỗi dự án chỉ có **1 LEAD**. Nhưng không có constraint nào ngăn chặn việc insert 2 LEAD cho cùng 1 project.

```sql
-- Khuyến nghị: Thêm partial unique index
CREATE UNIQUE INDEX idx_one_lead_per_project
  ON project_members(project_id)
  WHERE role_in_project = 'LEAD' AND deleted_at IS NULL;
```

---

> [!NOTE]
> #### Vấn đề 7: `Sequelize define.paranoid = true` ở global config

Trong [database.js](file:///d:/CODE/tri/housef/server/src/config/database.js#L15), `paranoid: true` được đặt ở mức global:

```javascript
define: {
    underscored: true,
    timestamps: true,
    paranoid: true,  // ← Global default
}
```

Điều này có nghĩa mọi model mới **mặc định** sẽ có `deleted_at`. Các model như `TaskReview`, `Notification`, `ActivityLog` phải **explicitly** `paranoid: false`. Đây là thiết kế dễ gây lỗi – nếu developer quên override, bảng immutable sẽ bất ngờ có soft delete.

**Khuyến nghị**: Đặt `paranoid: false` ở global, chỉ bật `paranoid: true` ở model nào cần.

---

> [!NOTE]
> #### Vấn đề 8: `Notification` model dùng `underscored: true` trong khi các model khác dùng `field` mapping thủ công

Notification:
```js
{ underscored: true }  // auto-map camelCase → snake_case
```

Các model khác (User, Project, Task, ...):
```js
{ field: 'client_name' }  // mapping thủ công từng cột
```

Cần thống nhất approach. `underscored: true` ở global config sẽ tự map, nhưng đang có cả 2 cách → dễ gây nhầm lẫn.

---

> [!NOTE]
> #### Vấn đề 9: Dùng SERIAL (int4) thay vì UUID cho primary keys

Tất cả bảng dùng `SERIAL` (auto-increment integer). Với hệ thống có kế hoạch mở rộng hoặc expose ID qua API:
- Dễ đoán: `GET /tasks/1`, `/tasks/2`, …
- Merge conflict khi chuyển multi-tenant hoặc multi-region

Đây **không phải lỗi**, nhưng là trade-off cần nhận thức. Nếu dự án chỉ single-tenant nội bộ thì OK.

---

## 💡 Gợi Ý Cải Thiện

### 1. Hợp nhất init.sql
Gộp `init.sql` + `migration_add_branch.sql` + `CREATE TABLE task_attachments` thành **một file duy nhất** phản ánh schema hiện tại thực sự.

### 2. Thêm `start_date` cho Task
Hiện `tasks` chỉ có `due_date`. Thiếu `start_date` sẽ khó vẽ **Gantt chart** đúng nghĩa (mà dự án đang sử dụng ở frontend). Phải dùng `created_at` thay thế, không chính xác cho timeline thực tế.

### 3. Thêm bảng `task_dependencies` (tùy chọn)
Nếu cần quản lý dependency giữa các task (Task A phải hoàn thành trước Task B):

```sql
CREATE TABLE task_dependencies (
    id SERIAL PRIMARY KEY,
    task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    depends_on_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    UNIQUE(task_id, depends_on_id),
    CHECK(task_id != depends_on_id)
);
```

### 4. Cân nhắc `created_by` cho Tasks và Projects
Hiện không track ai tạo task/project. Chỉ có `activity_logs` ghi lại hành động. Thêm `created_by INTEGER REFERENCES users(id)` sẽ giúp query trực tiếp hơn.

### 5. Phân vùng `activity_logs` và `notifications`
Hai bảng này sẽ tăng rất nhanh theo thời gian. Nên xem xét:
- **Archival policy**: Tự động xóa/archive log > 6 tháng.
- **Table partitioning** theo `created_at` nếu data lớn.

---

## Tổng Kết

| Khía cạnh | Đánh giá |
|---|---|
| Thiết kế tổng thể | ⭐⭐⭐⭐ – Tốt, phù hợp nghiệp vụ quản lý dự án nội thất |
| Normalization | ⭐⭐⭐⭐ – Đúng mức, denormalize hợp lý (`rejection_count`) |
| Indexing | ⭐⭐⭐⭐⭐ – Xuất sắc, có partial + composite indexes |
| Data Integrity | ⭐⭐⭐ – Tốt ở DB level nhưng thiếu cross-table constraints |
| SQL ↔ ORM Sync | ⭐⭐ – **Cần cải thiện** – 3+ điểm lệch |
| Scalability | ⭐⭐⭐ – OK cho quy mô hiện tại, cần partition nếu mở rộng |
| Documentation | ⭐⭐⭐⭐⭐ – Xuất sắc – COMMENTs đầy đủ, có versioning |

> **Đánh giá chung: 4/5** – Cơ sở dữ liệu được thiết kế tốt, phù hợp quy mô dự án startup/SME. Vấn đề lớn nhất cần xử lý ngay là **đồng bộ SQL schema với Sequelize models** để tránh lỗi khi triển khai mới.
