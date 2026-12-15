-- ============================================================================
-- 012: Khôi phục ràng buộc CHECK cho các cột từng là ENUM trên Supabase
-- CSDL Supabase được tạo bằng Sequelize sync thời GR2: các cột dưới đây là ENUM nên
-- không có CHECK như trong 001. Migration 010 đổi chúng sang VARCHAR, từ đó CSDL
-- nhận mọi chuỗi. File này đặt lại đúng các CHECK của 001 (cùng tên mặc định của
-- PostgreSQL), nên trên CSDL tạo từ migration chỉ là xoá rồi tạo lại y hệt.
-- Nếu Supabase có dòng sai giá trị, ADD CONSTRAINT báo lỗi và cả file không chạy.
-- ============================================================================
BEGIN;

ALTER TABLE users DROP CONSTRAINT IF EXISTS users_department_check;
ALTER TABLE users ADD CONSTRAINT users_department_check
  CHECK (department IN ('DESIGN', 'TECHNICAL', 'CONSTRUCTION'));
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_status_check;
ALTER TABLE users ADD CONSTRAINT users_status_check
  CHECK (status IN ('ACTIVE', 'LOCKED'));

ALTER TABLE projects DROP CONSTRAINT IF EXISTS projects_project_type_check;
ALTER TABLE projects ADD CONSTRAINT projects_project_type_check
  CHECK (project_type IN ('RESIDENTIAL', 'COMMERCIAL', 'OFFICE', 'OTHER'));
ALTER TABLE projects DROP CONSTRAINT IF EXISTS projects_status_check;
ALTER TABLE projects ADD CONSTRAINT projects_status_check
  CHECK (status IN ('PLANNING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'));

ALTER TABLE project_members DROP CONSTRAINT IF EXISTS project_members_role_in_project_check;
ALTER TABLE project_members ADD CONSTRAINT project_members_role_in_project_check
  CHECK (role_in_project IN ('LEAD', 'DEPUTY', 'SUPERVISOR', 'DESIGNER', 'WORKER'));

ALTER TABLE tasks DROP CONSTRAINT IF EXISTS tasks_department_check;
ALTER TABLE tasks ADD CONSTRAINT tasks_department_check
  CHECK (department IN ('DESIGN', 'TECHNICAL', 'CONSTRUCTION'));
ALTER TABLE tasks DROP CONSTRAINT IF EXISTS tasks_priority_check;
ALTER TABLE tasks ADD CONSTRAINT tasks_priority_check
  CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT'));
ALTER TABLE tasks DROP CONSTRAINT IF EXISTS tasks_status_check;
ALTER TABLE tasks ADD CONSTRAINT tasks_status_check
  CHECK (status IN ('TODO', 'IN_PROGRESS', 'PENDING_REVIEW', 'DONE', 'CANCELLED'));

ALTER TABLE task_reviews DROP CONSTRAINT IF EXISTS task_reviews_verdict_check;
ALTER TABLE task_reviews ADD CONSTRAINT task_reviews_verdict_check
  CHECK (verdict IN ('APPROVED', 'REJECTED'));
ALTER TABLE task_reviews DROP CONSTRAINT IF EXISTS task_reviews_quality_score_check;
ALTER TABLE task_reviews ADD CONSTRAINT task_reviews_quality_score_check
  CHECK (quality_score BETWEEN 1 AND 5);
ALTER TABLE task_reviews DROP CONSTRAINT IF EXISTS task_reviews_evidence_score_check;
ALTER TABLE task_reviews ADD CONSTRAINT task_reviews_evidence_score_check
  CHECK (evidence_score BETWEEN 1 AND 5);

COMMIT;
