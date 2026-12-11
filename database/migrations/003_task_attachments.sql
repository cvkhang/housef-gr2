-- ============================================================================
-- MIGRATION 003: Đồng bộ schema SQL với Sequelize models
-- ============================================================================
-- Bản GR2 đã tạo bảng task_attachments và cột task_evidences.submission_round
-- bằng sequelize.sync({ alter: true }), nên init.sql không có. Migration này
-- ghi lại chúng bằng SQL. Dùng IF NOT EXISTS để chạy an toàn trên CSDL cũ đã có.
-- ============================================================================

BEGIN;

-- Lần nộp minh chứng (tăng khi task bị từ chối rồi nộp lại)
ALTER TABLE task_evidences
  ADD COLUMN IF NOT EXISTS submission_round INTEGER NOT NULL DEFAULT 1;

-- Tệp đính kèm của công việc (tài liệu tham khảo, khác với minh chứng)
CREATE TABLE IF NOT EXISTS task_attachments (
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

COMMENT ON TABLE task_attachments IS 'Tệp đính kèm của công việc (bản vẽ, tài liệu tham khảo). File lưu trên Supabase Storage.';

CREATE INDEX IF NOT EXISTS idx_attachments_task ON task_attachments(task_id);

DROP TRIGGER IF EXISTS trg_task_attachments_updated_at ON task_attachments;
CREATE TRIGGER trg_task_attachments_updated_at
  BEFORE UPDATE ON task_attachments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

COMMIT;
