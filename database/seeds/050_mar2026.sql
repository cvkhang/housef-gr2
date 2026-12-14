-- ============================================================================
-- SEED 04: Tháng 03/2026 – Showroom Milano + tasks cho Đà Lạt & StartupHub
-- Dự án 3 (Showroom Green Living) đã có từ init.sql, start 2026-03-15
-- ============================================================================
BEGIN;

-- Dự án 8: Showroom Nội thất Milano
WITH c AS (
  INSERT INTO customers (name, phone, email) VALUES ('Công ty TNHH Milano Furniture', '02838123456', 'info@milanofurniture.vn') RETURNING id
)
INSERT INTO projects (name, description, address, project_type, branch, budget, actual_cost, start_date, end_date, status, created_at, updated_at, customer_id)
VALUES (
  'Showroom Nội thất Milano',
  'Thiết kế showroom 400m2 trưng bày nội thất cao cấp phong cách Ý.',
  '200 Điện Biên Phủ, Q. Bình Thạnh, TP.HCM',
  'COMMERCIAL',
  'SOUTH',
  1800000000,
  750000000,
  '2026-03-01',
  '2026-06-30',
  'IN_PROGRESS',
  '2026-02-25 09:00:00+07',
  '2026-05-10 10:00:00+07',
  (SELECT id FROM c)
);

-- Members dự án 8
INSERT INTO project_members (project_id, user_id, role_in_project, joined_at, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Showroom Nội thất Milano'), (SELECT id FROM users WHERE email='manager1@housef.vn'), 'LEAD', '2026-02-25 09:00:00+07', '2026-02-25 09:00:00+07', '2026-02-25 09:00:00+07'),
  ((SELECT id FROM projects WHERE name='Showroom Nội thất Milano'), (SELECT id FROM users WHERE email='designer1@housef.vn'), 'DESIGNER', '2026-03-01 08:00:00+07', '2026-03-01 08:00:00+07', '2026-03-01 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Showroom Nội thất Milano'), (SELECT id FROM users WHERE email='designer3@housef.vn'), 'DESIGNER', '2026-03-01 08:00:00+07', '2026-03-01 08:00:00+07', '2026-03-01 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Showroom Nội thất Milano'), (SELECT id FROM users WHERE email='tiler1@housef.vn'), 'WORKER', '2026-03-05 08:00:00+07', '2026-03-05 08:00:00+07', '2026-03-05 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Showroom Nội thất Milano'), (SELECT id FROM users WHERE email='painter1@housef.vn'), 'WORKER', '2026-03-05 08:00:00+07', '2026-03-05 08:00:00+07', '2026-03-05 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Showroom Nội thất Milano'), (SELECT id FROM users WHERE email='mep1@housef.vn'), 'WORKER', '2026-03-05 08:00:00+07', '2026-03-05 08:00:00+07', '2026-03-05 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Showroom Nội thất Milano'), (SELECT id FROM users WHERE email='supervisor1@housef.vn'), 'SUPERVISOR', '2026-03-01 08:00:00+07', '2026-03-01 08:00:00+07', '2026-03-01 08:00:00+07');

-- Tasks dự án 8 (Milano)
INSERT INTO tasks (project_id, title, description, assignee_id, department, due_date, priority, status, rejection_count, submitted_at, completed_at, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Showroom Nội thất Milano'),
   'Thiết kế mặt bằng showroom', 'Layout khu trưng bày, lối đi, khu VIP.',
   (SELECT id FROM users WHERE email='designer1@housef.vn'), 'DESIGN',
   '2026-03-15', 'URGENT', 'DONE', 0,
   '2026-03-13 16:00:00+07', '2026-03-14 10:00:00+07', '2026-03-01 09:00:00+07', '2026-03-14 10:00:00+07'),

  ((SELECT id FROM projects WHERE name='Showroom Nội thất Milano'),
   'Render 3D không gian showroom', 'Render góc nhìn chính, khu VIP, quầy lễ tân.',
   (SELECT id FROM users WHERE email='designer3@housef.vn'), 'DESIGN',
   '2026-03-25', 'HIGH', 'DONE', 0,
   '2026-03-24 17:00:00+07', '2026-03-25 09:00:00+07', '2026-03-10 09:00:00+07', '2026-03-25 09:00:00+07'),

  ((SELECT id FROM projects WHERE name='Showroom Nội thất Milano'),
   'Ốp lát sàn đá marble', 'Đá marble trắng Carrara, 400m2.',
   (SELECT id FROM users WHERE email='tiler1@housef.vn'), 'CONSTRUCTION',
   '2026-04-15', 'HIGH', 'DONE', 1,
   '2026-04-18 10:00:00+07', '2026-04-20 09:00:00+07', '2026-03-20 09:00:00+07', '2026-04-20 09:00:00+07'),

  ((SELECT id FROM projects WHERE name='Showroom Nội thất Milano'),
   'Sơn tường và trần showroom', 'Sơn trắng cao cấp, trần thạch cao có hệ đèn.',
   (SELECT id FROM users WHERE email='painter1@housef.vn'), 'CONSTRUCTION',
   '2026-04-20', 'MEDIUM', 'DONE', 0,
   '2026-04-18 16:00:00+07', '2026-04-19 10:00:00+07', '2026-03-25 09:00:00+07', '2026-04-19 10:00:00+07'),

  ((SELECT id FROM projects WHERE name='Showroom Nội thất Milano'),
   'Lắp đặt hệ thống chiếu sáng showroom', 'Track light, spotlight, đèn ambient cho trưng bày.',
   (SELECT id FROM users WHERE email='mep1@housef.vn'), 'TECHNICAL',
   '2026-04-25', 'HIGH', 'IN_PROGRESS', 0,
   NULL, NULL, '2026-03-30 09:00:00+07', '2026-05-01 10:00:00+07');

-- Tasks tiếp tục StartupHub (T03)
INSERT INTO tasks (project_id, title, description, assignee_id, department, due_date, priority, status, rejection_count, submitted_at, completed_at, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Văn phòng StartupHub'),
   'Lắp đặt nội thất phòng họp', '4 phòng họp: bàn, ghế, màn chiếu, whiteboard.',
   (SELECT id FROM users WHERE email='worker1@housef.vn'), 'CONSTRUCTION',
   '2026-03-15', 'MEDIUM', 'DONE', 0,
   '2026-03-14 16:00:00+07', '2026-03-15 09:00:00+07', '2026-03-01 09:00:00+07', '2026-03-15 09:00:00+07'),

  ((SELECT id FROM projects WHERE name='Văn phòng StartupHub'),
   'Thiết kế và thi công khu pantry', 'Bếp nhỏ, quầy pha chế, tủ lạnh, kệ ly.',
   (SELECT id FROM users WHERE email='worker1@housef.vn'), 'CONSTRUCTION',
   '2026-03-25', 'LOW', 'DONE', 0,
   '2026-03-23 17:00:00+07', '2026-03-24 10:00:00+07', '2026-03-05 09:00:00+07', '2026-03-24 10:00:00+07');

-- Reviews T03
INSERT INTO task_reviews (task_id, reviewer_id, verdict, quality_score, evidence_score, comment, created_at) VALUES
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Showroom Nội thất Milano' AND t.title LIKE 'Thiết kế mặt bằng%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'APPROVED', 5, 5, 'Layout chuyên nghiệp, khách hàng approve.', '2026-03-14 10:00:00+07'),

  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Showroom Nội thất Milano' AND t.title LIKE 'Render 3D%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'APPROVED', 5, 5, 'Render chất lượng cao, rất ấn tượng.', '2026-03-25 09:00:00+07'),

  -- Sàn marble bị reject 1 lần (trễ deadline)
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Showroom Nội thất Milano' AND t.title LIKE 'Ốp lát sàn%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'REJECTED', NULL, NULL, 'Mối nối giữa các tấm marble chưa đều, cần mài lại.', '2026-04-16 09:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Showroom Nội thất Milano' AND t.title LIKE 'Ốp lát sàn%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'APPROVED', 4, 3, 'Đã sửa, chấp nhận được.', '2026-04-20 09:00:00+07'),

  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Showroom Nội thất Milano' AND t.title LIKE 'Sơn tường%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'APPROVED', 4, 4, 'Sơn đều, trần đẹp.', '2026-04-19 10:00:00+07'),

  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Bản vẽ chi tiết%'),
   (SELECT id FROM users WHERE email='manager3@housef.vn'), 'APPROVED', 4, 5, 'Bản vẽ chi tiết, đủ thông tin thi công.', '2026-03-19 10:00:00+07'),

  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Văn phòng StartupHub' AND t.title LIKE 'Lắp đặt nội thất phòng họp%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'APPROVED', 4, 4, 'Phòng họp đầy đủ trang thiết bị.', '2026-03-15 09:00:00+07'),

  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Văn phòng StartupHub' AND t.title LIKE 'Thiết kế và thi công khu pantry%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'APPROVED', 3, 3, 'Pantry nhỏ gọn, đạt yêu cầu cơ bản.', '2026-03-24 10:00:00+07');

-- Evidences T03
INSERT INTO task_evidences (task_id, file_url, file_type, file_name, file_size, uploaded_by, created_at, updated_at) VALUES
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Showroom Nội thất Milano' AND t.title LIKE 'Thiết kế mặt bằng%'),
   'https://storage.housef.vn/evidences/layout-milano.dwg', 'application/acad', 'layout-showroom-milano.dwg', 5120000,
   (SELECT id FROM users WHERE email='designer1@housef.vn'), '2026-03-13 15:00:00+07', '2026-03-13 15:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Showroom Nội thất Milano' AND t.title LIKE 'Render 3D%'),
   'https://storage.housef.vn/evidences/render-milano-01.jpg', 'image/jpeg', 'render-goc-chinh.jpg', 8192000,
   (SELECT id FROM users WHERE email='designer3@housef.vn'), '2026-03-24 16:00:00+07', '2026-03-24 16:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Showroom Nội thất Milano' AND t.title LIKE 'Render 3D%'),
   'https://storage.housef.vn/evidences/render-milano-02.jpg', 'image/jpeg', 'render-khu-vip.jpg', 7168000,
   (SELECT id FROM users WHERE email='designer3@housef.vn'), '2026-03-24 16:30:00+07', '2026-03-24 16:30:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Showroom Nội thất Milano' AND t.title LIKE 'Ốp lát sàn%'),
   'https://storage.housef.vn/evidences/san-marble-v2.jpg', 'image/jpeg', 'san-marble-sau-sua.jpg', 3072000,
   (SELECT id FROM users WHERE email='tiler1@housef.vn'), '2026-04-17 16:00:00+07', '2026-04-17 16:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Bản vẽ chi tiết%'),
   'https://storage.housef.vn/evidences/banve-dalat-tang1.dwg', 'application/acad', 'chi-tiet-tang1.dwg', 4096000,
   (SELECT id FROM users WHERE email='cad1@housef.vn'), '2026-03-18 16:00:00+07', '2026-03-18 16:00:00+07');

-- Comments T03
INSERT INTO task_comments (task_id, author_id, content, created_at, updated_at) VALUES
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Showroom Nội thất Milano' AND t.title LIKE 'Ốp lát sàn%'),
   (SELECT id FROM users WHERE email='supervisor1@housef.vn'), 'Mối nối khu VIP cần mài lại, chưa phẳng.', '2026-04-15 14:00:00+07', '2026-04-15 14:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Showroom Nội thất Milano' AND t.title LIKE 'Ốp lát sàn%'),
   (SELECT id FROM users WHERE email='tiler1@housef.vn'), 'Em sẽ mài lại trong 2 ngày.', '2026-04-15 16:00:00+07', '2026-04-15 16:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Showroom Nội thất Milano' AND t.title LIKE 'Lắp đặt hệ thống chiếu sáng%'),
   (SELECT id FROM users WHERE email='mep1@housef.vn'), 'Đèn track light đã nhập về, bắt đầu lắp đặt tuần sau.', '2026-04-22 09:00:00+07', '2026-04-22 09:00:00+07');

-- Notifications T03
INSERT INTO notifications (user_id, type, title, message, reference_type, reference_id, is_read, created_at) VALUES
  ((SELECT id FROM users WHERE email='designer1@housef.vn'), 'TASK_ASSIGNED', 'Bạn được giao việc mới', 'Thiết kế mặt bằng showroom - Dự án Milano', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Showroom Nội thất Milano' AND t.title LIKE 'Thiết kế mặt bằng%'), true, '2026-03-01 09:00:00+07'),
  ((SELECT id FROM users WHERE email='tiler1@housef.vn'), 'REVIEW_SUBMITTED', 'Task bị từ chối', 'Ốp lát sàn đá marble bị từ chối', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Showroom Nội thất Milano' AND t.title LIKE 'Ốp lát sàn%'), true, '2026-04-16 09:00:00+07'),
  ((SELECT id FROM users WHERE email='manager1@housef.vn'), 'EVIDENCE_UPLOADED', 'Minh chứng mới', 'Render 3D showroom Milano đã được upload', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Showroom Nội thất Milano' AND t.title LIKE 'Render 3D%'), true, '2026-03-24 16:00:00+07');

-- Activity Logs T03
INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, created_at) VALUES
  ((SELECT id FROM users WHERE email='manager1@housef.vn'), 'CREATE', 'PROJECT',
   (SELECT id FROM projects WHERE name='Showroom Nội thất Milano'), '{"name":"Showroom Nội thất Milano"}', '2026-02-25 09:00:00+07'),
  ((SELECT id FROM users WHERE email='manager1@housef.vn'), 'UPDATE_STATUS', 'PROJECT',
   (SELECT id FROM projects WHERE name='Văn phòng StartupHub'), '{"from":"IN_PROGRESS","to":"COMPLETED"}', '2026-04-21 10:00:00+07');

COMMIT;
