-- ============================================================================
-- SEED 06: Tháng 05/2026 – Spa & Wellness + tasks mới nhất
-- Dự án 2 (Văn phòng TechCorp) đã có từ init.sql, start 2026-05-01
-- ============================================================================
BEGIN;

-- Dự án 10: Spa & Wellness Center
WITH c AS (
  INSERT INTO customers (name, phone, email) VALUES ('Chị Lê Thanh Thảo', '0935678901', 'thao.le@zenlife.vn') RETURNING id
)
INSERT INTO projects (name, description, address, project_type, branch, budget, actual_cost, start_date, end_date, status, created_at, updated_at, customer_id)
VALUES (
  'Spa & Wellness Center',
  'Thiết kế nội thất spa cao cấp 250m2, phong cách Zen Nhật Bản.',
  '50 Nguyễn Văn Trỗi, Q. Phú Nhuận, TP.HCM',
  'OTHER',
  'SOUTH',
  600000000,
  0,
  '2026-05-20',
  '2026-08-30',
  'PLANNING',
  '2026-05-15 09:00:00+07',
  '2026-05-15 09:00:00+07',
  (SELECT id FROM c)
);

-- Members dự án 10
INSERT INTO project_members (project_id, user_id, role_in_project, joined_at, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Spa & Wellness Center'), (SELECT id FROM users WHERE email='manager1@housef.vn'), 'LEAD', '2026-05-15 09:00:00+07', '2026-05-15 09:00:00+07', '2026-05-15 09:00:00+07'),
  ((SELECT id FROM projects WHERE name='Spa & Wellness Center'), (SELECT id FROM users WHERE email='designer1@housef.vn'), 'DESIGNER', '2026-05-18 08:00:00+07', '2026-05-18 08:00:00+07', '2026-05-18 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Spa & Wellness Center'), (SELECT id FROM users WHERE email='cad1@housef.vn'), 'DESIGNER', '2026-05-18 08:00:00+07', '2026-05-18 08:00:00+07', '2026-05-18 08:00:00+07');

-- Tasks dự án 10 (Spa) – mới tạo, chưa bắt đầu
INSERT INTO tasks (project_id, title, description, assignee_id, department, due_date, priority, status, rejection_count, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Spa & Wellness Center'),
   'Khảo sát mặt bằng spa', 'Đo đạc, kiểm tra hạ tầng, chụp ảnh hiện trạng.',
   (SELECT id FROM users WHERE email='designer1@housef.vn'), 'DESIGN',
   '2026-05-30', 'HIGH', 'TODO', 0, '2026-05-18 09:00:00+07', '2026-05-18 09:00:00+07'),

  ((SELECT id FROM projects WHERE name='Spa & Wellness Center'),
   'Nghiên cứu phong cách Zen cho spa', 'Tham khảo mẫu spa Nhật Bản, vật liệu tự nhiên.',
   (SELECT id FROM users WHERE email='cad1@housef.vn'), 'DESIGN',
   '2026-06-05', 'MEDIUM', 'TODO', 0, '2026-05-18 09:30:00+07', '2026-05-18 09:30:00+07'),

  ((SELECT id FROM projects WHERE name='Spa & Wellness Center'),
   'Thiết kế concept spa Zen', 'Tông gỗ tự nhiên, đá cuội, ánh sáng tự nhiên.',
   (SELECT id FROM users WHERE email='designer1@housef.vn'), 'DESIGN',
   '2026-06-15', 'URGENT', 'TODO', 0, '2026-05-19 09:00:00+07', '2026-05-19 09:00:00+07');

-- Tasks tiếp tục các dự án đang IN_PROGRESS

-- Biệt thự Đà Lạt – tasks T05
INSERT INTO tasks (project_id, title, description, assignee_id, department, due_date, priority, status, rejection_count, submitted_at, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Biệt thự Đà Lạt'),
   'Sơn nội thất tầng 1', 'Sơn pastel theo concept French Colonial.',
   (SELECT id FROM users WHERE email='painter1@housef.vn'), 'CONSTRUCTION',
   '2026-05-30', 'MEDIUM', 'IN_PROGRESS', 0, NULL, '2026-05-10 09:00:00+07', '2026-05-15 10:00:00+07'),

  ((SELECT id FROM projects WHERE name='Biệt thự Đà Lạt'),
   'Bản vẽ chi tiết tầng 2', 'AutoCAD chi tiết phòng ngủ master, phòng ngủ con.',
   (SELECT id FROM users WHERE email='cad1@housef.vn'), 'DESIGN',
   '2026-05-25', 'HIGH', 'PENDING_REVIEW', 0,
   '2026-05-21 10:00:00+07', '2026-05-05 09:00:00+07', '2026-05-21 10:00:00+07');

-- Showroom Milano – tasks T05
INSERT INTO tasks (project_id, title, description, assignee_id, department, due_date, priority, status, rejection_count, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Showroom Nội thất Milano'),
   'Lắp đặt kệ trưng bày sản phẩm', 'Kệ gỗ + kim loại, 20 bộ các loại.',
   (SELECT id FROM users WHERE email='worker1@housef.vn'), 'CONSTRUCTION',
   '2026-06-01', 'HIGH', 'TODO', 0, '2026-05-10 09:00:00+07', '2026-05-10 09:00:00+07'),

  ((SELECT id FROM projects WHERE name='Showroom Nội thất Milano'),
   'Thiết kế biển hiệu và branding', 'Bảng hiệu LED ngoài trời + branding nội thất.',
   (SELECT id FROM users WHERE email='designer1@housef.vn'), 'DESIGN',
   '2026-05-28', 'MEDIUM', 'IN_PROGRESS', 0, '2026-05-05 09:00:00+07', '2026-05-15 10:00:00+07');

-- Chung cư Manor – tasks T05
INSERT INTO tasks (project_id, title, description, assignee_id, department, due_date, priority, status, rejection_count, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Chung cư The Manor Hà Nội'),
   'Thi công hệ thống điện âm tường', 'Đi dây điện, mạng, lắp ổ cắm theo bản vẽ.',
   (SELECT id FROM users WHERE email='worker2@housef.vn'), 'TECHNICAL',
   '2026-06-10', 'HIGH', 'TODO', 0, '2026-05-15 09:00:00+07', '2026-05-15 09:00:00+07'),

  ((SELECT id FROM projects WHERE name='Chung cư The Manor Hà Nội'),
   'Ốp lát sàn đá granite phòng khách', 'Đá granite đen 60x120, 40m2 phòng khách.',
   (SELECT id FROM users WHERE email='mason1@housef.vn'), 'CONSTRUCTION',
   '2026-06-15', 'MEDIUM', 'TODO', 0, '2026-05-18 09:00:00+07', '2026-05-18 09:00:00+07');

-- Reviews T05
INSERT INTO task_reviews (task_id, reviewer_id, verdict, quality_score, evidence_score, comment, created_at) VALUES
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Ốp sàn gỗ%'),
   (SELECT id FROM users WHERE email='manager3@housef.vn'), 'APPROVED', 5, 4, 'Sàn gỗ teak đẹp, phẳng đều.', '2026-05-16 10:00:00+07');

-- Update task Ốp sàn gỗ to DONE (since it got reviewed)
UPDATE tasks SET status = 'DONE',
  submitted_at = '2026-05-14 16:00:00+07',
  completed_at = '2026-05-16 10:00:00+07',
  updated_at = '2026-05-16 10:00:00+07'
WHERE project_id = (SELECT id FROM projects WHERE name='Biệt thự Đà Lạt')
  AND title LIKE 'Ốp sàn gỗ%';

-- Evidences T05
INSERT INTO task_evidences (task_id, file_url, file_type, file_name, file_size, uploaded_by, created_at, updated_at) VALUES
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Ốp sàn gỗ%'),
   'https://storage.housef.vn/evidences/san-go-teak-dalat.jpg', 'image/jpeg', 'san-teak-hoan-thanh.jpg', 3584000,
   (SELECT id FROM users WHERE email='carpenter2@housef.vn'), '2026-05-14 15:00:00+07', '2026-05-14 15:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Bản vẽ chi tiết tầng 2%'),
   'https://storage.housef.vn/evidences/banve-dalat-tang2.dwg', 'application/acad', 'chi-tiet-tang2.dwg', 4608000,
   (SELECT id FROM users WHERE email='cad1@housef.vn'), '2026-05-21 09:00:00+07', '2026-05-21 09:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Thi công hệ thống điện%'),
   'https://storage.housef.vn/evidences/dien-dalat-tang1.jpg', 'image/jpeg', 'he-thong-dien-tang1.jpg', 2048000,
   (SELECT id FROM users WHERE email='electrical1@housef.vn'), '2026-04-08 15:00:00+07', '2026-04-08 15:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Chung cư The Manor Hà Nội' AND t.title LIKE 'Phá dỡ%'),
   'https://storage.housef.vn/evidences/mat-bang-manor.jpg', 'image/jpeg', 'mat-bang-sau-pha-do.jpg', 2560000,
   (SELECT id FROM users WHERE email='mason1@housef.vn'), '2026-05-13 16:00:00+07', '2026-05-13 16:00:00+07');

-- Comments T05
INSERT INTO task_comments (task_id, author_id, content, created_at, updated_at) VALUES
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Spa & Wellness Center' AND t.title LIKE 'Khảo sát%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'Lưu ý kiểm tra hệ thống thoát nước cho khu jacuzzi.', '2026-05-19 10:00:00+07', '2026-05-19 10:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Showroom Nội thất Milano' AND t.title LIKE 'Thiết kế biển hiệu%'),
   (SELECT id FROM users WHERE email='designer1@housef.vn'), 'Đang thiết kế 2 phương án LED và backlit.', '2026-05-12 09:00:00+07', '2026-05-12 09:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Sơn nội thất%'),
   (SELECT id FROM users WHERE email='painter1@housef.vn'), 'Đã sơn lót xong tầng 1, bắt đầu sơn phủ.', '2026-05-18 09:00:00+07', '2026-05-18 09:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Bản vẽ chi tiết tầng 2%'),
   (SELECT id FROM users WHERE email='cad1@housef.vn'), 'Đã hoàn thành bản vẽ, xin chị review.', '2026-05-21 10:00:00+07', '2026-05-21 10:00:00+07');

-- Notifications T05 (một số chưa đọc – dữ liệu mới nhất)
INSERT INTO notifications (user_id, type, title, message, reference_type, reference_id, is_read, created_at) VALUES
  ((SELECT id FROM users WHERE email='designer1@housef.vn'), 'TASK_ASSIGNED', 'Bạn được giao việc mới', 'Khảo sát mặt bằng spa - Dự án Spa & Wellness', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Spa & Wellness Center' AND t.title LIKE 'Khảo sát%'), false, '2026-05-18 09:00:00+07'),
  ((SELECT id FROM users WHERE email='cad1@housef.vn'), 'TASK_ASSIGNED', 'Bạn được giao việc mới', 'Nghiên cứu phong cách Zen - Dự án Spa', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Spa & Wellness Center' AND t.title LIKE 'Nghiên cứu%'), false, '2026-05-18 09:30:00+07'),
  ((SELECT id FROM users WHERE email='manager3@housef.vn'), 'TASK_STATUS_CHANGED', 'Task chờ duyệt', 'Bản vẽ chi tiết tầng 2 - Biệt thự Đà Lạt', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Bản vẽ chi tiết tầng 2%'), false, '2026-05-21 10:00:00+07'),
  ((SELECT id FROM users WHERE email='manager1@housef.vn'), 'EVIDENCE_UPLOADED', 'Minh chứng mới', 'Sàn gỗ teak Đà Lạt - evidence mới', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Ốp sàn gỗ%'), true, '2026-05-14 15:00:00+07'),
  ((SELECT id FROM users WHERE email='worker1@housef.vn'), 'TASK_ASSIGNED', 'Bạn được giao việc mới', 'Lắp đặt kệ trưng bày - Showroom Milano', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Showroom Nội thất Milano' AND t.title LIKE 'Lắp đặt kệ%'), false, '2026-05-10 09:00:00+07'),
  ((SELECT id FROM users WHERE email='worker2@housef.vn'), 'TASK_ASSIGNED', 'Bạn được giao việc mới', 'Thi công điện - Chung cư The Manor', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Chung cư The Manor Hà Nội' AND t.title LIKE 'Thi công hệ thống điện%'), false, '2026-05-15 09:00:00+07');

-- Activity Logs T05
INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, created_at) VALUES
  ((SELECT id FROM users WHERE email='manager1@housef.vn'), 'CREATE', 'PROJECT',
   (SELECT id FROM projects WHERE name='Spa & Wellness Center'), '{"name":"Spa & Wellness Center","branch":"SOUTH"}', '2026-05-15 09:00:00+07'),
  ((SELECT id FROM users WHERE email='cad1@housef.vn'), 'SUBMIT', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Bản vẽ chi tiết tầng 2%'),
   '{"from":"IN_PROGRESS","to":"PENDING_REVIEW"}', '2026-05-21 10:00:00+07'),
  ((SELECT id FROM users WHERE email='manager3@housef.vn'), 'REVIEW', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Biệt thự Đà Lạt' AND t.title LIKE 'Ốp sàn gỗ%'),
   '{"verdict":"APPROVED","quality_score":5}', '2026-05-16 10:00:00+07');

COMMIT;
