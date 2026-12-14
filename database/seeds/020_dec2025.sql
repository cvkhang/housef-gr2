-- ============================================================================
-- SEED 01: Tháng 12/2025 – 2 dự án đầu tiên
-- ============================================================================
BEGIN;

-- Dự án 4: Căn hộ Vinhomes Grand Park (đã COMPLETED)
WITH c AS (
  INSERT INTO customers (name, phone, email) VALUES ('Chị Trần Ngọc Mai', '0908111222', 'mai.tran@gmail.com') RETURNING id
)
INSERT INTO projects (name, description, address, project_type, branch, budget, actual_cost, start_date, end_date, status, created_at, updated_at, customer_id)
VALUES (
  'Căn hộ Vinhomes Grand Park',
  'Thiết kế nội thất căn hộ 3PN, phong cách Scandinavian hiện đại.',
  'S10.02, Vinhomes Grand Park, TP. Thủ Đức, TP.HCM',
  'RESIDENTIAL',
  'SOUTH',
  350000000,
  338000000,
  '2025-12-01',
  '2026-03-15',
  'COMPLETED',
  '2025-11-28 09:00:00+07',
  '2026-03-16 10:00:00+07',
  (SELECT id FROM c)
);

-- Dự án 5: Nhà hàng Phố Cổ Hà Nội (đã COMPLETED)
WITH c AS (
  INSERT INTO customers (name, phone, email) VALUES ('Anh Phạm Đức Anh', '0243567890', 'ducanh.pham@yahoo.com') RETURNING id
)
INSERT INTO projects (name, description, address, project_type, branch, budget, actual_cost, start_date, end_date, status, created_at, updated_at, customer_id)
VALUES (
  'Nhà hàng Phố Cổ',
  'Thiết kế nội thất nhà hàng phong cách Đông Dương, 200m2.',
  '15 Hàng Bạc, Hoàn Kiếm, Hà Nội',
  'COMMERCIAL',
  'NORTH',
  500000000,
  485000000,
  '2025-12-10',
  '2026-02-28',
  'COMPLETED',
  '2025-12-05 10:00:00+07',
  '2026-03-01 09:00:00+07',
  (SELECT id FROM c)
);

-- Project members cho dự án 4 (Vinhomes)
INSERT INTO project_members (project_id, user_id, role_in_project, joined_at, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Căn hộ Vinhomes Grand Park'), (SELECT id FROM users WHERE email='manager1@housef.vn'), 'LEAD', '2025-11-28 09:00:00+07', '2025-11-28 09:00:00+07', '2025-11-28 09:00:00+07'),
  ((SELECT id FROM projects WHERE name='Căn hộ Vinhomes Grand Park'), (SELECT id FROM users WHERE email='designer1@housef.vn'), 'DESIGNER', '2025-12-01 08:00:00+07', '2025-12-01 08:00:00+07', '2025-12-01 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Căn hộ Vinhomes Grand Park'), (SELECT id FROM users WHERE email='designer3@housef.vn'), 'DESIGNER', '2025-12-01 08:00:00+07', '2025-12-01 08:00:00+07', '2025-12-01 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Căn hộ Vinhomes Grand Park'), (SELECT id FROM users WHERE email='worker1@housef.vn'), 'WORKER', '2025-12-05 08:00:00+07', '2025-12-05 08:00:00+07', '2025-12-05 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Căn hộ Vinhomes Grand Park'), (SELECT id FROM users WHERE email='painter1@housef.vn'), 'WORKER', '2025-12-10 08:00:00+07', '2025-12-10 08:00:00+07', '2025-12-10 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Căn hộ Vinhomes Grand Park'), (SELECT id FROM users WHERE email='supervisor1@housef.vn'), 'SUPERVISOR', '2025-12-01 08:00:00+07', '2025-12-01 08:00:00+07', '2025-12-01 08:00:00+07');

-- Project members cho dự án 5 (Nhà hàng Phố Cổ)
INSERT INTO project_members (project_id, user_id, role_in_project, joined_at, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Nhà hàng Phố Cổ'), (SELECT id FROM users WHERE email='manager2@housef.vn'), 'LEAD', '2025-12-05 10:00:00+07', '2025-12-05 10:00:00+07', '2025-12-05 10:00:00+07'),
  ((SELECT id FROM projects WHERE name='Nhà hàng Phố Cổ'), (SELECT id FROM users WHERE email='designer4@housef.vn'), 'DESIGNER', '2025-12-10 08:00:00+07', '2025-12-10 08:00:00+07', '2025-12-10 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Nhà hàng Phố Cổ'), (SELECT id FROM users WHERE email='mason1@housef.vn'), 'WORKER', '2025-12-10 08:00:00+07', '2025-12-10 08:00:00+07', '2025-12-10 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Nhà hàng Phố Cổ'), (SELECT id FROM users WHERE email='worker2@housef.vn'), 'WORKER', '2025-12-12 08:00:00+07', '2025-12-12 08:00:00+07', '2025-12-12 08:00:00+07'),
  ((SELECT id FROM projects WHERE name='Nhà hàng Phố Cổ'), (SELECT id FROM users WHERE email='supervisor2@housef.vn'), 'SUPERVISOR', '2025-12-10 08:00:00+07', '2025-12-10 08:00:00+07', '2025-12-10 08:00:00+07');

-- Tasks cho dự án 4 (Vinhomes) – tất cả DONE
INSERT INTO tasks (project_id, title, description, assignee_id, department, due_date, priority, status, rejection_count, submitted_at, completed_at, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Căn hộ Vinhomes Grand Park'),
   'Khảo sát hiện trạng căn hộ', 'Đo đạc, chụp ảnh, ghi nhận kết cấu hiện có.',
   (SELECT id FROM users WHERE email='designer1@housef.vn'), 'DESIGN',
   '2025-12-10', 'HIGH', 'DONE', 0,
   '2025-12-08 16:00:00+07', '2025-12-09 10:00:00+07', '2025-12-01 09:00:00+07', '2025-12-09 10:00:00+07'),

  ((SELECT id FROM projects WHERE name='Căn hộ Vinhomes Grand Park'),
   'Thiết kế concept nội thất', 'Phong cách Scandinavian, tông trắng – gỗ sáng.',
   (SELECT id FROM users WHERE email='designer3@housef.vn'), 'DESIGN',
   '2025-12-20', 'HIGH', 'DONE', 1,
   '2025-12-19 17:00:00+07', '2025-12-22 11:00:00+07', '2025-12-05 09:00:00+07', '2025-12-22 11:00:00+07'),

  ((SELECT id FROM projects WHERE name='Căn hộ Vinhomes Grand Park'),
   'Lập bản vẽ kỹ thuật điện nước', 'Bản vẽ M&E cho toàn bộ căn hộ.',
   (SELECT id FROM users WHERE email='worker2@housef.vn'), 'TECHNICAL',
   '2025-12-25', 'MEDIUM', 'DONE', 0,
   '2025-12-23 15:00:00+07', '2025-12-24 09:00:00+07', '2025-12-10 09:00:00+07', '2025-12-24 09:00:00+07'),

  ((SELECT id FROM projects WHERE name='Căn hộ Vinhomes Grand Park'),
   'Sơn tường toàn bộ căn hộ', 'Sơn Jotun, 2 lớp lót + 2 lớp phủ, màu trắng ngà.',
   (SELECT id FROM users WHERE email='painter1@housef.vn'), 'CONSTRUCTION',
   '2025-12-30', 'MEDIUM', 'DONE', 0,
   '2025-12-28 17:00:00+07', '2025-12-29 10:00:00+07', '2025-12-15 09:00:00+07', '2025-12-29 10:00:00+07');

-- Tasks cho dự án 5 (Nhà hàng Phố Cổ) – DONE
INSERT INTO tasks (project_id, title, description, assignee_id, department, due_date, priority, status, rejection_count, submitted_at, completed_at, created_at, updated_at) VALUES
  ((SELECT id FROM projects WHERE name='Nhà hàng Phố Cổ'),
   'Thiết kế mặt bằng nhà hàng', 'Layout bàn ghế, quầy bar, bếp mở.',
   (SELECT id FROM users WHERE email='designer4@housef.vn'), 'DESIGN',
   '2025-12-20', 'URGENT', 'DONE', 0,
   '2025-12-18 16:00:00+07', '2025-12-19 10:00:00+07', '2025-12-10 09:00:00+07', '2025-12-19 10:00:00+07'),

  ((SELECT id FROM projects WHERE name='Nhà hàng Phố Cổ'),
   'Xây dựng vách ngăn gỗ', 'Vách trang trí gỗ lim theo phong cách Đông Dương.',
   (SELECT id FROM users WHERE email='mason1@housef.vn'), 'CONSTRUCTION',
   '2025-12-28', 'HIGH', 'DONE', 0,
   '2025-12-27 16:00:00+07', '2025-12-28 14:00:00+07', '2025-12-15 09:00:00+07', '2025-12-28 14:00:00+07'),

  ((SELECT id FROM projects WHERE name='Nhà hàng Phố Cổ'),
   'Lắp đặt hệ thống chiếu sáng', 'Đèn chùm, đèn tường phong cách retro.',
   (SELECT id FROM users WHERE email='worker2@housef.vn'), 'TECHNICAL',
   '2025-12-30', 'HIGH', 'DONE', 1,
   '2025-12-31 10:00:00+07', '2026-01-02 09:00:00+07', '2025-12-18 09:00:00+07', '2026-01-02 09:00:00+07');

-- Task Reviews cho T12/2025 (APPROVED cho tasks DONE)
-- Dự án 4
INSERT INTO task_reviews (task_id, reviewer_id, verdict, quality_score, evidence_score, comment, created_at) VALUES
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Khảo sát%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'APPROVED', 4, 4, 'Số liệu đo đạc chính xác, ảnh rõ ràng.', '2025-12-09 10:00:00+07'),

  -- Task concept bị reject 1 lần trước
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Thiết kế concept%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'REJECTED', NULL, NULL, 'Cần thêm phương án màu sắc cho phòng ngủ.', '2025-12-20 09:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Thiết kế concept%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'APPROVED', 4, 3, 'Đạt yêu cầu, concept đẹp.', '2025-12-22 11:00:00+07'),

  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Lập bản vẽ%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'APPROVED', 5, 4, 'Bản vẽ chi tiết, đúng tiêu chuẩn.', '2025-12-24 09:00:00+07'),

  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Sơn tường%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'APPROVED', 5, 5, 'Sơn đều, sạch sẽ, đúng màu yêu cầu.', '2025-12-29 10:00:00+07');

-- Dự án 5
INSERT INTO task_reviews (task_id, reviewer_id, verdict, quality_score, evidence_score, comment, created_at) VALUES
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Nhà hàng Phố Cổ' AND t.title LIKE 'Thiết kế mặt bằng%'),
   (SELECT id FROM users WHERE email='manager2@housef.vn'), 'APPROVED', 5, 4, 'Layout hợp lý, lưu lượng khách tốt.', '2025-12-19 10:00:00+07'),

  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Nhà hàng Phố Cổ' AND t.title LIKE 'Xây dựng vách%'),
   (SELECT id FROM users WHERE email='manager2@housef.vn'), 'APPROVED', 4, 4, 'Chất lượng gỗ tốt, hoàn thiện đẹp.', '2025-12-28 14:00:00+07'),

  -- Đèn bị reject 1 lần
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Nhà hàng Phố Cổ' AND t.title LIKE 'Lắp đặt hệ thống chiếu%'),
   (SELECT id FROM users WHERE email='manager2@housef.vn'), 'REJECTED', NULL, NULL, 'Đèn chùm khu vực quầy bar chưa đúng vị trí.', '2025-12-31 14:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Nhà hàng Phố Cổ' AND t.title LIKE 'Lắp đặt hệ thống chiếu%'),
   (SELECT id FROM users WHERE email='manager2@housef.vn'), 'APPROVED', 3, 3, 'Đã sửa, chấp nhận được.', '2026-01-02 09:00:00+07');

-- Task Evidences T12
INSERT INTO task_evidences (task_id, file_url, file_type, file_name, file_size, uploaded_by, created_at, updated_at) VALUES
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Khảo sát%'),
   'https://storage.housef.vn/evidences/khaosat-vinhomes-01.jpg', 'image/jpeg', 'khaosat-vinhomes-01.jpg', 2048000,
   (SELECT id FROM users WHERE email='designer1@housef.vn'), '2025-12-08 15:00:00+07', '2025-12-08 15:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Khảo sát%'),
   'https://storage.housef.vn/evidences/khaosat-vinhomes-02.pdf', 'application/pdf', 'ban-ve-hien-trang.pdf', 5120000,
   (SELECT id FROM users WHERE email='designer1@housef.vn'), '2025-12-08 15:30:00+07', '2025-12-08 15:30:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Thiết kế concept%'),
   'https://storage.housef.vn/evidences/concept-scandinavian.pdf', 'application/pdf', 'concept-scandinavian-v2.pdf', 8192000,
   (SELECT id FROM users WHERE email='designer3@housef.vn'), '2025-12-21 09:00:00+07', '2025-12-21 09:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Sơn tường%'),
   'https://storage.housef.vn/evidences/son-tuong-ket-qua.jpg', 'image/jpeg', 'son-tuong-hoan-thanh.jpg', 3072000,
   (SELECT id FROM users WHERE email='painter1@housef.vn'), '2025-12-28 16:00:00+07', '2025-12-28 16:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Nhà hàng Phố Cổ' AND t.title LIKE 'Thiết kế mặt bằng%'),
   'https://storage.housef.vn/evidences/layout-nhahang.dwg', 'application/acad', 'layout-nhahang-v1.dwg', 4096000,
   (SELECT id FROM users WHERE email='designer4@housef.vn'), '2025-12-18 15:00:00+07', '2025-12-18 15:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Nhà hàng Phố Cổ' AND t.title LIKE 'Xây dựng vách%'),
   'https://storage.housef.vn/evidences/vach-go-lim.jpg', 'image/jpeg', 'vach-go-hoan-thanh.jpg', 2560000,
   (SELECT id FROM users WHERE email='mason1@housef.vn'), '2025-12-27 15:00:00+07', '2025-12-27 15:00:00+07');

-- Task Comments T12
INSERT INTO task_comments (task_id, author_id, content, created_at, updated_at) VALUES
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Thiết kế concept%'),
   (SELECT id FROM users WHERE email='manager1@housef.vn'), 'Cần thêm render 3D cho phòng khách.', '2025-12-15 10:00:00+07', '2025-12-15 10:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Thiết kế concept%'),
   (SELECT id FROM users WHERE email='designer3@housef.vn'), 'Dạ em sẽ bổ sung trong bản v2.', '2025-12-15 14:00:00+07', '2025-12-15 14:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Nhà hàng Phố Cổ' AND t.title LIKE 'Xây dựng vách%'),
   (SELECT id FROM users WHERE email='mason1@housef.vn'), 'Gỗ lim đã nhập về, bắt đầu thi công ngày mai.', '2025-12-20 08:00:00+07', '2025-12-20 08:00:00+07'),
  ((SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Nhà hàng Phố Cổ' AND t.title LIKE 'Lắp đặt hệ thống chiếu%'),
   (SELECT id FROM users WHERE email='worker2@housef.vn'), 'Đã điều chỉnh vị trí đèn chùm khu bar theo góp ý.', '2026-01-01 09:00:00+07', '2026-01-01 09:00:00+07');

-- Notifications T12
INSERT INTO notifications (user_id, type, title, message, reference_type, reference_id, is_read, created_at) VALUES
  ((SELECT id FROM users WHERE email='designer1@housef.vn'), 'TASK_ASSIGNED', 'Bạn được giao việc mới', 'Khảo sát hiện trạng căn hộ - Dự án Vinhomes Grand Park', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Khảo sát%'), true, '2025-12-01 09:00:00+07'),
  ((SELECT id FROM users WHERE email='designer3@housef.vn'), 'TASK_ASSIGNED', 'Bạn được giao việc mới', 'Thiết kế concept nội thất - Dự án Vinhomes Grand Park', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Thiết kế concept%'), true, '2025-12-05 09:00:00+07'),
  ((SELECT id FROM users WHERE email='designer3@housef.vn'), 'REVIEW_SUBMITTED', 'Task bị từ chối', 'Thiết kế concept nội thất đã bị từ chối. Lý do: Cần thêm phương án màu sắc.', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Thiết kế concept%'), true, '2025-12-20 09:00:00+07'),
  ((SELECT id FROM users WHERE email='designer4@housef.vn'), 'TASK_ASSIGNED', 'Bạn được giao việc mới', 'Thiết kế mặt bằng nhà hàng - Dự án Nhà hàng Phố Cổ', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Nhà hàng Phố Cổ' AND t.title LIKE 'Thiết kế mặt bằng%'), true, '2025-12-10 09:00:00+07'),
  ((SELECT id FROM users WHERE email='worker2@housef.vn'), 'REVIEW_SUBMITTED', 'Task bị từ chối', 'Lắp đặt hệ thống chiếu sáng bị từ chối. Đèn chùm chưa đúng vị trí.', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Nhà hàng Phố Cổ' AND t.title LIKE 'Lắp đặt hệ thống chiếu%'), true, '2025-12-31 14:00:00+07');

-- Activity Logs T12
INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, created_at) VALUES
  ((SELECT id FROM users WHERE email='manager1@housef.vn'), 'CREATE', 'PROJECT',
   (SELECT id FROM projects WHERE name='Căn hộ Vinhomes Grand Park'), '{"name":"Căn hộ Vinhomes Grand Park"}', '2025-11-28 09:00:00+07'),
  ((SELECT id FROM users WHERE email='manager2@housef.vn'), 'CREATE', 'PROJECT',
   (SELECT id FROM projects WHERE name='Nhà hàng Phố Cổ'), '{"name":"Nhà hàng Phố Cổ"}', '2025-12-05 10:00:00+07'),
  ((SELECT id FROM users WHERE email='manager1@housef.vn'), 'REVIEW', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Thiết kế concept%'),
   '{"verdict":"REJECTED","comment":"Cần thêm phương án màu sắc"}', '2025-12-20 09:00:00+07'),
  ((SELECT id FROM users WHERE email='manager1@housef.vn'), 'REVIEW', 'TASK',
   (SELECT t.id FROM tasks t JOIN projects p ON t.project_id=p.id WHERE p.name='Căn hộ Vinhomes Grand Park' AND t.title LIKE 'Thiết kế concept%'),
   '{"verdict":"APPROVED","quality_score":4}', '2025-12-22 11:00:00+07');

COMMIT;
