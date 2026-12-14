-- ============================================================================
-- SEED 000: Dữ liệu nền – 9 người dùng, 3 dự án, thành viên, công việc
-- Tách từ phần dữ liệu mẫu của init.sql (GR2).
-- Mật khẩu mọi tài khoản mẫu: "password123"
-- ============================================================================
BEGIN;
-- Mật khẩu: "password123" (bcrypt hash)
INSERT INTO users (password, full_name, email, phone, position, role, department, status)
VALUES
  -- ADMIN
  ('$2b$10$IpXpJDyZFZvAUMF5LVZu9uoSWJbH2OK3p517RVXicvNbbFYoC528e', 'Nguyễn Văn Admin', 'admin@housef.vn', '0901000001', 'Quản trị hệ thống', 'ADMIN', NULL, 'ACTIVE'),

  -- MANAGER
  ('$2b$10$IpXpJDyZFZvAUMF5LVZu9uoSWJbH2OK3p517RVXicvNbbFYoC528e', 'Trần Thị Manager', 'manager1@housef.vn', '0901000002', 'Kiến trúc sư trưởng', 'MANAGER', 'DESIGN', 'ACTIVE'),
  ('$2b$10$IpXpJDyZFZvAUMF5LVZu9uoSWJbH2OK3p517RVXicvNbbFYoC528e', 'Lê Hoàng Manager', 'manager2@housef.vn', '0901000003', 'Kỹ sư xây dựng', 'MANAGER', 'CONSTRUCTION', 'ACTIVE'),

  -- STAFF
  ('$2b$10$IpXpJDyZFZvAUMF5LVZu9uoSWJbH2OK3p517RVXicvNbbFYoC528e', 'Phạm Minh Thiết Kế', 'designer1@housef.vn', '0901000004', 'Thiết kế nội thất', 'STAFF', 'DESIGN', 'ACTIVE'),
  ('$2b$10$IpXpJDyZFZvAUMF5LVZu9uoSWJbH2OK3p517RVXicvNbbFYoC528e', 'Võ Thanh Thợ Mộc', 'worker1@housef.vn', '0901000005', 'Thợ mộc', 'STAFF', 'CONSTRUCTION', 'ACTIVE'),
  ('$2b$10$IpXpJDyZFZvAUMF5LVZu9uoSWJbH2OK3p517RVXicvNbbFYoC528e', 'Đỗ Quốc Thợ Điện', 'worker2@housef.vn', '0901000006', 'Thợ điện', 'STAFF', 'TECHNICAL', 'ACTIVE'),
  ('$2b$10$IpXpJDyZFZvAUMF5LVZu9uoSWJbH2OK3p517RVXicvNbbFYoC528e', 'Ngô Thị Giám Sát', 'supervisor1@housef.vn', '0901000007', 'Giám sát công trình', 'STAFF', 'CONSTRUCTION', 'ACTIVE'),
  ('$2b$10$IpXpJDyZFZvAUMF5LVZu9uoSWJbH2OK3p517RVXicvNbbFYoC528e', 'Hoàng Anh KTS', 'designer2@housef.vn', '0901000008', 'Kiến trúc sư nội thất', 'STAFF', 'DESIGN', 'ACTIVE'),

  -- BOD
  ('$2b$10$IpXpJDyZFZvAUMF5LVZu9uoSWJbH2OK3p517RVXicvNbbFYoC528e', 'Bùi Đại Giám Đốc', 'bod@housef.vn', '0901000009', 'Giám đốc điều hành', 'BOD', NULL, 'ACTIVE');

-- Dự án mẫu 1: Nhà ở
WITH c AS (
  INSERT INTO customers (name, phone, email) VALUES ('Anh Nguyễn Hoàng', '0912345678', 'hoang.nguyen@gmail.com') RETURNING id
)
INSERT INTO projects (name, description, address, project_type, budget, actual_cost, notes, start_date, end_date, status, customer_id)
VALUES (
  'Biệt thự Thảo Điền',
  'Thiết kế và thi công nội thất biệt thự 3 tầng khu Thảo Điền, phong cách hiện đại tối giản.',
  '123 Đường Xuân Thủy, P. Thảo Điền, TP. Thủ Đức, TP.HCM',
  'RESIDENTIAL',
  1500000000,
  0,
  'Khách hàng yêu cầu hoàn thành trước Tết Nguyên Đán.',
  '2026-04-01',
  '2026-08-30',
  'IN_PROGRESS',
  (SELECT id FROM c)
);

-- Dự án mẫu 2: Văn phòng
WITH c AS (
  INSERT INTO customers (name, phone, email) VALUES ('Chị Lê Thu Hà', '0987654321', 'ha.le@techcorp.vn') RETURNING id
)
INSERT INTO projects (name, description, address, project_type, budget, actual_cost, notes, start_date, end_date, status, customer_id)
VALUES (
  'Văn phòng TechCorp',
  'Thiết kế nội thất văn phòng 500m2, phong cách công nghệ hiện đại.',
  '456 Nguyễn Huệ, Q.1, TP.HCM',
  'OFFICE',
  800000000,
  0,
  NULL,
  '2026-05-01',
  '2026-09-30',
  'PLANNING',
  (SELECT id FROM c)
);

-- Dự án mẫu 3: Thương mại
WITH c AS (
  INSERT INTO customers (name, phone, email) VALUES ('Công ty Green Living Co.', '02812345678', 'info@greenliving.vn') RETURNING id
)
INSERT INTO projects (name, description, address, project_type, budget, actual_cost, notes, start_date, end_date, status, customer_id)
VALUES (
  'Showroom Green Living',
  'Thiết kế showroom nội thất xanh, tập trung vật liệu bền vững.',
  '789 Đường Cộng Hòa, Q. Tân Bình, TP.HCM',
  'COMMERCIAL',
  2000000000,
  0,
  'Ưu tiên sử dụng vật liệu tái chế.',
  '2026-03-15',
  '2026-06-15',
  'IN_PROGRESS',
  (SELECT id FROM c)
);

-- Thành viên dự án
-- Dự án 1: Biệt thự Thảo Điền
INSERT INTO project_members (project_id, user_id, role_in_project) VALUES
  (1, 2, 'LEAD'),        -- Trần Thị Manager = Trưởng DA
  (1, 3, 'DEPUTY'),      -- Lê Hoàng Manager = Phó DA
  (1, 4, 'DESIGNER'),    -- Phạm Minh = Thiết kế
  (1, 5, 'WORKER'),      -- Võ Thanh = Thợ mộc
  (1, 6, 'WORKER'),      -- Đỗ Quốc = Thợ điện
  (1, 7, 'SUPERVISOR');   -- Ngô Thị = Giám sát

-- Dự án 2: Văn phòng TechCorp
INSERT INTO project_members (project_id, user_id, role_in_project) VALUES
  (2, 3, 'LEAD'),        -- Lê Hoàng = Trưởng DA (ở DA khác làm Phó)
  (2, 8, 'DESIGNER'),    -- Hoàng Anh = Thiết kế
  (2, 5, 'WORKER');      -- Võ Thanh = Thợ mộc

-- Dự án 3: Showroom Green Living
INSERT INTO project_members (project_id, user_id, role_in_project) VALUES
  (3, 2, 'LEAD'),        -- Trần Thị = Trưởng DA
  (3, 7, 'SUPERVISOR'),  -- Ngô Thị = Giám sát
  (3, 4, 'DESIGNER'),    -- Phạm Minh = Thiết kế
  (3, 6, 'WORKER');      -- Đỗ Quốc = Thợ điện

-- Công việc mẫu (Dự án 1)
INSERT INTO tasks (project_id, title, description, assignee_id, department, due_date, priority, status) VALUES
  (1, 'Thiết kế bản vẽ mặt bằng tầng 1', 'Bao gồm phòng khách, bếp, phòng ăn. Phong cách minimalist.', 4, 'DESIGN', '2026-04-20', 'HIGH', 'IN_PROGRESS'),
  (1, 'Lắp đặt hệ thống điện tầng 1', 'Theo bản vẽ kỹ thuật đã duyệt.', 6, 'TECHNICAL', '2026-05-15', 'MEDIUM', 'TODO'),
  (1, 'Đóng tủ bếp gỗ walnut', 'Kích thước 3.2m x 0.6m x 2.4m. Gỗ walnut nhập khẩu.', 5, 'CONSTRUCTION', '2026-06-01', 'HIGH', 'TODO'),
  (1, 'Giám sát thi công phòng khách', 'Kiểm tra tiến độ và chất lượng thi công hàng tuần.', 7, 'CONSTRUCTION', '2026-07-30', 'MEDIUM', 'IN_PROGRESS');

-- Công việc mẫu (Dự án 3)
INSERT INTO tasks (project_id, title, description, assignee_id, department, due_date, priority, status) VALUES
  (3, 'Thiết kế concept showroom', 'Concept xanh, tái chế, eco-friendly.', 4, 'DESIGN', '2026-04-15', 'URGENT', 'PENDING_REVIEW'),
  (3, 'Lắp đặt hệ thống chiếu sáng', 'LED tiết kiệm năng lượng, điều chỉnh màu sắc.', 6, 'TECHNICAL', '2026-05-20', 'HIGH', 'TODO');


COMMIT;
