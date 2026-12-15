-- ============================================================================
-- 010: Thông báo cho cổng khách hàng (phân hệ 2)
-- 1. Supabase được tạo từ thời GR2 bằng Sequelize sync nên nhiều cột là ENUM
--    (enum_<bảng>_<cột>), khác các file migration (VARCHAR + CHECK). Đổi mọi cột
--    ENUM trong schema public sang VARCHAR(50) để schema khớp migration và thêm
--    được giá trị mới. CSDL tạo từ migration không có cột ENUM nên bước này bỏ qua.
-- 2. Thêm loại thông báo cho phiếu phát sinh và bản thiết kế.
-- ============================================================================
BEGIN;

DO $$
DECLARE
  col RECORD;
BEGIN
  FOR col IN
    SELECT c.table_name, c.column_name, c.column_default
    FROM information_schema.columns c
    JOIN pg_type t ON t.typname = c.udt_name
    WHERE c.table_schema = 'public' AND t.typtype = 'e'
  LOOP
    -- Giá trị mặc định kiểu ENUM phải bỏ trước khi đổi kiểu, rồi đặt lại dạng chữ.
    IF col.column_default IS NOT NULL THEN
      EXECUTE format('ALTER TABLE %I ALTER COLUMN %I DROP DEFAULT', col.table_name, col.column_name);
    END IF;
    EXECUTE format('ALTER TABLE %I ALTER COLUMN %I TYPE VARCHAR(50) USING %I::text',
                   col.table_name, col.column_name, col.column_name);
    IF col.column_default IS NOT NULL THEN
      EXECUTE format('ALTER TABLE %I ALTER COLUMN %I SET DEFAULT %s',
                     col.table_name, col.column_name, regexp_replace(col.column_default, '::"?enum_[a-z_]+"?$', ''));
    END IF;
  END LOOP;
END $$;

ALTER TABLE notifications DROP CONSTRAINT IF EXISTS notifications_type_check;
ALTER TABLE notifications ADD CONSTRAINT notifications_type_check CHECK (type IN (
  'TASK_ASSIGNED', 'TASK_STATUS_CHANGED', 'EVIDENCE_UPLOADED', 'REVIEW_SUBMITTED', 'COMMENT_ADDED',
  'CHANGE_ORDER_SUBMITTED', 'CHANGE_ORDER_DECIDED', 'DESIGN_SUBMITTED', 'DESIGN_DECIDED'
));

-- Thông báo phiếu phát sinh, bản thiết kế trỏ tới dự án (reference_type = PROJECT): giữ CHECK như 001.
ALTER TABLE notifications DROP CONSTRAINT IF EXISTS notifications_reference_type_check;
ALTER TABLE notifications ADD CONSTRAINT notifications_reference_type_check
  CHECK (reference_type IN ('TASK', 'PROJECT'));

COMMIT;
