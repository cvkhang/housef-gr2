-- ============================================================================
-- SEED 03: Tháng 02/2026 – 1 dự án mới (Biệt thự Đà Lạt) + tasks tiếp tục
-- ============================================================================
BEGIN;

-- Dự án 7: Biệt thự Đà Lạt (IN_PROGRESS – dự án dài hạn)
WITH c AS (
  INSERT INTO customers (name, phone, email) VALUES ('Ông Hoàng Minh Trí', '0909876543', 'tri.hoang@outlook.com') RETURNING id
)
INSERT INTO projects (name, description, address, project_type, branch, budget, actual_cost, start_date, end_date, status, created_at, updated_at, customer_id)
VALUES (
  'Biệt thự Đà Lạt',
  'Thiết kế và thi công biệt thự nghỉ dưỡng 2 tầng, phong cách French Colonial.',
  '25 Trần Hưng Đạo, P.3, TP. Đà Lạt, Lâm Đồng',
  'RESIDENTIAL',
  'CENTRAL',
  1200000000,
  520000000,
  '2026-02-15',
  '2026-07-30',
  'IN_PROGRESS',
  '2026-02-10 09:00:00+07',
  '2026-05-15 10:00:00+07',
  (SELECT id FROM c)
);

-- Members dự án 7
INSERT INTO project_members (project_id, user_id, role_in_project, joined_at, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Biệt thự Đà Lạt'), (SELECT id FROM users WHERE email='manager3@housef.vn'), 'LEAD', '2026-02-10 09:00:00+07', '2026-02-10 09:00:00+07', '2026-02-10 09:00:00+07'),
  ((SELECT id FROM projects WHERE name='Biệt thự Đà Lạt'), (SELECT id FROM users WHERE email='designer3@housef.vn'), 'DESIGNER', '2026-02-12 08:00:00+07', '2026-02-12 08:00:00+07', '2026-02-12 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Biệt thự Đà Lạt'), (SELECT id FROM users WHERE email='carpenter2@housef.vn'), 'WORKER', '2026-02-15 08:00:00+07', '2026-02-15 08:00:00+07', '2026-02-15 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Biệt thự Đà Lạt'), (SELECT id FROM users WHERE email='electrical1@housef.vn'), 'WORKER', '2026-02-15 08:00:00+07', '2026-02-15 08:00:00+07', '2026-02-15 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Biệt thự Đà Lạt'), (SELECT id FROM users WHERE email='supervisor2@housef.vn'), 'SUPERVISOR', '2026-02-15 08:00:00+07', '2026-02-15 08:00:00+07', '2026-02-15 08:00:00+07');

-- Tasks dự án 7 (Biệt thự Đà Lạt) – mix statuses
INSERT INTO tasks (project_id, title, description, assignee_id, department, due_date, priority, status, rejection_count, submitted_at, completed_at, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Biệt thự Đà Lạt'),
   'Khảo sát hiện trạng biệt thự', 'Đo đạc mặt bằng, kiểm tra kết cấu, chụp ảnh.',
   (SELECT id FROM users WHERE email='designer3@housef.vn'), 'DESIGN',
   '2026-02-25', 'HIGH', 'DONE', 0,
   '2026-02-22 16:00:00+07', '2026-02-23 10:00:00+07', '2026-02-15 09:00:00+07', '2026-02-23 10:00:00+07'),

  ((SELECT id FROM projects WHERE name='Biệt thự Đà Lạt'),
   'Thiết kế concept French Colonial', 'Tông màu pastel, cửa sổ vòm, sàn gỗ tự nhiên.',
   (SELECT id FROM users WHERE email='designer3@housef.vn'), 'DESIGN',
   '2026-03-10', 'URGENT', 'DONE', 1,
   '2026-03-12 10:00:00+07', '2026-03-15 09:00:00+07', '2026-02-20 09:00:00+07', '2026-03-15 09:00:00+07'),

  ((SELECT id FROM projects WHERE name='Biệt thự Đà Lạt'),
   'Bản vẽ chi tiết tầng 1', 'Bản vẽ AutoCAD chi tiết phòng khách, bếp, phòng ăn.',
   (SELECT id FROM users WHERE email='cad1@housef.vn'), 'DESIGN',
   '2026-03-20', 'HIGH', 'DONE', 0,
   '2026-03-18 17:00:00+07', '2026-03-19 10:00:00+07', '2026-02-25 09:00:00+07', '2026-03-19 10:00:00+07'),

  ((SELECT id FROM projects WHERE name='Biệt thự Đà Lạt'),
   'Thi công hệ thống điện tầng 1', 'Đi dây âm tường, lắp tủ điện.',
   (SELECT id FROM users WHERE email='electrical1@housef.vn'), 'TECHNICAL',
   '2026-04-10', 'HIGH', 'DONE', 0,
   '2026-04-08 16:00:00+07', '2026-04-09 10:00:00+07', '2026-03-20 09:00:00+07', '2026-04-09 10:00:00+07');

-- Tasks tiếp tục dự án 4 (Vinhomes) – hoàn thành nốt
INSERT INTO tasks (project_id, title, description, assignee_id, department, due_date, priority, status, rejection_count, submitted_at, completed_at, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Căn hộ Vinhomes Grand Park'),
   'Lắp đặt nội thất phòng ngủ', 'Giường, tủ quần áo, bàn trang điểm theo thiết kế.',
   (SELECT id FROM users WHERE email='worker1@housef.vn'), 'CONSTRUCTION',
   '2026-02-15', 'MEDIUM', 'DONE', 0,
   '2026-02-14 16:00:00+07', '2026-02-15 09:00:00+07', '2026-02-01 09:00:00+07', '2026-02-15 09:00:00+07'),

  ((SELECT id FROM projects WHERE name='Căn hộ Vinhomes Grand Park'),
   'Vệ sinh công nghiệp và bàn giao', 'Dọn dẹp toàn bộ, bàn giao cho khách hàng.',
   (SELECT id FROM users WHERE email='painter1@housef.vn'), 'CONSTRUCTION',
   '2026-02-28', 'LOW', 'DONE', 0,
   '2026-02-26 16:00:00+07', '2026-02-27 10:00:00+07', '2026-02-16 09:00:00+07', '2026-02-27 10:00:00+07');

-- Tasks tiếp tục dự án 5 (Nhà hàng Phố Cổ) – hoàn thành
INSERT INTO tasks (project_id, title, description, assignee_id, department, due_date, priority, status, rejection_count, submitted_at, completed_at, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Nhà hàng Phố Cổ'),
   'Sơn trang trí tường ngoài', 'Sơn giả cổ, tone vàng kem theo phong cách Đông Dương.',
   (SELECT id FROM users WHERE email='painter1@housef.vn'), 'CONSTRUCTION',
   '2026-02-15', 'MEDIUM', 'DONE', 0,
   '2026-02-13 17:00:00+07', '2026-02-14 09:00:00+07', '2026-02-01 09:00:00+07', '2026-02-14 09:00:00+07'),

  ((SELECT id FROM projects WHERE name='Nhà hàng Phố Cổ'),
   'Nghiệm thu và bàn giao', 'Nghiệm thu toàn bộ hạng mục với chủ đầu tư.',
   (SELECT id FROM users WHERE email='supervisor2@housef.vn'), 'CONSTRUCTION',
   '2026-02-28', 'HIGH', 'DONE', 0,
   '2026-02-25 16:00:00+07', '2026-02-26 10:00:00+07', '2026-02-15 09:00:00+07', '2026-02-26 10:00:00+07');

-- Reviews T02
INSERT INTO task_reviews (task_id, reviewer_id, verdict, quality_score, evidence_score, comment, created_at) VALUES
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Khảo sát%'),
   (SELECT id FROM users WHERE email='manager3@housef.vn'), 'APPROVED', 4, 5, 'Bộ ảnh và số liệu đầy đủ, chi tiết.', '2026-02-23 10:00:00+07'),

  -- Concept bị reject 1 lần (trễ deadline)
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Thiết kế concept%'),
   (SELECT id FROM users WHERE email='manager3@housef.vn'), 'REJECTED', NULL, NULL, 'Cần điều chỉnh tỷ lệ cửa sổ vòm cho phù hợp.', '2026-03-11 09:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Thiết kế concept%'),
   (SELECT id FROM users WHERE email='manager3@housef.vn'), 'APPROVED', 4, 4, 'Concept đẹp, khách hàng approve.', '2026-03-15 09:00:00+07'),

  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Lắp đặt nội thất%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'APPROVED', 5, 4, 'Nội thất đẹp, đúng thiết kế.', '2026-02-15 09:00:00+07'),

  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Vệ sinh công nghiệp%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'APPROVED', 5, 5, 'Sạch sẽ, khách hàng hài lòng.', '2026-02-27 10:00:00+07'),

  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Nhà hàng Phố Cổ' AND t.title LIKE 'Sơn trang trí%'),
   (SELECT id FROM users WHERE email='manager2@housef.vn'), 'APPROVED', 4, 4, 'Màu sắc đúng tone, bề mặt đều.', '2026-02-14 09:00:00+07'),

  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Nhà hàng Phố Cổ' AND t.title LIKE 'Nghiệm thu%'),
   (SELECT id FROM users WHERE email='manager2@housef.vn'), 'APPROVED', 5, 5, 'Nghiệm thu thành công, khách hàng ký biên bản.', '2026-02-26 10:00:00+07');

-- Evidences T02
INSERT INTO task_evidences (task_id, file_url, file_type, file_name, file_size, uploaded_by, created_at, updated_at) VALUES
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Khảo sát%'),
   'https://storage.housef.vn/evidences/khaosat-dalat-01.jpg', 'image/jpeg', 'hien-trang-mat-tien.jpg', 3072000,
   (SELECT id FROM users WHERE email='designer3@housef.vn'), '2026-02-22 15:00:00+07', '2026-02-22 15:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Thiết kế concept%'),
   'https://storage.housef.vn/evidences/concept-french-v2.pdf', 'application/pdf', 'concept-french-colonial-v2.pdf', 10240000,
   (SELECT id FROM users WHERE email='designer3@housef.vn'), '2026-03-12 09:00:00+07', '2026-03-12 09:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Lắp đặt nội thất%'),
   'https://storage.housef.vn/evidences/noithat-phongngu.jpg', 'image/jpeg', 'phong-ngu-hoan-thanh.jpg', 2560000,
   (SELECT id FROM users WHERE email='worker1@housef.vn'), '2026-02-14 15:00:00+07', '2026-02-14 15:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Nhà hàng Phố Cổ' AND t.title LIKE 'Nghiệm thu%'),
   'https://storage.housef.vn/evidences/nghiemthu-nhahang.pdf', 'application/pdf', 'bien-ban-nghiem-thu.pdf', 1024000,
   (SELECT id FROM users WHERE email='supervisor2@housef.vn'), '2026-02-25 15:00:00+07', '2026-02-25 15:00:00+07');

-- Comments T02
INSERT INTO task_comments (task_id, author_id, content, created_at, updated_at) VALUES
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Thiết kế concept%'),
   (SELECT id FROM users WHERE email='manager3@housef.vn'), 'Khách hàng muốn cửa sổ vòm lớn hơn ở phòng khách.', '2026-03-08 10:00:00+07', '2026-03-08 10:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Thiết kế concept%'),
   (SELECT id FROM users WHERE email='designer3@housef.vn'), 'Dạ em sẽ điều chỉnh tỷ lệ trong bản v2.', '2026-03-08 14:00:00+07', '2026-03-08 14:00:00+07');

-- Notifications T02
INSERT INTO notifications (user_id, type, title, message, reference_type, reference_id, is_read, created_at) VALUES
  ((SELECT id FROM users WHERE email='designer3@housef.vn'), 'TASK_ASSIGNED', 'Bạn được giao việc mới', 'Khảo sát hiện trạng biệt thự - Dự án Biệt thự Đà Lạt', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Khảo sát%'), true, '2026-02-15 09:00:00+07'),
  ((SELECT id FROM users WHERE email='designer3@housef.vn'), 'REVIEW_SUBMITTED', 'Task bị từ chối', 'Concept French Colonial bị reject', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Thiết kế concept%'), true, '2026-03-11 09:00:00+07'),
  ((SELECT id FROM users WHERE email='manager1@housef.vn'), 'TASK_STATUS_CHANGED', 'Dự án đã hoàn thành', 'Căn hộ Vinhomes Grand Park - Tất cả task đã DONE', 'PROJECT',
   (SELECT id FROM projects WHERE name='Căn hộ Vinhomes Grand Park'), true, '2026-02-27 11:00:00+07');

-- Activity Logs T02
INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, created_at) VALUES
  ((SELECT id FROM users WHERE email='manager3@housef.vn'), 'CREATE', 'PROJECT',
   (SELECT id FROM projects WHERE name='Biệt thự Đà Lạt'), '{"name":"Biệt thự Đà Lạt","branch":"CENTRAL"}', '2026-02-10 09:00:00+07'),
  ((SELECT id FROM users WHERE email='manager1@housef.vn'), 'UPDATE_STATUS', 'PROJECT',
   (SELECT id FROM projects WHERE name='Căn hộ Vinhomes Grand Park'), '{"from":"IN_PROGRESS","to":"COMPLETED"}', '2026-02-27 11:00:00+07'),
  ((SELECT id FROM users WHERE email='manager2@housef.vn'), 'UPDATE_STATUS', 'PROJECT',
   (SELECT id FROM projects WHERE name='Nhà hàng Phố Cổ'), '{"from":"IN_PROGRESS","to":"COMPLETED"}', '2026-02-26 11:00:00+07');

COMMIT;
