-- ============================================================================
-- SEED 05: Tháng 04/2026 – Chung cư Manor Hà Nội + tasks Đà Lạt & Milano
-- Dự án 1 (Biệt thự Thảo Điền) đã có từ init.sql, start 2026-04-01
-- ============================================================================
BEGIN;

-- Dự án 9: Chung cư The Manor Hà Nội
WITH c AS (
  INSERT INTO customers (name, phone, email) VALUES ('Anh Vũ Đình Khôi', '0981234567', 'khoi.vu@gmail.com') RETURNING id
)
INSERT INTO projects (name, description, address, project_type, branch, budget, actual_cost, start_date, end_date, status, created_at, updated_at, customer_id)
VALUES (
  'Chung cư The Manor Hà Nội',
  'Thiết kế nội thất căn hộ penthouse 180m2, phong cách luxury modern.',
  'PH-01, Tòa A, The Manor, Mỹ Đình, Hà Nội',
  'RESIDENTIAL',
  'NORTH',
  900000000,
  180000000,
  '2026-04-10',
  '2026-08-30',
  'IN_PROGRESS',
  '2026-04-05 09:00:00+07',
  '2026-05-15 10:00:00+07',
  (SELECT id FROM c)
);

-- Members dự án 9
INSERT INTO project_members (project_id, user_id, role_in_project, joined_at, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Chung cư The Manor Hà Nội'), (SELECT id FROM users WHERE email='manager2@housef.vn'), 'LEAD', '2026-04-05 09:00:00+07', '2026-04-05 09:00:00+07', '2026-04-05 09:00:00+07'),
  ((SELECT id FROM projects WHERE name='Chung cư The Manor Hà Nội'), (SELECT id FROM users WHERE email='designer4@housef.vn'), 'DESIGNER', '2026-04-08 08:00:00+07', '2026-04-08 08:00:00+07', '2026-04-08 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Chung cư The Manor Hà Nội'), (SELECT id FROM users WHERE email='mason1@housef.vn'), 'WORKER', '2026-04-10 08:00:00+07', '2026-04-10 08:00:00+07', '2026-04-10 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Chung cư The Manor Hà Nội'), (SELECT id FROM users WHERE email='supervisor2@housef.vn'), 'SUPERVISOR', '2026-04-08 08:00:00+07', '2026-04-08 08:00:00+07', '2026-04-08 08:00:00+07');

-- Tasks dự án 9 (Manor) – mix DONE và IN_PROGRESS
INSERT INTO tasks (project_id, title, description, assignee_id, department, due_date, priority, status, rejection_count, submitted_at, completed_at, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Chung cư The Manor Hà Nội'),
   'Khảo sát và đo đạc penthouse', 'Đo kích thước, kiểm tra view, ghi nhận hạ tầng có sẵn.',
   (SELECT id FROM users WHERE email='designer4@housef.vn'), 'DESIGN',
   '2026-04-18', 'HIGH', 'DONE', 0,
   '2026-04-16 16:00:00+07', '2026-04-17 10:00:00+07', '2026-04-10 09:00:00+07', '2026-04-17 10:00:00+07'),

  ((SELECT id FROM projects WHERE name='Chung cư The Manor Hà Nội'),
   'Thiết kế concept luxury modern', 'Tông đen-vàng gold, vật liệu cao cấp, ánh sáng ấm.',
   (SELECT id FROM users WHERE email='designer4@housef.vn'), 'DESIGN',
   '2026-05-05', 'URGENT', 'DONE', 0,
   '2026-05-03 16:00:00+07', '2026-05-04 10:00:00+07', '2026-04-18 09:00:00+07', '2026-05-04 10:00:00+07'),

  ((SELECT id FROM projects WHERE name='Chung cư The Manor Hà Nội'),
   'Bản vẽ kỹ thuật thi công', 'Bản vẽ chi tiết toàn bộ phòng, kèm bóc tách vật tư.',
   (SELECT id FROM users WHERE email='designer4@housef.vn'), 'DESIGN',
   '2026-05-20', 'HIGH', 'PENDING_REVIEW', 0,
   '2026-05-18 16:00:00+07', NULL, '2026-05-05 09:00:00+07', '2026-05-18 16:00:00+07'),

  ((SELECT id FROM projects WHERE name='Chung cư The Manor Hà Nội'),
   'Phá dỡ và xử lý mặt bằng', 'Tháo dỡ nội thất cũ, xử lý tường và sàn.',
   (SELECT id FROM users WHERE email='mason1@housef.vn'), 'CONSTRUCTION',
   '2026-05-15', 'MEDIUM', 'DONE', 0,
   '2026-05-13 17:00:00+07', '2026-05-14 10:00:00+07', '2026-04-25 09:00:00+07', '2026-05-14 10:00:00+07');

-- Tasks tiếp tục Biệt thự Đà Lạt (T04)
INSERT INTO tasks (project_id, title, description, assignee_id, department, due_date, priority, status, rejection_count, submitted_at, completed_at, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Biệt thự Đà Lạt'),
   'Đóng cửa sổ vòm gỗ tầng 1', 'Cửa sổ vòm gỗ sồi, 6 bộ, kích thước theo bản vẽ.',
   (SELECT id FROM users WHERE email='carpenter2@housef.vn'), 'CONSTRUCTION',
   '2026-04-30', 'HIGH', 'DONE', 0,
   '2026-04-28 16:00:00+07', '2026-04-29 10:00:00+07', '2026-04-10 09:00:00+07', '2026-04-29 10:00:00+07'),

  ((SELECT id FROM projects WHERE name='Biệt thự Đà Lạt'),
   'Ốp sàn gỗ tự nhiên tầng 1', 'Sàn gỗ teak, 120m2, có lớp cách ẩm.',
   (SELECT id FROM users WHERE email='carpenter2@housef.vn'), 'CONSTRUCTION',
   '2026-05-15', 'HIGH', 'IN_PROGRESS', 0,
   NULL, NULL, '2026-04-20 09:00:00+07', '2026-05-10 10:00:00+07');

-- Reviews T04
INSERT INTO task_reviews (task_id, reviewer_id, verdict, quality_score, evidence_score, comment, created_at) VALUES
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Chung cư The Manor Hà Nội' AND t.title LIKE 'Khảo sát%'),
   (SELECT id FROM users WHERE email='manager2@housef.vn'), 'APPROVED', 5, 5, 'Số liệu chi tiết, ảnh panorama đẹp.', '2026-04-17 10:00:00+07'),

  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Chung cư The Manor Hà Nội' AND t.title LIKE 'Thiết kế concept%'),
   (SELECT id FROM users WHERE email='manager2@housef.vn'), 'APPROVED', 5, 5, 'Concept luxury tuyệt vời, khách hàng rất thích.', '2026-05-04 10:00:00+07'),

  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Chung cư The Manor Hà Nội' AND t.title LIKE 'Phá dỡ%'),
   (SELECT id FROM users WHERE email='manager2@housef.vn'), 'APPROVED', 4, 3, 'Mặt bằng sạch, sẵn sàng thi công.', '2026-05-14 10:00:00+07'),

  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Thi công hệ thống điện%'),
   (SELECT id FROM users WHERE email='manager3@housef.vn'), 'APPROVED', 4, 4, 'Hệ thống điện đúng tiêu chuẩn.', '2026-04-09 10:00:00+07'),

  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Đóng cửa sổ vòm%'),
   (SELECT id FROM users WHERE email='manager3@housef.vn'), 'APPROVED', 5, 5, 'Cửa sổ vòm rất đẹp, đúng phong cách.', '2026-04-29 10:00:00+07'),

  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Văn phòng StartupHub' AND t.title LIKE 'Lắp đặt hệ thống HVAC%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'APPROVED', 5, 4, 'Hệ thống VRV chạy ổn định, nhiệt độ đều.', '2026-02-14 11:00:00+07');

-- Evidences T04
INSERT INTO task_evidences (task_id, file_url, file_type, file_name, file_size, uploaded_by, created_at, updated_at) VALUES
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Chung cư The Manor Hà Nội' AND t.title LIKE 'Khảo sát%'),
   'https://storage.housef.vn/evidences/khaosat-manor.jpg', 'image/jpeg', 'panorama-penthouse.jpg', 5120000,
   (SELECT id FROM users WHERE email='designer4@housef.vn'), '2026-04-16 15:00:00+07', '2026-04-16 15:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Chung cư The Manor Hà Nội' AND t.title LIKE 'Thiết kế concept%'),
   'https://storage.housef.vn/evidences/concept-luxury-manor.pdf', 'application/pdf', 'concept-luxury-modern.pdf', 12288000,
   (SELECT id FROM users WHERE email='designer4@housef.vn'), '2026-05-03 15:00:00+07', '2026-05-03 15:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Chung cư The Manor Hà Nội' AND t.title LIKE 'Bản vẽ kỹ thuật%'),
   'https://storage.housef.vn/evidences/banve-manor.dwg', 'application/acad', 'ky-thuat-thi-cong-manor.dwg', 6144000,
   (SELECT id FROM users WHERE email='designer4@housef.vn'), '2026-05-18 15:00:00+07', '2026-05-18 15:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Đóng cửa sổ vòm%'),
   'https://storage.housef.vn/evidences/cuaso-vom-dalat.jpg', 'image/jpeg', 'cua-so-vom-hoan-thanh.jpg', 3072000,
   (SELECT id FROM users WHERE email='carpenter2@housef.vn'), '2026-04-28 15:00:00+07', '2026-04-28 15:00:00+07');

-- Comments T04
INSERT INTO task_comments (task_id, author_id, content, created_at, updated_at) VALUES
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Chung cư The Manor Hà Nội' AND t.title LIKE 'Thiết kế concept%'),
   (SELECT id FROM users WHERE email='manager2@housef.vn'), 'Khách hàng yêu cầu thêm khu mini-bar trong phòng khách.', '2026-04-25 10:00:00+07', '2026-04-25 10:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Chung cư The Manor Hà Nội' AND t.title LIKE 'Thiết kế concept%'),
   (SELECT id FROM users WHERE email='designer4@housef.vn'), 'Em đã bổ sung mini-bar vào concept, xin anh review.', '2026-05-03 14:00:00+07', '2026-05-03 14:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Ốp sàn gỗ%'),
   (SELECT id FROM users WHERE email='carpenter2@housef.vn'), 'Gỗ teak đã nhập về, đang xử lý cách ẩm.', '2026-05-05 09:00:00+07', '2026-05-05 09:00:00+07');

-- Notifications T04
INSERT INTO notifications (user_id, type, title, message, reference_type, reference_id, is_read, created_at) VALUES
  ((SELECT id FROM users WHERE email='designer4@housef.vn'), 'TASK_ASSIGNED', 'Bạn được giao việc mới', 'Khảo sát penthouse - Dự án The Manor', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Chung cư The Manor Hà Nội' AND t.title LIKE 'Khảo sát%'), true, '2026-04-10 09:00:00+07'),
  ((SELECT id FROM users WHERE email='designer4@housef.vn'), 'REVIEW_SUBMITTED', 'Task đã được duyệt', 'Concept luxury modern đã APPROVED', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Chung cư The Manor Hà Nội' AND t.title LIKE 'Thiết kế concept%'), true, '2026-05-04 10:00:00+07'),
  ((SELECT id FROM users WHERE email='carpenter2@housef.vn'), 'TASK_ASSIGNED', 'Bạn được giao việc mới', 'Đóng cửa sổ vòm - Dự án Biệt thự Đà Lạt', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Đóng cửa sổ vòm%'), true, '2026-04-10 09:00:00+07'),
  ((SELECT id FROM users WHERE email='manager2@housef.vn'), 'TASK_STATUS_CHANGED', 'Task chuyển trạng thái', 'Bản vẽ kỹ thuật chờ duyệt - The Manor', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Chung cư The Manor Hà Nội' AND t.title LIKE 'Bản vẽ kỹ thuật%'), false, '2026-05-18 16:00:00+07');

-- Activity Logs T04
INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, created_at) VALUES
  ((SELECT id FROM users WHERE email='manager2@housef.vn'), 'CREATE', 'PROJECT',
   (SELECT id FROM projects WHERE name='Chung cư The Manor Hà Nội'), '{"name":"Chung cư The Manor Hà Nội","branch":"NORTH"}', '2026-04-05 09:00:00+07'),
  ((SELECT id FROM users WHERE email='manager2@housef.vn'), 'REVIEW', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Chung cư The Manor Hà Nội' AND t.title LIKE 'Thiết kế concept%'),
   '{"verdict":"APPROVED","quality_score":5}', '2026-05-04 10:00:00+07');

COMMIT;
