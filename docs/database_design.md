# 3.3. Thiết kế Cơ sở dữ liệu

## 3.3.2. Sơ đồ quan hệ thực thể (ERD)

```mermaid
erDiagram
    users ||--o{ project_members : "1:N"
    projects ||--o{ project_members : "1:N"
    users ||--o{ tasks : "assignee 1:N"
    projects ||--o{ tasks : "1:N"
    tasks ||--o{ task_evidences : "1:N"
    tasks ||--o{ task_attachments : "1:N"
    tasks ||--o{ task_reviews : "1:N"
    tasks ||--o{ task_comments : "1:N"
    users ||--o{ task_evidences : "uploaded_by 1:N"
    users ||--o{ task_reviews : "reviewer 1:N"
    users ||--o{ task_comments : "author 1:N"
    users ||--o{ task_attachments : "uploaded_by 1:N"
    users ||--o{ notifications : "1:N"
    users ||--o{ activity_logs : "1:N"

    users {
        SERIAL id PK
        VARCHAR_255 password "NOT NULL"
        VARCHAR_100 full_name "NOT NULL"
        VARCHAR_255 email "NOT NULL, UNIQUE"
        VARCHAR_20 phone
        TEXT avatar_url
        VARCHAR_100 position
        VARCHAR_20 role "ADMIN | MANAGER | STAFF | BOD"
        VARCHAR_20 department "DESIGN | TECHNICAL | CONSTRUCTION"
        VARCHAR_10 branch "NORTH | CENTRAL | SOUTH"
        VARCHAR_10 status "ACTIVE | LOCKED"
        TIMESTAMPTZ created_at "NOT NULL, DEFAULT NOW()"
        TIMESTAMPTZ updated_at "NOT NULL, DEFAULT NOW()"
        TIMESTAMPTZ deleted_at "Soft delete"
    }

    projects {
        SERIAL id PK
        VARCHAR_200 name "NOT NULL"
        TEXT description
        VARCHAR_10 branch "NOT NULL, NORTH | CENTRAL | SOUTH"
        VARCHAR_200 client_name
        VARCHAR_20 client_phone
        VARCHAR_255 client_email
        TEXT address
        VARCHAR_20 project_type "RESIDENTIAL | COMMERCIAL | OFFICE | OTHER"
        DECIMAL_15_0 budget "VND"
        DECIMAL_15_0 actual_cost "DEFAULT 0"
        TEXT notes
        DATE start_date
        DATE end_date
        VARCHAR_20 status "PLANNING | IN_PROGRESS | COMPLETED | CANCELLED"
        TIMESTAMPTZ created_at "NOT NULL, DEFAULT NOW()"
        TIMESTAMPTZ updated_at "NOT NULL, DEFAULT NOW()"
        TIMESTAMPTZ deleted_at "Soft delete"
    }

    project_members {
        SERIAL id PK
        INTEGER project_id FK "projects(id), NOT NULL"
        INTEGER user_id FK "users(id), NOT NULL"
        VARCHAR_20 role_in_project "LEAD | DEPUTY | SUPERVISOR | DESIGNER | WORKER"
        TIMESTAMPTZ joined_at "NOT NULL, DEFAULT NOW()"
        TIMESTAMPTZ created_at "NOT NULL"
        TIMESTAMPTZ updated_at "NOT NULL"
        TIMESTAMPTZ deleted_at "Soft delete"
    }

    tasks {
        SERIAL id PK
        INTEGER project_id FK "projects(id), NOT NULL"
        VARCHAR_300 title "NOT NULL"
        TEXT description
        INTEGER assignee_id FK "users(id), nullable"
        VARCHAR_20 department "DESIGN | TECHNICAL | CONSTRUCTION"
        DATE due_date
        VARCHAR_10 priority "LOW | MEDIUM | HIGH | URGENT"
        VARCHAR_20 status "TODO | IN_PROGRESS | PENDING_REVIEW | DONE | CANCELLED"
        INTEGER rejection_count "NOT NULL, DEFAULT 0"
        TIMESTAMPTZ submitted_at
        TIMESTAMPTZ completed_at
        TIMESTAMPTZ created_at "NOT NULL"
        TIMESTAMPTZ updated_at "NOT NULL"
        TIMESTAMPTZ deleted_at "Soft delete"
    }

    task_evidences {
        SERIAL id PK
        INTEGER task_id FK "tasks(id), NOT NULL"
        TEXT file_url "NOT NULL"
        VARCHAR_50 file_type "NOT NULL"
        VARCHAR_255 file_name "NOT NULL"
        INTEGER file_size "NOT NULL, bytes"
        INTEGER uploaded_by FK "users(id), NOT NULL"
        INTEGER submission_round "NOT NULL, DEFAULT 1"
        TIMESTAMPTZ created_at "NOT NULL"
        TIMESTAMPTZ updated_at "NOT NULL"
        TIMESTAMPTZ deleted_at "Soft delete"
    }

    task_reviews {
        SERIAL id PK
        INTEGER task_id FK "tasks(id), NOT NULL"
        INTEGER reviewer_id FK "users(id), NOT NULL"
        VARCHAR_10 verdict "APPROVED | REJECTED"
        SMALLINT quality_score "1-5"
        SMALLINT evidence_score "1-5"
        TEXT comment
        TIMESTAMPTZ created_at "NOT NULL, immutable"
    }

    task_comments {
        SERIAL id PK
        INTEGER task_id FK "tasks(id), NOT NULL"
        INTEGER author_id FK "users(id), NOT NULL"
        TEXT content "NOT NULL"
        TIMESTAMPTZ created_at "NOT NULL"
        TIMESTAMPTZ updated_at "NOT NULL"
        TIMESTAMPTZ deleted_at "Soft delete"
    }

    task_attachments {
        SERIAL id PK
        INTEGER task_id FK "tasks(id), NOT NULL"
        TEXT file_url "NOT NULL"
        VARCHAR_50 file_type "NOT NULL"
        VARCHAR_255 file_name "NOT NULL"
        INTEGER file_size "NOT NULL, bytes"
        INTEGER uploaded_by FK "users(id), NOT NULL"
        TIMESTAMPTZ created_at "NOT NULL"
        TIMESTAMPTZ updated_at "NOT NULL"
        TIMESTAMPTZ deleted_at "Soft delete"
    }

    notifications {
        SERIAL id PK
        INTEGER user_id FK "users(id), NOT NULL"
        VARCHAR_30 type "TASK_ASSIGNED | TASK_STATUS_CHANGED | etc"
        VARCHAR_200 title "NOT NULL"
        TEXT message
        VARCHAR_20 reference_type "TASK | PROJECT"
        INTEGER reference_id
        BOOLEAN is_read "NOT NULL, DEFAULT FALSE"
        TIMESTAMPTZ created_at "NOT NULL, append-only"
    }

    activity_logs {
        SERIAL id PK
        INTEGER user_id FK "users(id), NOT NULL"
        VARCHAR_50 action "NOT NULL"
        VARCHAR_30 entity_type "NOT NULL"
        INTEGER entity_id "NOT NULL"
        JSONB details "Snapshot thay doi"
        TIMESTAMPTZ created_at "NOT NULL, append-only"
    }
```

*Hình 3.1. Sơ đồ ERD hệ thống Housef — Nguồn: Tác giả (2025)*

---

## 3.3.3. Thiết kế bảng cơ sở dữ liệu

### 1) Bảng Users

**Bảng 3.2. Bảng Users (Người dùng hệ thống)**

| STT | Tên trường | Kiểu dữ liệu | Mô tả | Ràng buộc |
|:---:|------------|:-------------:|--------|:---------:|
| 1 | **id** | SERIAL | Mã định danh người dùng | PK |
| 2 | password | VARCHAR(255) | Mật khẩu đã mã hóa (bcrypt) | NOT NULL |
| 3 | full_name | VARCHAR(100) | Họ và tên đầy đủ | NOT NULL |
| 4 | email | VARCHAR(255) | Địa chỉ email đăng nhập | NOT NULL, UNIQUE |
| 5 | phone | VARCHAR(20) | Số điện thoại liên lạc | |
| 6 | avatar_url | TEXT | Đường dẫn ảnh đại diện | |
| 7 | position | VARCHAR(100) | Chức danh / chuyên môn cá nhân | |
| 8 | role | VARCHAR(20) | Vai trò hệ thống: ADMIN, MANAGER, STAFF, BOD | NOT NULL, CHECK |
| 9 | department | VARCHAR(20) | Bộ phận: DESIGN, TECHNICAL, CONSTRUCTION | CHECK |
| 10 | branch | VARCHAR(10) | Chi nhánh: NORTH, CENTRAL, SOUTH | CHECK |
| 11 | status | VARCHAR(10) | Trạng thái: ACTIVE, LOCKED | NOT NULL, CHECK |
| 12 | created_at | TIMESTAMPTZ | Ngày tạo tài khoản | NOT NULL, DEFAULT NOW() |
| 13 | updated_at | TIMESTAMPTZ | Ngày cập nhật cuối cùng | NOT NULL, DEFAULT NOW() |
| 14 | deleted_at | TIMESTAMPTZ | Ngày xóa mềm (soft delete) | |

*Nguồn: Tác giả (2025)*

---

### 2) Bảng Projects

**Bảng 3.3. Bảng Projects (Dự án)**

| STT | Tên trường | Kiểu dữ liệu | Mô tả | Ràng buộc |
|:---:|------------|:-------------:|--------|:---------:|
| 1 | **id** | SERIAL | Mã định danh dự án | PK |
| 2 | name | VARCHAR(200) | Tên dự án | NOT NULL |
| 3 | description | TEXT | Mô tả chi tiết dự án | |
| 4 | branch | VARCHAR(10) | Chi nhánh quản lý: NORTH, CENTRAL, SOUTH | NOT NULL, CHECK |
| 5 | client_name | VARCHAR(200) | Tên khách hàng | |
| 6 | client_phone | VARCHAR(20) | Số điện thoại khách hàng | |
| 7 | client_email | VARCHAR(255) | Email khách hàng | |
| 8 | address | TEXT | Địa chỉ thi công | |
| 9 | project_type | VARCHAR(20) | Loại: RESIDENTIAL, COMMERCIAL, OFFICE, OTHER | CHECK, DEFAULT 'OTHER' |
| 10 | budget | DECIMAL(15,0) | Ngân sách dự kiến (VNĐ) | |
| 11 | actual_cost | DECIMAL(15,0) | Chi phí thực tế đã phát sinh (VNĐ) | DEFAULT 0 |
| 12 | notes | TEXT | Ghi chú thêm về dự án | |
| 13 | start_date | DATE | Ngày bắt đầu dự kiến | |
| 14 | end_date | DATE | Ngày kết thúc dự kiến | |
| 15 | status | VARCHAR(20) | Trạng thái: PLANNING, IN_PROGRESS, COMPLETED, CANCELLED | NOT NULL, CHECK |
| 16 | created_at | TIMESTAMPTZ | Ngày tạo | NOT NULL, DEFAULT NOW() |
| 17 | updated_at | TIMESTAMPTZ | Ngày cập nhật cuối cùng | NOT NULL, DEFAULT NOW() |
| 18 | deleted_at | TIMESTAMPTZ | Ngày xóa mềm | |

*Nguồn: Tác giả (2025)*

---

### 3) Bảng Project Members

**Bảng 3.4. Bảng Project Members (Thành viên dự án)**

| STT | Tên trường | Kiểu dữ liệu | Mô tả | Ràng buộc |
|:---:|------------|:-------------:|--------|:---------:|
| 1 | **id** | SERIAL | Mã định danh thành viên dự án | PK |
| 2 | project_id | INTEGER | Mã dự án tham chiếu | FK → projects(id), NOT NULL |
| 3 | user_id | INTEGER | Mã người dùng tham chiếu | FK → users(id), NOT NULL |
| 4 | role_in_project | VARCHAR(20) | Vai trò: LEAD, DEPUTY, SUPERVISOR, DESIGNER, WORKER | NOT NULL, CHECK |
| 5 | joined_at | TIMESTAMPTZ | Ngày tham gia dự án | NOT NULL, DEFAULT NOW() |
| 6 | created_at | TIMESTAMPTZ | Ngày tạo bản ghi | NOT NULL, DEFAULT NOW() |
| 7 | updated_at | TIMESTAMPTZ | Ngày cập nhật cuối cùng | NOT NULL, DEFAULT NOW() |
| 8 | deleted_at | TIMESTAMPTZ | Ngày xóa mềm | |

> Ràng buộc bổ sung: UNIQUE(project_id, user_id) – Mỗi người dùng chỉ tham gia một dự án với một vai trò duy nhất.

*Nguồn: Tác giả (2025)*

---

### 4) Bảng Tasks

**Bảng 3.5. Bảng Tasks (Công việc)**

| STT | Tên trường | Kiểu dữ liệu | Mô tả | Ràng buộc |
|:---:|------------|:-------------:|--------|:---------:|
| 1 | **id** | SERIAL | Mã định danh công việc | PK |
| 2 | project_id | INTEGER | Mã dự án chứa công việc | FK → projects(id), NOT NULL |
| 3 | title | VARCHAR(300) | Tiêu đề công việc | NOT NULL |
| 4 | description | TEXT | Mô tả chi tiết công việc | |
| 5 | assignee_id | INTEGER | Mã người được giao việc | FK → users(id) |
| 6 | department | VARCHAR(20) | Bộ phận: DESIGN, TECHNICAL, CONSTRUCTION | CHECK |
| 7 | due_date | DATE | Hạn hoàn thành | |
| 8 | priority | VARCHAR(10) | Độ ưu tiên: LOW, MEDIUM, HIGH, URGENT | NOT NULL, CHECK |
| 9 | status | VARCHAR(20) | Trạng thái: TODO, IN_PROGRESS, PENDING_REVIEW, DONE, CANCELLED | NOT NULL, CHECK |
| 10 | rejection_count | INTEGER | Số lần bị từ chối (denormalized) | NOT NULL, DEFAULT 0 |
| 11 | submitted_at | TIMESTAMPTZ | Thời điểm nộp để đánh giá | |
| 12 | completed_at | TIMESTAMPTZ | Thời điểm hoàn thành | |
| 13 | created_at | TIMESTAMPTZ | Ngày tạo | NOT NULL, DEFAULT NOW() |
| 14 | updated_at | TIMESTAMPTZ | Ngày cập nhật cuối cùng | NOT NULL, DEFAULT NOW() |
| 15 | deleted_at | TIMESTAMPTZ | Ngày xóa mềm | |

*Nguồn: Tác giả (2025)*

---

### 5) Bảng Task Evidences

**Bảng 3.6. Bảng Task Evidences (Minh chứng công việc)**

| STT | Tên trường | Kiểu dữ liệu | Mô tả | Ràng buộc |
|:---:|------------|:-------------:|--------|:---------:|
| 1 | **id** | SERIAL | Mã định danh minh chứng | PK |
| 2 | task_id | INTEGER | Mã công việc tham chiếu | FK → tasks(id), NOT NULL |
| 3 | file_url | TEXT | Đường dẫn file trên Supabase Storage | NOT NULL |
| 4 | file_type | VARCHAR(50) | Loại file (image/png, application/pdf…) | NOT NULL |
| 5 | file_name | VARCHAR(255) | Tên file gốc khi upload | NOT NULL |
| 6 | file_size | INTEGER | Kích thước file (byte) | NOT NULL |
| 7 | uploaded_by | INTEGER | Mã người upload | FK → users(id), NOT NULL |
| 8 | submission_round | INTEGER | Phân loại file: 0 = tài liệu đính kèm, 1+ = minh chứng lần nộp thứ N | NOT NULL, DEFAULT 0 |
| 9 | created_at | TIMESTAMPTZ | Ngày tạo | NOT NULL, DEFAULT NOW() |
| 10 | updated_at | TIMESTAMPTZ | Ngày cập nhật cuối cùng | NOT NULL, DEFAULT NOW() |
| 11 | deleted_at | TIMESTAMPTZ | Ngày xóa mềm | |

*Nguồn: Tác giả (2025)*

---

### 6) Bảng Task Reviews

**Bảng 3.7. Bảng Task Reviews (Đánh giá công việc)**

| STT | Tên trường | Kiểu dữ liệu | Mô tả | Ràng buộc |
|:---:|------------|:-------------:|--------|:---------:|
| 1 | **id** | SERIAL | Mã định danh đánh giá | PK |
| 2 | task_id | INTEGER | Mã công việc được đánh giá | FK → tasks(id), NOT NULL |
| 3 | reviewer_id | INTEGER | Mã người đánh giá (Trưởng/Phó DA) | FK → users(id), NOT NULL |
| 4 | verdict | VARCHAR(10) | Kết quả: APPROVED (Duyệt), REJECTED (Từ chối) | NOT NULL, CHECK |
| 5 | quality_score | SMALLINT | Điểm chất lượng (1–5 sao) | CHECK (1–5) |
| 6 | evidence_score | SMALLINT | Điểm minh chứng (1–5 sao) | CHECK (1–5) |
| 7 | comment | TEXT | Nhận xét của người đánh giá | |
| 8 | created_at | TIMESTAMPTZ | Ngày tạo đánh giá | NOT NULL, DEFAULT NOW() |

> Ghi chú: Bảng này là **bất biến (immutable)** – không có updated_at và deleted_at. Mỗi đánh giá là một bản ghi lịch sử vĩnh viễn.

*Nguồn: Tác giả (2025)*

---

### 7) Bảng Task Comments

**Bảng 3.8. Bảng Task Comments (Bình luận công việc)**

| STT | Tên trường | Kiểu dữ liệu | Mô tả | Ràng buộc |
|:---:|------------|:-------------:|--------|:---------:|
| 1 | **id** | SERIAL | Mã định danh bình luận | PK |
| 2 | task_id | INTEGER | Mã công việc được bình luận | FK → tasks(id), NOT NULL |
| 3 | author_id | INTEGER | Mã người viết bình luận | FK → users(id), NOT NULL |
| 4 | content | TEXT | Nội dung bình luận | NOT NULL |
| 5 | created_at | TIMESTAMPTZ | Ngày tạo | NOT NULL, DEFAULT NOW() |
| 6 | updated_at | TIMESTAMPTZ | Ngày cập nhật cuối cùng | NOT NULL, DEFAULT NOW() |
| 7 | deleted_at | TIMESTAMPTZ | Ngày xóa mềm | |

*Nguồn: Tác giả (2025)*

---

### 8) Bảng Task Attachments

**Bảng 3.9. Bảng Task Attachments (Tệp đính kèm công việc)**

| STT | Tên trường | Kiểu dữ liệu | Mô tả | Ràng buộc |
|:---:|------------|:-------------:|--------|:---------:|
| 1 | **id** | SERIAL | Mã định danh tệp đính kèm | PK |
| 2 | task_id | INTEGER | Mã công việc tham chiếu | FK → tasks(id), NOT NULL |
| 3 | file_url | TEXT | Đường dẫn file trên Supabase Storage | NOT NULL |
| 4 | file_type | VARCHAR(50) | Loại file (MIME type) | NOT NULL |
| 5 | file_name | VARCHAR(255) | Tên file gốc khi upload | NOT NULL |
| 6 | file_size | INTEGER | Kích thước file (byte) | NOT NULL |
| 7 | uploaded_by | INTEGER | Mã người upload | FK → users(id), NOT NULL |
| 8 | created_at | TIMESTAMPTZ | Ngày tạo | NOT NULL, DEFAULT NOW() |
| 9 | updated_at | TIMESTAMPTZ | Ngày cập nhật cuối cùng | NOT NULL, DEFAULT NOW() |
| 10 | deleted_at | TIMESTAMPTZ | Ngày xóa mềm | |

*Nguồn: Tác giả (2025)*

---

### 9) Bảng Notifications

**Bảng 3.10. Bảng Notifications (Thông báo)**

| STT | Tên trường | Kiểu dữ liệu | Mô tả | Ràng buộc |
|:---:|------------|:-------------:|--------|:---------:|
| 1 | **id** | SERIAL | Mã định danh thông báo | PK |
| 2 | user_id | INTEGER | Mã người nhận thông báo | FK → users(id), NOT NULL |
| 3 | type | VARCHAR(30) | Loại: TASK_ASSIGNED, TASK_STATUS_CHANGED, EVIDENCE_UPLOADED, REVIEW_SUBMITTED, COMMENT_ADDED | NOT NULL, CHECK |
| 4 | title | VARCHAR(200) | Tiêu đề thông báo | NOT NULL |
| 5 | message | TEXT | Nội dung chi tiết thông báo | |
| 6 | reference_type | VARCHAR(20) | Loại thực thể tham chiếu: TASK, PROJECT | CHECK |
| 7 | reference_id | INTEGER | Mã thực thể tham chiếu | |
| 8 | is_read | BOOLEAN | Đã đọc hay chưa | NOT NULL, DEFAULT FALSE |
| 9 | created_at | TIMESTAMPTZ | Ngày tạo thông báo | NOT NULL, DEFAULT NOW() |

> Ghi chú: Thông báo không có updated_at và deleted_at – chỉ thêm mới và đánh dấu đã đọc (toggle is_read).

*Nguồn: Tác giả (2025)*

---

### 10) Bảng Activity Logs

**Bảng 3.11. Bảng Activity Logs (Nhật ký hoạt động)**

| STT | Tên trường | Kiểu dữ liệu | Mô tả | Ràng buộc |
|:---:|------------|:-------------:|--------|:---------:|
| 1 | **id** | SERIAL | Mã định danh bản ghi nhật ký | PK |
| 2 | user_id | INTEGER | Mã người thực hiện hành động | FK → users(id), NOT NULL |
| 3 | action | VARCHAR(50) | Hành động (VD: CREATE, UPDATE, DELETE, STATUS_CHANGE) | NOT NULL |
| 4 | entity_type | VARCHAR(30) | Loại thực thể bị tác động (VD: TASK, PROJECT, USER) | NOT NULL |
| 5 | entity_id | INTEGER | Mã thực thể bị tác động | NOT NULL |
| 6 | details | JSONB | Chi tiết thay đổi (VD: {"từ":"TODO","sang":"IN_PROGRESS"}) | |
| 7 | created_at | TIMESTAMPTZ | Ngày ghi nhận | NOT NULL, DEFAULT NOW() |

> Ghi chú: Bảng nhật ký là **bất biến (append-only)** – không có updated_at và deleted_at. Dữ liệu chỉ thêm, không bao giờ sửa hoặc xóa.

*Nguồn: Tác giả (2025)*

---

## 3.3.4. View tính toán KPI

### View task_scores_view

**Bảng 3.12. View task_scores_view (Điểm KPI công việc – tính toán thời gian thực)**

| STT | Tên trường | Kiểu dữ liệu | Mô tả | Nguồn |
|:---:|------------|:-------------:|--------|:-----:|
| 1 | task_id | INTEGER | Mã công việc | tasks.id |
| 2 | assignee_id | INTEGER | Mã người được giao | tasks.assignee_id |
| 3 | project_id | INTEGER | Mã dự án | tasks.project_id |
| 4 | department | VARCHAR(20) | Bộ phận | tasks.department |
| 5 | priority | VARCHAR(10) | Độ ưu tiên | tasks.priority |
| 6 | quality_score | SMALLINT | Điểm chất lượng (1–5) | task_reviews |
| 7 | evidence_score | SMALLINT | Điểm minh chứng (1–5) | task_reviews |
| 8 | timeliness_score | INTEGER | Điểm đúng hạn (15–100) | Tính toán |
| 9 | first_time_pass_score | INTEGER | Điểm đạt lần đầu (20–100) | Tính toán |
| 10 | final_score | NUMERIC | Điểm tổng hợp KPI | Tính toán |

**Công thức tính điểm tổng hợp:**

| Tiêu chí | Trọng số | Thang điểm | Cách tính |
|----------|:--------:|:----------:|-----------|
| Chất lượng (quality_score) | 30% | 1–5 → quy ra 20–100 | Trưởng/Phó DA chấm |
| Đúng hạn (timeliness_score) | 30% | 15–100 | Tự động theo submitted_at vs due_date |
| Đạt lần đầu (first_time_pass) | 20% | 20–100 | Tự động theo rejection_count |
| Minh chứng (evidence_score) | 20% | 1–5 → quy ra 20–100 | Trưởng/Phó DA chấm |

*Nguồn: Tác giả (2025)*

---

## Tóm tắt hệ thống

| Thành phần | Số lượng | Ghi chú |
|------------|:--------:|---------|
| Bảng dữ liệu | 10 | users, projects, project_members, tasks, task_evidences, task_reviews, task_comments, task_attachments, notifications, activity_logs |
| View | 1 | task_scores_view (KPI realtime) |
| Indexes | 22+ | Bao gồm partial & composite indexes |
| Triggers | 6 | Tự động cập nhật updated_at |
| DBMS | PostgreSQL 14+ | Hosted trên Supabase |
| ORM | Sequelize v6 | Node.js backend |
