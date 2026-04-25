-- ============================================================================
-- MIGRATION: Thêm cột branch (Chi nhánh) vào bảng projects và users
-- Phiên bản: v4.1
-- Ngày: 2026-04-18
-- ============================================================================
-- Lý do: Housef có 3 chi nhánh (Miền Bắc, Miền Trung, Miền Nam).
--        Mỗi dự án bắt buộc phải thuộc một chi nhánh.
--        User (nhân viên) có thể thuộc một chi nhánh (tuỳ chọn).
-- ============================================================================

BEGIN;

-- --------------------------------------------------------------------------
-- 1. Thêm cột branch vào bảng projects (BẮT BUỘC)
-- Dùng DEFAULT 'SOUTH' tạm thời để tương thích với dữ liệu cũ.
-- Sau khi migration, admin nên cập nhật branch cho các dự án cũ thực tế.
-- --------------------------------------------------------------------------
ALTER TABLE projects
  ADD COLUMN IF NOT EXISTS branch VARCHAR(10)
    NOT NULL
    DEFAULT 'SOUTH'
    CHECK (branch IN ('NORTH', 'CENTRAL', 'SOUTH'));

-- --------------------------------------------------------------------------
-- 2. Thêm cột branch vào bảng users (TUỲ CHỌN)
-- Nullable vì ADMIN/BOD/MANAGER không nhất thiết phải thuộc chi nhánh cụ thể.
-- --------------------------------------------------------------------------
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS branch VARCHAR(10)
    CHECK (branch IN ('NORTH', 'CENTRAL', 'SOUTH'));

-- --------------------------------------------------------------------------
-- 3. Index cho query hiệu suất cao
-- --------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_projects_branch
  ON projects(branch);

CREATE INDEX IF NOT EXISTS idx_users_branch
  ON users(branch)
  WHERE branch IS NOT NULL;

-- --------------------------------------------------------------------------
-- 4. Cập nhật comments
-- --------------------------------------------------------------------------
COMMENT ON COLUMN projects.branch IS 'Chi nhánh quản lý dự án. BẮT BUỘC. NORTH: Miền Bắc. CENTRAL: Miền Trung. SOUTH: Miền Nam.';
COMMENT ON COLUMN users.branch IS 'Chi nhánh của nhân viên. Nullable – ADMIN/BOD/MANAGER có thể không thuộc chi nhánh cụ thể nào.';

COMMIT;

-- ============================================================================
-- SAU KHI CHẠY MIGRATION NÀY:
-- 1. Cập nhật models Sequelize (project.js, user.js)
-- 2. Cập nhật dữ liệu seed / dự án cũ nếu cần
-- 3. Drop default trên projects.branch nếu muốn buộc admin chọn rõ ràng:
--    ALTER TABLE projects ALTER COLUMN branch DROP DEFAULT;
-- ============================================================================
