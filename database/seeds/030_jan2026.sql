-- ============================================================================
-- SEED 02: Tháng 01/2026 – 1 dự án mới + tasks tiếp tục cho dự án cũ
-- ============================================================================
BEGIN;

-- Dự án 6: Văn phòng StartupHub (COMPLETED)
WITH c AS (
  INSERT INTO customers (name, phone, email) VALUES ('Công ty CP StartupHub', '02871234567', 'contact@startuphub.vn') RETURNING id
)
INSERT INTO projects (name, description, address, project_type, branch, budget, actual_cost, start_date, end_date, status, created_at, updated_at, customer_id)
VALUES (
  'Văn phòng StartupHub',
  'Thiết kế không gian coworking 300m2, phong cách Industrial-Modern.',
  '88 Lê Lợi, Q.1, TP.HCM',
  'OFFICE',
  'SOUTH',
  650000000,
  670000000,
  '2026-01-10',
  '2026-04-20',
  'COMPLETED',
  '2026-01-05 09:00:00+07',
  '2026-04-21 10:00:00+07',
  (SELECT id FROM c)
);

-- Project members dự án 6
INSERT INTO project_members (project_id, user_id, role_in_project, joined_at, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Văn phòng StartupHub'), (SELECT id FROM users WHERE email='manager1@housef.vn'), 'LEAD', '2026-01-05 09:00:00+07', '2026-01-05 09:00:00+07', '2026-01-05 09:00:00+07'),
  ((SELECT id FROM projects WHERE name='Văn phòng StartupHub'), (SELECT id FROM users WHERE email='manager2@housef.vn'), 'DEPUTY', '2026-01-05 09:00:00+07', '2026-01-05 09:00:00+07', '2026-01-05 09:00:00+07'),
  ((SELECT id FROM projects WHERE name='Văn phòng StartupHub'), (SELECT id FROM users WHERE email='designer1@housef.vn'), 'DESIGNER', '2026-01-08 08:00:00+07', '2026-01-08 08:00:00+07', '2026-01-08 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Văn phòng StartupHub'), (SELECT id FROM users WHERE email='cad1@housef.vn'), 'DESIGNER', '2026-01-08 08:00:00+07', '2026-01-08 08:00:00+07', '2026-01-08 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Văn phòng StartupHub'), (SELECT id FROM users WHERE email='mep1@housef.vn'), 'WORKER', '2026-01-10 08:00:00+07', '2026-01-10 08:00:00+07', '2026-01-10 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Văn phòng StartupHub'), (SELECT id FROM users WHERE email='tiler1@housef.vn'), 'WORKER', '2026-01-10 08:00:00+07', '2026-01-10 08:00:00+07', '2026-01-10 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Văn phòng StartupHub'), (SELECT id FROM users WHERE email='supervisor1@housef.vn'), 'SUPERVISOR', '2026-01-08 08:00:00+07', '2026-01-08 08:00:00+07', '2026-01-08 08:00:00+07');

-- Tasks dự án 6 (StartupHub) – tất cả DONE
INSERT INTO tasks (project_id, title, description, assignee_id, department, due_date, priority, status, rejection_count, submitted_at, completed_at, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Văn phòng StartupHub'),
   'Thiết kế layout open-space', 'Bố trí 40 chỗ ngồi coworking, 4 phòng họp kín, 1 phòng event.',
   (SELECT id FROM users WHERE email='designer1@housef.vn'), 'DESIGN',
   '2026-01-25', 'URGENT', 'DONE', 0,
   '2026-01-23 16:00:00+07', '2026-01-24 10:00:00+07', '2026-01-10 09:00:00+07', '2026-01-24 10:00:00+07'),

  ((SELECT id FROM projects WHERE name='Văn phòng StartupHub'),
   'Bản vẽ kỹ thuật M&E', 'Hệ thống HVAC, điện, nước cho 300m2.',
   (SELECT id FROM users WHERE email='mep1@housef.vn'), 'TECHNICAL',
   '2026-01-30', 'HIGH', 'DONE', 2,
   '2026-02-02 10:00:00+07', '2026-02-05 09:00:00+07', '2026-01-12 09:00:00+07', '2026-02-05 09:00:00+07'),

  ((SELECT id FROM projects WHERE name='Văn phòng StartupHub'),
   'Ốp lát sàn vinyl', 'Sàn vinyl giả gỗ, khu vực coworking 250m2.',
   (SELECT id FROM users WHERE email='tiler1@housef.vn'), 'CONSTRUCTION',
   '2026-02-10', 'MEDIUM', 'DONE', 0,
   '2026-02-08 17:00:00+07', '2026-02-09 10:00:00+07', '2026-01-20 09:00:00+07', '2026-02-09 10:00:00+07'),

  ((SELECT id FROM projects WHERE name='Văn phòng StartupHub'),
   'Lắp đặt hệ thống HVAC', 'Điều hòa trung tâm VRV cho toàn bộ văn phòng.',
   (SELECT id FROM users WHERE email='mep1@housef.vn'), 'TECHNICAL',
   '2026-02-15', 'HIGH', 'DONE', 0,
   '2026-02-13 16:00:00+07', '2026-02-14 11:00:00+07', '2026-01-25 09:00:00+07', '2026-02-14 11:00:00+07');

-- Tasks tiếp tục cho dự án 4 (Vinhomes) – T01/2026
INSERT INTO tasks (project_id, title, description, assignee_id, department, due_date, priority, status, rejection_count, submitted_at, completed_at, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Căn hộ Vinhomes Grand Park'),
   'Đóng tủ bếp gỗ công nghiệp', 'Tủ bếp chữ L, MDF phủ melamine, 2.8m x 0.6m.',
   (SELECT id FROM users WHERE email='worker1@housef.vn'), 'CONSTRUCTION',
   '2026-01-20', 'HIGH', 'DONE', 0,
   '2026-01-18 17:00:00+07', '2026-01-19 10:00:00+07', '2026-01-02 09:00:00+07', '2026-01-19 10:00:00+07'),

  ((SELECT id FROM projects WHERE name='Căn hộ Vinhomes Grand Park'),
   'Lắp đặt đèn trang trí', 'Đèn thả phòng khách, đèn LED âm trần toàn bộ.',
   (SELECT id FROM users WHERE email='worker2@housef.vn'), 'TECHNICAL',
   '2026-01-25', 'MEDIUM', 'DONE', 0,
   '2026-01-24 16:00:00+07', '2026-01-25 09:00:00+07', '2026-01-05 09:00:00+07', '2026-01-25 09:00:00+07');

-- Tasks tiếp tục cho dự án 5 (Nhà hàng) – T01/2026
INSERT INTO tasks (project_id, title, description, assignee_id, department, due_date, priority, status, rejection_count, submitted_at, completed_at, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Nhà hàng Phố Cổ'),
   'Ốp tường gạch cổ khu vực ăn', 'Gạch giả cổ Bát Tràng, 80m2.',
   (SELECT id FROM users WHERE email='mason1@housef.vn'), 'CONSTRUCTION',
   '2026-01-15', 'MEDIUM', 'DONE', 0,
   '2026-01-14 16:00:00+07', '2026-01-15 09:00:00+07', '2026-01-03 09:00:00+07', '2026-01-15 09:00:00+07'),

  ((SELECT id FROM projects WHERE name='Nhà hàng Phố Cổ'),
   'Lắp đặt quầy bar gỗ', 'Quầy bar gỗ óc chó, 4m x 1.2m, có kệ rượu.',
   (SELECT id FROM users WHERE email='mason1@housef.vn'), 'CONSTRUCTION',
   '2026-01-28', 'HIGH', 'DONE', 1,
   '2026-01-30 10:00:00+07', '2026-01-31 09:00:00+07', '2026-01-10 09:00:00+07', '2026-01-31 09:00:00+07');

-- Reviews T01
INSERT INTO task_reviews (task_id, reviewer_id, verdict, quality_score, evidence_score, comment, created_at) VALUES
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Văn phòng StartupHub' AND t.title LIKE 'Thiết kế layout%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'APPROVED', 5, 5, 'Layout tối ưu, khách hàng rất hài lòng.', '2026-01-24 10:00:00+07'),

  -- M&E bị reject 2 lần
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Văn phòng StartupHub' AND t.title LIKE 'Bản vẽ kỹ thuật%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'REJECTED', NULL, NULL, 'Thiếu tính toán tải điện cho phòng server.', '2026-01-31 09:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Văn phòng StartupHub' AND t.title LIKE 'Bản vẽ kỹ thuật%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'REJECTED', NULL, NULL, 'Sai kích thước ống nước khu vực pantry.', '2026-02-03 09:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Văn phòng StartupHub' AND t.title LIKE 'Bản vẽ kỹ thuật%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'APPROVED', 3, 3, 'Đã sửa, đạt yêu cầu cơ bản.', '2026-02-05 09:00:00+07'),

  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Văn phòng StartupHub' AND t.title LIKE 'Ốp lát sàn%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'APPROVED', 4, 4, 'Sàn phẳng, mối nối đều.', '2026-02-09 10:00:00+07'),

  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Đóng tủ bếp%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'APPROVED', 4, 4, 'Tủ đẹp, vừa khít kích thước.', '2026-01-19 10:00:00+07'),

  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Nhà hàng Phố Cổ' AND t.title LIKE 'Ốp tường gạch%'),
   (SELECT id FROM users WHERE email='manager2@housef.vn'), 'APPROVED', 5, 4, 'Gạch đẹp, tạo không khí cổ kính.', '2026-01-15 09:00:00+07'),

  -- Quầy bar bị reject 1 lần
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Nhà hàng Phố Cổ' AND t.title LIKE 'Lắp đặt quầy bar%'),
   (SELECT id FROM users WHERE email='manager2@housef.vn'), 'REJECTED', NULL, NULL, 'Mặt quầy chưa phẳng, cần mài lại.', '2026-01-29 09:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Nhà hàng Phố Cổ' AND t.title LIKE 'Lắp đặt quầy bar%'),
   (SELECT id FROM users WHERE email='manager2@housef.vn'), 'APPROVED', 4, 3, 'Đã sửa, quầy bar đạt yêu cầu.', '2026-01-31 09:00:00+07');

-- Evidences T01
INSERT INTO task_evidences (task_id, file_url, file_type, file_name, file_size, uploaded_by, created_at, updated_at) VALUES
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Văn phòng StartupHub' AND t.title LIKE 'Thiết kế layout%'),
   'https://storage.housef.vn/evidences/layout-startuphub.pdf', 'application/pdf', 'layout-coworking-v1.pdf', 6144000,
   (SELECT id FROM users WHERE email='designer1@housef.vn'), '2026-01-23 15:00:00+07', '2026-01-23 15:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Văn phòng StartupHub' AND t.title LIKE 'Ốp lát sàn%'),
   'https://storage.housef.vn/evidences/san-vinyl-startuphub.jpg', 'image/jpeg', 'san-vinyl-hoan-thanh.jpg', 3072000,
   (SELECT id FROM users WHERE email='tiler1@housef.vn'), '2026-02-08 16:00:00+07', '2026-02-08 16:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Đóng tủ bếp%'),
   'https://storage.housef.vn/evidences/tu-bep-vinhomes.jpg', 'image/jpeg', 'tu-bep-hoan-thanh.jpg', 2048000,
   (SELECT id FROM users WHERE email='worker1@housef.vn'), '2026-01-18 16:00:00+07', '2026-01-18 16:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Nhà hàng Phố Cổ' AND t.title LIKE 'Lắp đặt quầy bar%'),
   'https://storage.housef.vn/evidences/quay-bar-v2.jpg', 'image/jpeg', 'quay-bar-sau-sua.jpg', 2560000,
   (SELECT id FROM users WHERE email='mason1@housef.vn'), '2026-01-30 09:00:00+07', '2026-01-30 09:00:00+07');

-- Comments T01
INSERT INTO task_comments (task_id, author_id, content, created_at, updated_at) VALUES
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Văn phòng StartupHub' AND t.title LIKE 'Bản vẽ kỹ thuật%'),
   (SELECT id FROM users WHERE email='mep1@housef.vn'), 'Em đã bổ sung tải điện cho phòng server, xin anh review lại.', '2026-02-01 09:00:00+07', '2026-02-01 09:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Văn phòng StartupHub' AND t.title LIKE 'Bản vẽ kỹ thuật%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'OK, nhưng cần sửa thêm kích thước ống nước khu pantry.', '2026-02-03 10:00:00+07', '2026-02-03 10:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Nhà hàng Phố Cổ' AND t.title LIKE 'Lắp đặt quầy bar%'),
   (SELECT id FROM users WHERE email='mason1@housef.vn'), 'Em đã mài lại mặt quầy, xin anh kiểm tra.', '2026-01-30 10:00:00+07', '2026-01-30 10:00:00+07');

-- Notifications T01
INSERT INTO notifications (user_id, type, title, message, reference_type, reference_id, is_read, created_at) VALUES
  ((SELECT id FROM users WHERE email='designer1@housef.vn'), 'TASK_ASSIGNED', 'Bạn được giao việc mới', 'Thiết kế layout open-space - Dự án StartupHub', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Văn phòng StartupHub' AND t.title LIKE 'Thiết kế layout%'), true, '2026-01-10 09:00:00+07'),
  ((SELECT id FROM users WHERE email='mep1@housef.vn'), 'REVIEW_SUBMITTED', 'Task bị từ chối', 'Bản vẽ kỹ thuật M&E bị reject lần 1', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Văn phòng StartupHub' AND t.title LIKE 'Bản vẽ kỹ thuật%'), true, '2026-01-31 09:00:00+07'),
  ((SELECT id FROM users WHERE email='mep1@housef.vn'), 'REVIEW_SUBMITTED', 'Task bị từ chối lần 2', 'Bản vẽ kỹ thuật M&E bị reject lần 2', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Văn phòng StartupHub' AND t.title LIKE 'Bản vẽ kỹ thuật%'), true, '2026-02-03 09:00:00+07'),
  ((SELECT id FROM users WHERE email='worker1@housef.vn'), 'TASK_ASSIGNED', 'Bạn được giao việc mới', 'Đóng tủ bếp gỗ công nghiệp - Dự án Vinhomes', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Đóng tủ bếp%'), true, '2026-01-02 09:00:00+07');

COMMIT;
