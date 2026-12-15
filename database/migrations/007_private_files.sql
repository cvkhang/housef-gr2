-- ============================================================================
-- 007: Tệp tải lên là riêng tư (QĐ-06, quyết định 15/12/2026)
-- Trước đây CSDL lưu URL công khai của Supabase Storage. Nay tệp nằm trong bucket
-- riêng tư, CSDL chỉ lưu đường dẫn tệp trong bucket (ví dụ "tasks/12/<uuid>.jpg");
-- server tạo URL ký có hạn khi trả dữ liệu.
-- URL cũ dạng https://<project>.supabase.co/storage/v1/object/public/evidences/<path>
-- được cắt còn <path>. Tệp tương ứng phải được chép sang bucket mới bằng
-- `yarn storage:migrate` (server/scripts/storage.js).
-- ============================================================================
BEGIN;

ALTER TABLE task_evidences RENAME COLUMN file_url TO file_path;
UPDATE task_evidences
SET file_path = regexp_replace(file_path, '^https?://[^/]+/(storage/v1/object/public/)?evidences/', '');

ALTER TABLE task_attachments RENAME COLUMN file_url TO file_path;
UPDATE task_attachments
SET file_path = regexp_replace(file_path, '^https?://[^/]+/(storage/v1/object/public/)?evidences/', '');

ALTER TABLE change_orders RENAME COLUMN decision_evidence_url TO decision_evidence_path;
UPDATE change_orders
SET decision_evidence_path = regexp_replace(decision_evidence_path, '^https?://[^/]+/(storage/v1/object/public/)?evidences/', '')
WHERE decision_evidence_path IS NOT NULL;

COMMENT ON COLUMN task_evidences.file_path IS 'Đường dẫn tệp trong bucket riêng tư; API trả URL ký có hạn.';
COMMENT ON COLUMN task_attachments.file_path IS 'Đường dẫn tệp trong bucket riêng tư; API trả URL ký có hạn.';
COMMENT ON COLUMN change_orders.decision_evidence_path IS 'Đường dẫn ảnh bằng chứng khách duyệt/từ chối trong bucket riêng tư.';

COMMIT;
