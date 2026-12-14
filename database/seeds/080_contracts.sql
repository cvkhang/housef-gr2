-- ============================================================================
-- SEED 08: Hợp đồng, dự toán, phiếu phát sinh (phân hệ 1)
-- Tìm dự án theo tên và người dùng theo email nên không phụ thuộc id tự tăng.
-- Giá trị hợp đồng lúc ký = tổng dự toán; phiếu được duyệt cộng vào giá trị hiện tại,
-- giống hệt cách server làm (contract.service.js, change-order.service.js).
-- ============================================================================
BEGIN;

DO $$
DECLARE
  m1 INT := (SELECT id FROM users WHERE email = 'manager1@housef.vn');
  m2 INT := (SELECT id FROM users WHERE email = 'manager2@housef.vn');
  p_thao_dien INT := (SELECT id FROM projects WHERE name = 'Biệt thự Thảo Điền');
  p_vinhomes INT := (SELECT id FROM projects WHERE name = 'Căn hộ Vinhomes Grand Park');
  p_milano INT := (SELECT id FROM projects WHERE name = 'Showroom Nội thất Milano');
  p_techcorp INT := (SELECT id FROM projects WHERE name = 'Văn phòng TechCorp');
  c_id INT;
  co_id INT;
  ceiling_id INT;
  total DECIMAL(15, 0);
BEGIN
  -- --------------------------------------------------------------------------
  -- 1. Biệt thự Thảo Điền: đã ký, 1 phiếu đã duyệt, 1 phiếu chờ khách, 1 phiếu bị từ chối
  -- --------------------------------------------------------------------------
  INSERT INTO contracts (project_id, code, status, notes, created_by, created_at, updated_at)
  VALUES (p_thao_dien, 'HĐ-2026/012', 'DRAFT', 'Thanh toán 4 đợt theo tiến độ, giữ lại 5% bảo hành 12 tháng.', m1,
          '2026-03-20 09:00+07', '2026-03-20 09:00+07')
  RETURNING id INTO c_id;

  INSERT INTO boq_items (contract_id, group_name, name, unit, quantity, unit_price, notes, sort_order) VALUES
    (c_id, 'Phòng khách', 'Trần thạch cao phẳng, sơn bả hoàn thiện', 'm²', 42.5, 285000, NULL, 1),
    (c_id, 'Phòng khách', 'Kệ tivi gỗ óc chó', 'bộ', 1, 18500000, 'Gỗ óc chó Mỹ, dài 2,4 m', 2),
    (c_id, 'Phòng khách', 'Ốp tường lam gỗ', 'm²', 9.6, 1150000, NULL, 3),
    (c_id, 'Bếp', 'Tủ bếp dưới MDF chống ẩm, cánh acrylic', 'md', 4.2, 5200000, NULL, 4),
    (c_id, 'Bếp', 'Tủ bếp trên acrylic', 'md', 3.8, 4300000, NULL, 5),
    (c_id, 'Bếp', 'Mặt đá thạch anh', 'md', 4.2, 3600000, NULL, 6),
    (c_id, 'Phòng ngủ master', 'Tủ áo cánh lùa kịch trần', 'm²', 7.8, 3900000, NULL, 7),
    (c_id, 'Phòng ngủ master', 'Giường bọc nỉ 1m8', 'chiếc', 1, 14200000, NULL, 8);
  ceiling_id := (SELECT id FROM boq_items WHERE contract_id = c_id AND sort_order = 1);

  SELECT SUM(amount) INTO total FROM boq_items WHERE contract_id = c_id;
  UPDATE contracts SET status = 'SIGNED', signed_date = '2026-04-01', signed_at = '2026-04-01 10:00+07', signed_by = m1,
         original_value = total, current_value = total
  WHERE id = c_id;
  INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, created_at) VALUES
    (m1, 'CREATE', 'CONTRACT', c_id, jsonb_build_object('projectId', p_thao_dien, 'code', 'HĐ-2026/012'), '2026-03-20 09:00+07'),
    (m1, 'SIGN', 'CONTRACT', c_id, jsonb_build_object('projectId', p_thao_dien, 'code', 'HĐ-2026/012', 'value', total::text), '2026-04-01 10:00+07');

  -- PS-01: khách duyệt qua Zalo, Trưởng dự án ghi nhận thay khách
  INSERT INTO change_orders (contract_id, seq, code, title, reason, status, created_by, created_at, updated_at)
  VALUES (c_id, 1, 'PS-01', 'Thêm tủ giày sảnh, giảm trần phòng khách',
          'Khách đổi thiết kế sảnh sau buổi duyệt bản vẽ ngày 08/05: thêm tủ giày âm tường, bỏ một phần trần giật cấp.',
          'DRAFT', m1, '2026-05-09 14:00+07', '2026-05-09 14:00+07')
  RETURNING id INTO co_id;
  INSERT INTO change_order_items (change_order_id, boq_item_id, group_name, name, unit, quantity, unit_price, sort_order) VALUES
    (co_id, NULL, 'Sảnh', 'Tủ giày âm tường', 'md', 2.4, 4500000, 1),
    (co_id, ceiling_id, 'Phòng khách', 'Trần thạch cao phẳng, sơn bả hoàn thiện', 'm²', -2, 285000, 2);
  SELECT SUM(amount) INTO total FROM change_order_items WHERE change_order_id = co_id;
  UPDATE change_orders SET status = 'APPROVED', total_amount = total,
         submitted_at = '2026-05-10 08:30+07', submitted_by = m1,
         decided_at = '2026-05-12 09:15+07', decided_by = m1, decision_via = 'ON_BEHALF',
         decision_note = 'Khách nhắn Zalo đồng ý lúc 9h ngày 12/05.'
  WHERE id = co_id;
  INSERT INTO boq_items (contract_id, change_order_id, group_name, name, unit, quantity, unit_price, sort_order)
  SELECT c_id, co_id, group_name, name, unit, quantity, unit_price, 8 + sort_order
  FROM change_order_items WHERE change_order_id = co_id;
  UPDATE contracts SET current_value = current_value + total WHERE id = c_id;
  INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, created_at) VALUES
    (m1, 'CREATE', 'CHANGE_ORDER', co_id, jsonb_build_object('code', 'PS-01', 'contractId', c_id), '2026-05-09 14:00+07'),
    (m1, 'SUBMIT', 'CHANGE_ORDER', co_id, jsonb_build_object('code', 'PS-01', 'totalAmount', total::text), '2026-05-10 08:30+07'),
    (m1, 'APPROVE', 'CHANGE_ORDER', co_id, jsonb_build_object('code', 'PS-01', 'via', 'ON_BEHALF',
       'note', 'Khách nhắn Zalo đồng ý lúc 9h ngày 12/05.', 'totalAmount', total::text), '2026-05-12 09:15+07'),
    (m1, 'VALUE_CHANGE', 'CONTRACT', c_id, jsonb_build_object('changeOrderId', co_id, 'code', 'PS-01',
       'from', (SELECT (current_value - total)::text FROM contracts WHERE id = c_id),
       'to', (SELECT current_value::text FROM contracts WHERE id = c_id)), '2026-05-12 09:15+07');

  -- PS-02: đang chờ khách duyệt
  INSERT INTO change_orders (contract_id, seq, code, title, reason, status, created_by, created_at, updated_at)
  VALUES (c_id, 2, 'PS-02', 'Đổi đá mặt bếp sang đá nhân tạo cao cấp',
          'Khách muốn đổi mặt đá thạch anh sang đá nhân tạo vân mây, phần chênh lệch đơn giá tính riêng.',
          'DRAFT', m2, '2026-06-01 16:00+07', '2026-06-01 16:00+07')
  RETURNING id INTO co_id;
  INSERT INTO change_order_items (change_order_id, group_name, name, unit, quantity, unit_price, sort_order) VALUES
    (co_id, 'Bếp', 'Chênh lệch đá mặt bếp nhân tạo vân mây', 'md', 4.2, 1800000, 1);
  SELECT SUM(amount) INTO total FROM change_order_items WHERE change_order_id = co_id;
  UPDATE change_orders SET status = 'PENDING_CUSTOMER', total_amount = total,
         submitted_at = '2026-06-02 08:00+07', submitted_by = m2
  WHERE id = co_id;
  INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, created_at) VALUES
    (m2, 'CREATE', 'CHANGE_ORDER', co_id, jsonb_build_object('code', 'PS-02', 'contractId', c_id), '2026-06-01 16:00+07'),
    (m2, 'SUBMIT', 'CHANGE_ORDER', co_id, jsonb_build_object('code', 'PS-02', 'totalAmount', total::text), '2026-06-02 08:00+07');

  -- PS-03: khách từ chối, hợp đồng giữ nguyên giá trị
  INSERT INTO change_orders (contract_id, seq, code, title, reason, status, created_by, created_at, updated_at)
  VALUES (c_id, 3, 'PS-03', 'Thêm rèm cuốn phòng ngủ master', 'Đề xuất thêm rèm cuốn chống nắng cho hai cửa sổ.',
          'DRAFT', m1, '2026-05-20 10:00+07', '2026-05-20 10:00+07')
  RETURNING id INTO co_id;
  INSERT INTO change_order_items (change_order_id, group_name, name, unit, quantity, unit_price, sort_order) VALUES
    (co_id, 'Phòng ngủ master', 'Rèm cuốn chống nắng', 'm²', 6.5, 650000, 1);
  SELECT SUM(amount) INTO total FROM change_order_items WHERE change_order_id = co_id;
  UPDATE change_orders SET status = 'REJECTED', total_amount = total,
         submitted_at = '2026-05-20 11:00+07', submitted_by = m1,
         decided_at = '2026-05-21 17:30+07', decided_by = m1, decision_via = 'ON_BEHALF',
         decision_note = 'Khách gọi điện báo tự mua rèm bên ngoài.'
  WHERE id = co_id;
  INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, created_at) VALUES
    (m1, 'CREATE', 'CHANGE_ORDER', co_id, jsonb_build_object('code', 'PS-03', 'contractId', c_id), '2026-05-20 10:00+07'),
    (m1, 'SUBMIT', 'CHANGE_ORDER', co_id, jsonb_build_object('code', 'PS-03', 'totalAmount', total::text), '2026-05-20 11:00+07'),
    (m1, 'REJECT', 'CHANGE_ORDER', co_id, jsonb_build_object('code', 'PS-03', 'via', 'ON_BEHALF',
       'note', 'Khách gọi điện báo tự mua rèm bên ngoài.'), '2026-05-21 17:30+07');

  -- --------------------------------------------------------------------------
  -- 2. Căn hộ Vinhomes Grand Park: đã ký, không phát sinh (dự án đã xong)
  -- --------------------------------------------------------------------------
  INSERT INTO contracts (project_id, code, status, created_by, created_at, updated_at)
  VALUES (p_vinhomes, 'HĐ-2025/041', 'DRAFT', m1, '2025-11-25 09:00+07', '2025-11-25 09:00+07')
  RETURNING id INTO c_id;
  INSERT INTO boq_items (contract_id, group_name, name, unit, quantity, unit_price, sort_order) VALUES
    (c_id, 'Phòng khách', 'Sofa vải 3 chỗ', 'bộ', 1, 24500000, 1),
    (c_id, 'Phòng khách', 'Kệ tivi gỗ sồi', 'bộ', 1, 12800000, 2),
    (c_id, 'Bếp', 'Tủ bếp chữ L gỗ sồi', 'md', 5.6, 6200000, 3),
    (c_id, 'Phòng ngủ', 'Tủ áo 3 cánh', 'bộ', 3, 15500000, 4),
    (c_id, 'Phòng ngủ', 'Giường gỗ sồi 1m6', 'chiếc', 3, 11900000, 5);
  SELECT SUM(amount) INTO total FROM boq_items WHERE contract_id = c_id;
  UPDATE contracts SET status = 'SIGNED', signed_date = '2025-11-30', signed_at = '2025-11-30 15:00+07', signed_by = m1,
         original_value = total, current_value = total
  WHERE id = c_id;
  INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, created_at) VALUES
    (m1, 'CREATE', 'CONTRACT', c_id, jsonb_build_object('projectId', p_vinhomes, 'code', 'HĐ-2025/041'), '2025-11-25 09:00+07'),
    (m1, 'SIGN', 'CONTRACT', c_id, jsonb_build_object('projectId', p_vinhomes, 'code', 'HĐ-2025/041', 'value', total::text), '2025-11-30 15:00+07');

  -- --------------------------------------------------------------------------
  -- 3. Showroom Nội thất Milano: đã ký, 1 phiếu nháp chưa gửi khách
  -- --------------------------------------------------------------------------
  INSERT INTO contracts (project_id, code, status, created_by, created_at, updated_at)
  VALUES (p_milano, 'HĐ-2026/015', 'DRAFT', m1, '2026-04-10 09:00+07', '2026-04-10 09:00+07')
  RETURNING id INTO c_id;
  INSERT INTO boq_items (contract_id, group_name, name, unit, quantity, unit_price, sort_order) VALUES
    (c_id, 'Khu trưng bày', 'Sàn gỗ kỹ thuật', 'm²', 320, 620000, 1),
    (c_id, 'Khu trưng bày', 'Vách ngăn kính khung nhôm', 'm²', 48, 1850000, 2),
    (c_id, 'Khu trưng bày', 'Hệ đèn ray chiếu điểm', 'bộ', 36, 1450000, 3),
    (c_id, 'Quầy lễ tân', 'Quầy lễ tân mặt đá', 'bộ', 1, 38000000, 4);
  SELECT SUM(amount) INTO total FROM boq_items WHERE contract_id = c_id;
  UPDATE contracts SET status = 'SIGNED', signed_date = '2026-04-18', signed_at = '2026-04-18 10:30+07', signed_by = m1,
         original_value = total, current_value = total
  WHERE id = c_id;
  INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, created_at) VALUES
    (m1, 'CREATE', 'CONTRACT', c_id, jsonb_build_object('projectId', p_milano, 'code', 'HĐ-2026/015'), '2026-04-10 09:00+07'),
    (m1, 'SIGN', 'CONTRACT', c_id, jsonb_build_object('projectId', p_milano, 'code', 'HĐ-2026/015', 'value', total::text), '2026-04-18 10:30+07');

  INSERT INTO change_orders (contract_id, seq, code, title, reason, status, created_by, created_at, updated_at)
  VALUES (c_id, 1, 'PS-01', 'Thêm 8 bộ đèn ray khu trưng bày sofa', 'Khu sofa thiếu sáng sau khi bố trí lại mẫu trưng bày.',
          'DRAFT', m1, '2026-06-05 15:00+07', '2026-06-05 15:00+07')
  RETURNING id INTO co_id;
  INSERT INTO change_order_items (change_order_id, boq_item_id, group_name, name, unit, quantity, unit_price, sort_order)
  SELECT co_id, id, group_name, name, unit, 8, unit_price, 1 FROM boq_items WHERE contract_id = c_id AND sort_order = 3;
  UPDATE change_orders SET total_amount = (SELECT SUM(amount) FROM change_order_items WHERE change_order_id = co_id)
  WHERE id = co_id;
  INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, created_at) VALUES
    (m1, 'CREATE', 'CHANGE_ORDER', co_id, jsonb_build_object('code', 'PS-01', 'contractId', c_id), '2026-06-05 15:00+07');

  -- --------------------------------------------------------------------------
  -- 4. Văn phòng TechCorp: hợp đồng nháp, dự toán đang nhập
  -- --------------------------------------------------------------------------
  INSERT INTO contracts (project_id, code, status, notes, created_by, created_at, updated_at)
  VALUES (p_techcorp, 'HĐ-2026/018', 'DRAFT', 'Chờ khách chốt phương án khu pantry trước khi ký.', m2,
          '2026-06-10 09:00+07', '2026-06-10 09:00+07')
  RETURNING id INTO c_id;
  INSERT INTO boq_items (contract_id, group_name, name, unit, quantity, unit_price, sort_order) VALUES
    (c_id, 'Khu làm việc', 'Bàn làm việc cụm 4 người', 'cụm', 12, 16800000, 1),
    (c_id, 'Khu làm việc', 'Thảm tấm văn phòng', 'm²', 280, 420000, 2),
    (c_id, 'Phòng họp', 'Bàn họp 12 chỗ', 'bộ', 2, 32000000, 3);
  INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, created_at) VALUES
    (m2, 'CREATE', 'CONTRACT', c_id, jsonb_build_object('projectId', p_techcorp, 'code', 'HĐ-2026/018'), '2026-06-10 09:00+07');
END $$;

COMMIT;
