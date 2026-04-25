-- ============================================================================
-- SEED 00: Chuẩn bị – Thêm nhân sự & gán chi nhánh
-- Giữ nguyên 9 users hiện có (ID 1-9), thêm 11 người mới
-- ============================================================================
BEGIN;

-- 1. Gán branch cho users hiện có
UPDATE users SET branch = 'SOUTH' WHERE email IN (
  'manager1@housef.vn','manager2@housef.vn',
  'designer1@housef.vn','worker1@housef.vn','worker2@housef.vn',
  'supervisor1@housef.vn','designer2@housef.vn'
);
-- Admin & BOD: branch = NULL (giữ nguyên)

-- 2. Back-date users cũ cho hợp lý (công ty hoạt động từ T11/2025)
UPDATE users SET created_at = '2025-11-15 08:00:00+07' WHERE id <= 9;

-- 3. Back-date projects cũ
UPDATE projects SET created_at = '2026-03-01 09:00:00+07' WHERE name = 'Showroom Green Living';
UPDATE projects SET created_at = '2026-03-20 09:00:00+07' WHERE name = 'Biệt thự Thảo Điền';
UPDATE projects SET created_at = '2026-04-25 09:00:00+07' WHERE name = 'Văn phòng TechCorp';

-- 4. Gán branch cho projects cũ
UPDATE projects SET branch = 'SOUTH' WHERE branch IS NULL OR branch = '';

-- 5. Thêm nhân sự mới
-- Mật khẩu: "password123" (bcrypt)
INSERT INTO users (password, full_name, email, phone, position, role, department, branch, status, created_at, updated_at)
VALUES
  ('$2a$10$LJ1z5FvX.Pf7FQK8P0tXnO2vX5Q5V3v.7LJ1z5FvX.Pf7FQK8P0tX',
   'Nguyễn Thị Lan', 'manager3@housef.vn', '0901000010',
   'Kiến trúc sư', 'MANAGER', 'DESIGN', 'CENTRAL', 'ACTIVE', '2025-11-20 08:00:00+07', '2025-11-20 08:00:00+07'),

  ('$2a$10$LJ1z5FvX.Pf7FQK8P0tXnO2vX5Q5V3v.7LJ1z5FvX.Pf7FQK8P0tX',
   'Trương Văn Hải', 'painter1@housef.vn', '0901000011',
   'Thợ sơn', 'STAFF', 'CONSTRUCTION', 'SOUTH', 'ACTIVE', '2025-11-25 08:00:00+07', '2025-11-25 08:00:00+07'),

  ('$2a$10$LJ1z5FvX.Pf7FQK8P0tXnO2vX5Q5V3v.7LJ1z5FvX.Pf7FQK8P0tX',
   'Lý Minh Tuấn', 'mason1@housef.vn', '0901000012',
   'Thợ nề', 'STAFF', 'CONSTRUCTION', 'NORTH', 'ACTIVE', '2025-12-01 08:00:00+07', '2025-12-01 08:00:00+07'),

  ('$2a$10$LJ1z5FvX.Pf7FQK8P0tXnO2vX5Q5V3v.7LJ1z5FvX.Pf7FQK8P0tX',
   'Phan Thị Mai', 'designer3@housef.vn', '0901000013',
   'Thiết kế 3D', 'STAFF', 'DESIGN', 'SOUTH', 'ACTIVE', '2025-12-01 08:00:00+07', '2025-12-01 08:00:00+07'),

  ('$2a$10$LJ1z5FvX.Pf7FQK8P0tXnO2vX5Q5V3v.7LJ1z5FvX.Pf7FQK8P0tX',
   'Huỳnh Quốc Bảo', 'mep1@housef.vn', '0901000014',
   'Kỹ sư M&E', 'STAFF', 'TECHNICAL', 'SOUTH', 'ACTIVE', '2025-12-05 08:00:00+07', '2025-12-05 08:00:00+07'),

  ('$2a$10$LJ1z5FvX.Pf7FQK8P0tXnO2vX5Q5V3v.7LJ1z5FvX.Pf7FQK8P0tX',
   'Đặng Văn Khoa', 'carpenter2@housef.vn', '0901000015',
   'Thợ mộc', 'STAFF', 'CONSTRUCTION', 'CENTRAL', 'ACTIVE', '2025-12-10 08:00:00+07', '2025-12-10 08:00:00+07'),

  ('$2a$10$LJ1z5FvX.Pf7FQK8P0tXnO2vX5Q5V3v.7LJ1z5FvX.Pf7FQK8P0tX',
   'Vũ Thị Hương', 'designer4@housef.vn', '0901000016',
   'Thiết kế cảnh quan', 'STAFF', 'DESIGN', 'NORTH', 'ACTIVE', '2025-12-15 08:00:00+07', '2025-12-15 08:00:00+07'),

  ('$2a$10$LJ1z5FvX.Pf7FQK8P0tXnO2vX5Q5V3v.7LJ1z5FvX.Pf7FQK8P0tX',
   'Bùi Thanh Sơn', 'tiler1@housef.vn', '0901000017',
   'Thợ ốp lát', 'STAFF', 'CONSTRUCTION', 'SOUTH', 'ACTIVE', '2026-01-05 08:00:00+07', '2026-01-05 08:00:00+07'),

  ('$2a$10$LJ1z5FvX.Pf7FQK8P0tXnO2vX5Q5V3v.7LJ1z5FvX.Pf7FQK8P0tX',
   'Tô Minh Đức', 'electrical1@housef.vn', '0901000018',
   'Kỹ sư điện', 'STAFF', 'TECHNICAL', 'CENTRAL', 'ACTIVE', '2026-01-10 08:00:00+07', '2026-01-10 08:00:00+07'),

  ('$2a$10$LJ1z5FvX.Pf7FQK8P0tXnO2vX5Q5V3v.7LJ1z5FvX.Pf7FQK8P0tX',
   'Lương Thị Ngọc', 'cad1@housef.vn', '0901000019',
   'Họa viên AutoCAD', 'STAFF', 'DESIGN', 'SOUTH', 'ACTIVE', '2026-02-01 08:00:00+07', '2026-02-01 08:00:00+07'),

  ('$2a$10$LJ1z5FvX.Pf7FQK8P0tXnO2vX5Q5V3v.7LJ1z5FvX.Pf7FQK8P0tX',
   'Cao Văn Thắng', 'supervisor2@housef.vn', '0901000020',
   'Giám sát thi công', 'STAFF', 'CONSTRUCTION', 'NORTH', 'ACTIVE', '2026-02-15 08:00:00+07', '2026-02-15 08:00:00+07');

COMMIT;
-- ============================================================================
-- Kết quả: 20 users, branches đã gán, timestamps hợp lý
-- ============================================================================
