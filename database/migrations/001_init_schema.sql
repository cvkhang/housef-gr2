-- ============================================================================
-- HOUSEF DATABASE v4.0 – Cấu trúc CSDL hoàn chỉnh
-- Hệ thống Quản lý Dự án Thiết kế Nội thất
-- PostgreSQL (Supabase-hosted)
-- ============================================================================
-- Migration đầu tiên. Chạy bằng `npm run db:migrate` (server/scripts/db.js).
-- Yêu cầu: PostgreSQL 14+ (hỗ trợ gen_random_uuid())
-- ============================================================================
-- THAY ĐỔI SO VỚI v3.0:
--   - [users] Thêm: phone, position (chức danh/chuyên môn)
--   - [projects] BỎ manager_id. Thêm: address, client_name, client_phone,
--     client_email, project_type, budget, actual_cost, notes
--   - [project_members] Mở rộng role: LEAD, DEPUTY, SUPERVISOR, DESIGNER, WORKER
--   - Cập nhật indexes, view, triggers tương ứng
-- ============================================================================

BEGIN;

-- ============================================================================
-- 1. EXTENSIONS
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 2. BẢNG DỮ LIỆU
-- ============================================================================

-- --------------------------------------------------------------------------
-- 2.1 Người dùng (Users)
-- --------------------------------------------------------------------------
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  password          VARCHAR(255) NOT NULL,
  full_name         VARCHAR(100) NOT NULL,
  email             VARCHAR(255) NOT NULL UNIQUE,
  phone             VARCHAR(20),
  avatar_url        TEXT,
  position          VARCHAR(100),
  role              VARCHAR(20)  NOT NULL CHECK (role IN ('ADMIN', 'MANAGER', 'STAFF', 'BOD')),
  department        VARCHAR(20)  CHECK (department IN ('DESIGN', 'TECHNICAL', 'CONSTRUCTION')),
  status            VARCHAR(10)  NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'LOCKED')),
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  deleted_at        TIMESTAMPTZ
);

COMMENT ON TABLE users IS 'Người dùng hệ thống Housef.';
COMMENT ON COLUMN users.role IS 'Vai trò HỆ THỐNG – quyết định truy cập menu & API nào. ADMIN: quản trị. MANAGER: quản lý dự án. STAFF: nhân viên. BOD: ban giám đốc (chỉ xem).';
COMMENT ON COLUMN users.position IS 'Chức danh / chuyên môn cá nhân. VD: "Kiến trúc sư chính", "Thợ mộc", "Giám sát kỹ thuật", "Kế toán". Mang tính thông tin, không ảnh hưởng phân quyền.';
COMMENT ON COLUMN users.phone IS 'Số điện thoại liên lạc.';
COMMENT ON COLUMN users.department IS 'Bộ phận. Nullable vì ADMIN/BOD có thể không thuộc bộ phận nào.';

-- --------------------------------------------------------------------------
-- 2.2 Dự án (Projects)
-- --------------------------------------------------------------------------
-- LƯU Ý: Không còn manager_id. Quản lý dự án được xác định qua bảng
-- project_members với role_in_project = 'LEAD' hoặc 'DEPUTY'.
-- --------------------------------------------------------------------------
CREATE TABLE projects (
  id SERIAL PRIMARY KEY,
  name              VARCHAR(200) NOT NULL,
  description       TEXT,

  -- Thông tin Khách hàng
  client_name       VARCHAR(200),
  client_phone      VARCHAR(20),
  client_email      VARCHAR(255),

  -- Thông tin Thi công
  address           TEXT,
  project_type      VARCHAR(20) DEFAULT 'OTHER'
                    CHECK (project_type IN ('RESIDENTIAL', 'COMMERCIAL', 'OFFICE', 'OTHER')),

  -- Tài chính
  budget            DECIMAL(15,0),
  actual_cost       DECIMAL(15,0) DEFAULT 0,

  -- Ghi chú
  notes             TEXT,

  -- Thời gian & Trạng thái
  start_date        DATE,
  end_date          DATE,
  status            VARCHAR(20)  NOT NULL DEFAULT 'PLANNING'
                    CHECK (status IN ('PLANNING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),

  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  deleted_at        TIMESTAMPTZ
);

COMMENT ON TABLE projects IS 'Dự án thiết kế nội thất. Không còn manager_id – Trưởng/Phó dự án được quản lý qua bảng project_members.';
COMMENT ON COLUMN projects.project_type IS 'Loại dự án: RESIDENTIAL (Nhà ở), COMMERCIAL (Thương mại), OFFICE (Văn phòng), OTHER (Khác).';
COMMENT ON COLUMN projects.budget IS 'Ngân sách dự kiến (VNĐ).';
COMMENT ON COLUMN projects.actual_cost IS 'Chi phí thực tế đã phát sinh (VNĐ). Cập nhật thủ công hoặc tự động từ module tài chính sau này.';

-- --------------------------------------------------------------------------
-- 2.3 Thành viên Dự án (Project Members – Bảng quan hệ M:N)
-- --------------------------------------------------------------------------
-- Đây là bảng CORE của hệ thống phân quyền dự án.
-- Vai trò trong dự án (role_in_project) quyết định quyền hạn:
--   LEAD      = Trưởng dự án (toàn quyền)
--   DEPUTY    = Phó dự án (gần như LEAD, không xóa được LEAD)
--   SUPERVISOR = Giám sát (xem, comment, upload evidence)
--   DESIGNER  = Thiết kế (nhận task thiết kế, upload evidence)
--   WORKER    = Thợ thi công (nhận task thi công, upload evidence)
-- --------------------------------------------------------------------------
CREATE TABLE project_members (
  id SERIAL PRIMARY KEY,
  project_id        INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id           INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_in_project   VARCHAR(20) NOT NULL DEFAULT 'WORKER'
                    CHECK (role_in_project IN ('LEAD', 'DEPUTY', 'SUPERVISOR', 'DESIGNER', 'WORKER')),
  joined_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  deleted_at        TIMESTAMPTZ,
  UNIQUE (project_id, user_id)
);

COMMENT ON TABLE project_members IS 'Thành viên dự án. Mỗi user chỉ tham gia 1 lần trong 1 project (UNIQUE constraint). role_in_project quyết định quyền hạn trong dự án đó.';
COMMENT ON COLUMN project_members.role_in_project IS 'LEAD: Trưởng DA (toàn quyền). DEPUTY: Phó DA (review/approve task). SUPERVISOR: Giám sát. DESIGNER: Thiết kế. WORKER: Thợ thi công.';

-- --------------------------------------------------------------------------
-- 2.4 Công việc (Tasks)
-- --------------------------------------------------------------------------
CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  project_id        INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title             VARCHAR(300) NOT NULL,
  description       TEXT,
  assignee_id       INTEGER REFERENCES users(id),  -- nullable: task chưa assign
  department        VARCHAR(20)  CHECK (department IN ('DESIGN', 'TECHNICAL', 'CONSTRUCTION')),
  due_date          DATE,
  priority          VARCHAR(10)  NOT NULL DEFAULT 'MEDIUM'
                    CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
  status            VARCHAR(20)  NOT NULL DEFAULT 'TODO'
                    CHECK (status IN ('TODO', 'IN_PROGRESS', 'PENDING_REVIEW', 'DONE', 'CANCELLED')),
  rejection_count   INTEGER      NOT NULL DEFAULT 0,
  submitted_at      TIMESTAMPTZ,
  completed_at      TIMESTAMPTZ,
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  deleted_at        TIMESTAMPTZ
);

COMMENT ON TABLE tasks IS 'Công việc trong dự án – entity cốt lõi của hệ thống.';
COMMENT ON COLUMN tasks.rejection_count IS 'Bộ đếm denormalized: số lần task bị reject. Tăng khi Trưởng/Phó DA reject.';
COMMENT ON COLUMN tasks.submitted_at IS 'Thời điểm STAFF chuyển status sang PENDING_REVIEW. Dùng để tính điểm đúng hạn.';
COMMENT ON COLUMN tasks.completed_at IS 'Thời điểm task chuyển sang DONE. Dùng cho báo cáo thời gian hoàn thành.';

-- --------------------------------------------------------------------------
-- 2.5 Minh chứng Công việc (Task Evidences)
-- --------------------------------------------------------------------------
CREATE TABLE task_evidences (
  id SERIAL PRIMARY KEY,
  task_id           INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  file_url          TEXT         NOT NULL,
  file_type         VARCHAR(50)  NOT NULL,
  file_name         VARCHAR(255) NOT NULL,
  file_size         INTEGER      NOT NULL,
  uploaded_by       INTEGER NOT NULL REFERENCES users(id),
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  deleted_at        TIMESTAMPTZ
);

COMMENT ON TABLE task_evidences IS 'Minh chứng thi công: ảnh, tài liệu. File lưu trên Supabase Storage, URL lưu ở đây.';

-- --------------------------------------------------------------------------
-- 2.6 Lịch sử Đánh giá (Task Reviews – IMMUTABLE)
-- --------------------------------------------------------------------------
CREATE TABLE task_reviews (
  id SERIAL PRIMARY KEY,
  task_id           INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  reviewer_id       INTEGER NOT NULL REFERENCES users(id),
  verdict           VARCHAR(10)  NOT NULL CHECK (verdict IN ('APPROVED', 'REJECTED')),
  quality_score     SMALLINT     CHECK (quality_score BETWEEN 1 AND 5),
  evidence_score    SMALLINT     CHECK (evidence_score BETWEEN 1 AND 5),
  comment           TEXT,
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW()
  -- KHÔNG có updated_at, deleted_at → đánh giá là bất biến (immutable)
);

COMMENT ON TABLE task_reviews IS 'Lịch sử đánh giá task. 1 task có nhiều review (reject → nộp lại → đánh giá lại). Record cuối có APPROVED = chính thức.';
COMMENT ON COLUMN task_reviews.quality_score IS 'Trưởng/Phó DA chấm 1-5 sao chất lượng công việc. Bắt buộc khi verdict=APPROVED.';
COMMENT ON COLUMN task_reviews.evidence_score IS 'Trưởng/Phó DA chấm 1-5 sao chất lượng minh chứng. Bắt buộc khi verdict=APPROVED.';
COMMENT ON COLUMN task_reviews.comment IS 'Bắt buộc khi verdict=REJECTED – lý do từ chối.';

-- --------------------------------------------------------------------------
-- 2.7 Bình luận Công việc (Task Comments)
-- --------------------------------------------------------------------------
CREATE TABLE task_comments (
  id SERIAL PRIMARY KEY,
  task_id           INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  author_id         INTEGER NOT NULL REFERENCES users(id),
  content           TEXT         NOT NULL,
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  deleted_at        TIMESTAMPTZ
);

COMMENT ON TABLE task_comments IS 'Trao đổi giữa nhân viên và quản lý trong công việc.';

-- --------------------------------------------------------------------------
-- 2.8 Thông báo (Notifications – chỉ thêm & đánh dấu đã đọc)
-- --------------------------------------------------------------------------
CREATE TABLE notifications (
  id SERIAL PRIMARY KEY,
  user_id           INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type              VARCHAR(30)  NOT NULL
                    CHECK (type IN (
                      'TASK_ASSIGNED', 'TASK_STATUS_CHANGED',
                      'EVIDENCE_UPLOADED', 'REVIEW_SUBMITTED', 'COMMENT_ADDED'
                    )),
  title             VARCHAR(200) NOT NULL,
  message           TEXT,
  reference_type    VARCHAR(20)  CHECK (reference_type IN ('TASK', 'PROJECT')),
  reference_id      INTEGER,
  is_read           BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW()
  -- KHÔNG có updated_at, deleted_at → chỉ toggle is_read
);

COMMENT ON TABLE notifications IS 'Thông báo cho người dùng. Không xóa, chỉ đánh dấu đã đọc.';

-- --------------------------------------------------------------------------
-- 2.9 Nhật ký Hoạt động (Activity Logs – chỉ thêm, bất biến)
-- --------------------------------------------------------------------------
CREATE TABLE activity_logs (
  id SERIAL PRIMARY KEY,
  user_id           INTEGER NOT NULL REFERENCES users(id),
  action            VARCHAR(50)  NOT NULL,
  entity_type       VARCHAR(30)  NOT NULL,
  entity_id         INTEGER      NOT NULL,
  details           JSONB,
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW()
  -- KHÔNG có updated_at, deleted_at → chỉ thêm, bất biến
);

COMMENT ON TABLE activity_logs IS 'Nhật ký hoạt động hệ thống. Chỉ thêm, không bao giờ sửa/xóa.';
COMMENT ON COLUMN activity_logs.details IS 'JSONB snapshot thay đổi. VD: {"tu": "TODO", "sang": "IN_PROGRESS"}';

-- ============================================================================
-- 3. CHỈ MỤC (INDEXES)
-- ============================================================================

-- Người dùng
CREATE INDEX idx_users_email       ON users(email);
CREATE INDEX idx_users_role        ON users(role);
CREATE INDEX idx_users_department   ON users(department) WHERE department IS NOT NULL;

-- Dự án
CREATE INDEX idx_projects_status   ON projects(status);
CREATE INDEX idx_projects_type     ON projects(project_type);

-- Thành viên Dự án
CREATE INDEX idx_pm_project        ON project_members(project_id);
CREATE INDEX idx_pm_user           ON project_members(user_id);
CREATE INDEX idx_pm_role           ON project_members(role_in_project);
CREATE INDEX idx_pm_project_role   ON project_members(project_id, role_in_project);

-- Công việc (bảng query nhiều nhất)
CREATE INDEX idx_tasks_project     ON tasks(project_id);
CREATE INDEX idx_tasks_assignee    ON tasks(assignee_id) WHERE assignee_id IS NOT NULL;
CREATE INDEX idx_tasks_status      ON tasks(status);
CREATE INDEX idx_tasks_proj_status ON tasks(project_id, status);
CREATE INDEX idx_tasks_user_status ON tasks(assignee_id, status);
CREATE INDEX idx_tasks_due_date    ON tasks(due_date) WHERE due_date IS NOT NULL;

-- Minh chứng
CREATE INDEX idx_evidences_task    ON task_evidences(task_id);

-- Đánh giá
CREATE INDEX idx_reviews_task      ON task_reviews(task_id);
CREATE INDEX idx_reviews_latest    ON task_reviews(task_id, created_at DESC);

-- Bình luận
CREATE INDEX idx_comments_task     ON task_comments(task_id);

-- Thông báo
CREATE INDEX idx_notif_user_unread ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX idx_notif_user_all    ON notifications(user_id, created_at DESC);

-- Nhật ký
CREATE INDEX idx_logs_user         ON activity_logs(user_id);
CREATE INDEX idx_logs_entity       ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_logs_created      ON activity_logs(created_at DESC);

-- ============================================================================
-- 4. VIEW: Điểm KPI Công việc (tính toán realtime, không lưu trữ)
-- ============================================================================

CREATE VIEW task_scores_view AS
SELECT
  t.id              AS task_id,
  t.assignee_id,
  t.project_id,
  t.department,
  t.priority,
  t.due_date,
  t.submitted_at,
  t.completed_at,
  t.rejection_count,
  r.quality_score,
  r.evidence_score,

  -- Điểm Đúng hạn (tự động tính)
  CASE
    WHEN t.submitted_at IS NULL OR t.due_date IS NULL THEN NULL
    WHEN t.submitted_at::date <= t.due_date THEN 100
    WHEN (t.submitted_at::date - t.due_date) = 1 THEN 85
    WHEN (t.submitted_at::date - t.due_date) BETWEEN 2 AND 3 THEN 65
    WHEN (t.submitted_at::date - t.due_date) BETWEEN 4 AND 7 THEN 40
    ELSE 15
  END AS timeliness_score,

  -- Điểm Làm đúng lần đầu (tự động tính)
  CASE
    WHEN t.rejection_count = 0 THEN 100
    WHEN t.rejection_count = 1 THEN 50
    ELSE 20
  END AS first_time_pass_score,

  -- Điểm Tổng hợp (tự động tính theo công việc)
  -- Trọng số: Chất lượng 30%, Đúng hạn 30%, Tỷ lệ đạt 20%, Minh chứng 20%
  CASE
    WHEN r.quality_score IS NULL OR r.evidence_score IS NULL THEN NULL
    ELSE ROUND(
      (r.quality_score * 20 * 0.30) +
      (CASE
        WHEN t.submitted_at IS NULL OR t.due_date IS NULL THEN 50
        WHEN t.submitted_at::date <= t.due_date THEN 100
        WHEN (t.submitted_at::date - t.due_date) = 1 THEN 85
        WHEN (t.submitted_at::date - t.due_date) BETWEEN 2 AND 3 THEN 65
        WHEN (t.submitted_at::date - t.due_date) BETWEEN 4 AND 7 THEN 40
        ELSE 15
      END * 0.30) +
      (CASE
        WHEN t.rejection_count = 0 THEN 100
        WHEN t.rejection_count = 1 THEN 50
        ELSE 20
      END * 0.20) +
      (r.evidence_score * 20 * 0.20)
    )
  END AS final_score

FROM tasks t
LEFT JOIN LATERAL (
  SELECT quality_score, evidence_score
  FROM task_reviews
  WHERE task_id = t.id AND verdict = 'APPROVED'
  ORDER BY created_at DESC
  LIMIT 1
) r ON TRUE
WHERE t.status = 'DONE' AND t.deleted_at IS NULL;

COMMENT ON VIEW task_scores_view IS 'Điểm KPI tính theo thời gian thực. Chất lượng 30%, Đúng hạn 30%, Tỷ lệ đạt 20%, Minh chứng 20%. Không lưu trong DB → luôn cập nhật.';

-- ============================================================================
-- 5. HÀM HỖ TRỢ: Trigger tự động cập nhật updated_at
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Áp dụng trigger cho các bảng có updated_at
CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_project_members_updated_at
  BEFORE UPDATE ON project_members FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_tasks_updated_at
  BEFORE UPDATE ON tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_task_evidences_updated_at
  BEFORE UPDATE ON task_evidences FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_task_comments_updated_at
  BEFORE UPDATE ON task_comments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

COMMIT;

