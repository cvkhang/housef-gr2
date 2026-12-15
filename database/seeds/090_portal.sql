-- ============================================================================
-- SEED 09: Cổng khách hàng (phân hệ 2)
-- Tài khoản khách cho "Anh Nguyễn Hoàng" (dự án Biệt thự Thảo Điền) và bản thiết kế
-- theo phiên bản. Mật khẩu "password123", không bắt đổi mật khẩu để demo đăng nhập ngay.
-- Đường dẫn tệp là đường dẫn trong bucket housef-private; tệp không có sẵn trong
-- Storage nên giao diện hiện tên tệp mà không có link mở.
-- ============================================================================
BEGIN;

DO $$
DECLARE
  m1 INT := (SELECT id FROM users WHERE email = 'manager1@housef.vn');
  d1 INT := (SELECT id FROM users WHERE email = 'designer1@housef.vn');
  c_hoang INT := (SELECT id FROM customers WHERE email = 'hoang.nguyen@gmail.com');
  p_thao_dien INT := (SELECT id FROM projects WHERE name = 'Biệt thự Thảo Điền');
  u_customer INT;
  ds_id INT;
BEGIN
  INSERT INTO users (password, full_name, email, phone, role, customer_id, must_change_password, status)
  VALUES ('$2b$10$IpXpJDyZFZvAUMF5LVZu9uoSWJbH2OK3p517RVXicvNbbFYoC528e', 'Anh Nguyễn Hoàng',
          'hoang.nguyen@gmail.com', '0912345678', 'CUSTOMER', c_hoang, FALSE, 'ACTIVE')
  RETURNING id INTO u_customer;

  INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, created_at) VALUES
    (m1, 'CREATE_ACCOUNT', 'CUSTOMER', c_hoang, jsonb_build_object('email', 'hoang.nguyen@gmail.com'), '2026-03-25 09:00+07');

  -- --------------------------------------------------------------------------
  -- 1. Mặt bằng tầng 1: khách yêu cầu sửa v1 trên cổng; v2 khách đồng ý qua Zalo,
  --    Trưởng dự án ghi nhận thay khách.
  -- --------------------------------------------------------------------------
  INSERT INTO designs (project_id, title, description, created_by, created_at, updated_at)
  VALUES (p_thao_dien, 'Mặt bằng bố trí nội thất tầng 1', 'Phòng khách, bếp, phòng ăn', d1,
          '2026-03-26 10:00+07', '2026-03-30 15:00+07')
  RETURNING id INTO ds_id;

  INSERT INTO design_versions (design_id, version_no, file_path, file_name, file_type, file_size, note, status,
                               uploaded_by, decided_at, decided_by, decision_via, decision_note, created_at, updated_at) VALUES
    (ds_id, 1, 'projects/' || p_thao_dien || '/designs/seed-mat-bang-tang-1-v1.pdf', 'mat-bang-tang-1-v1.pdf',
     'application/pdf', 2457600, 'Phương án đầu', 'CHANGES_REQUESTED', d1,
     '2026-03-27 20:15+07', u_customer, 'CUSTOMER', 'Bếp rộng thêm 20 cm, chuyển tủ lạnh sang tường bên trái.',
     '2026-03-26 10:00+07', '2026-03-27 20:15+07'),
    (ds_id, 2, 'projects/' || p_thao_dien || '/designs/seed-mat-bang-tang-1-v2.pdf', 'mat-bang-tang-1-v2.pdf',
     'application/pdf', 2621440, 'Nới bếp thêm 20 cm, dời tủ lạnh', 'APPROVED', d1,
     '2026-03-30 15:00+07', m1, 'ON_BEHALF', 'Khách nhắn Zalo đồng ý lúc 14h ngày 30/03.',
     '2026-03-29 09:30+07', '2026-03-30 15:00+07');

  INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, created_at) VALUES
    (d1, 'CREATE', 'DESIGN', ds_id, jsonb_build_object('title', 'Mặt bằng bố trí nội thất tầng 1', 'versionNo', 1), '2026-03-26 10:00+07'),
    (u_customer, 'REQUEST_CHANGES', 'DESIGN', ds_id, jsonb_build_object('title', 'Mặt bằng bố trí nội thất tầng 1', 'versionNo', 1,
       'via', 'CUSTOMER', 'note', 'Bếp rộng thêm 20 cm, chuyển tủ lạnh sang tường bên trái.', 'evidencePath', NULL), '2026-03-27 20:15+07'),
    (d1, 'UPLOAD_VERSION', 'DESIGN', ds_id, jsonb_build_object('title', 'Mặt bằng bố trí nội thất tầng 1', 'versionNo', 2,
       'note', 'Nới bếp thêm 20 cm, dời tủ lạnh'), '2026-03-29 09:30+07'),
    (m1, 'APPROVE', 'DESIGN', ds_id, jsonb_build_object('title', 'Mặt bằng bố trí nội thất tầng 1', 'versionNo', 2,
       'via', 'ON_BEHALF', 'note', 'Khách nhắn Zalo đồng ý lúc 14h ngày 30/03.', 'evidencePath', NULL), '2026-03-30 15:00+07');

  -- --------------------------------------------------------------------------
  -- 2. Phối cảnh phòng khách: v1 đang chờ khách duyệt
  -- --------------------------------------------------------------------------
  INSERT INTO designs (project_id, title, description, created_by, created_at, updated_at)
  VALUES (p_thao_dien, 'Phối cảnh phòng khách', 'Tông gỗ óc chó, sofa vải màu kem', d1,
          '2026-06-05 11:00+07', '2026-06-05 11:00+07')
  RETURNING id INTO ds_id;

  INSERT INTO design_versions (design_id, version_no, file_path, file_name, file_type, file_size, note, status,
                               uploaded_by, created_at, updated_at) VALUES
    (ds_id, 1, 'projects/' || p_thao_dien || '/designs/seed-phoi-canh-phong-khach-v1.jpg', 'phoi-canh-phong-khach-v1.jpg',
     'image/jpeg', 1835008, 'Hai phương án đèn trần trong cùng ảnh, khách chọn giúp một', 'PENDING_CUSTOMER', d1,
     '2026-06-05 11:00+07', '2026-06-05 11:00+07');

  INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, created_at) VALUES
    (d1, 'CREATE', 'DESIGN', ds_id, jsonb_build_object('title', 'Phối cảnh phòng khách', 'versionNo', 1), '2026-06-05 11:00+07');
END $$;

COMMIT;
