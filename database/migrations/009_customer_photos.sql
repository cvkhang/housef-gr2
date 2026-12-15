-- ============================================================================
-- 009: Ảnh công trình trên cổng khách hàng (QĐ-18)
-- Khách tự động thấy ảnh (jpg, png) của minh chứng thuộc công việc đã duyệt,
-- chỉ vòng nộp được duyệt. Quản lý ẩn từng ảnh không muốn khách xem
-- (ví dụ ảnh chụp lỗi, ảnh có người) bằng cột hidden_from_customer.
-- ============================================================================
BEGIN;

ALTER TABLE task_evidences
  ADD COLUMN hidden_from_customer BOOLEAN NOT NULL DEFAULT FALSE;

COMMENT ON COLUMN task_evidences.hidden_from_customer IS 'TRUE: quản lý ẩn ảnh này khỏi cổng khách hàng.';

COMMIT;
