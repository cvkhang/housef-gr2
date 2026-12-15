-- ============================================================================
-- 011: Bản thiết kế theo phiên bản (phân hệ 2, QĐ-20, QĐ-21)
-- designs: một bản vẽ của dự án, ví dụ "Mặt bằng tầng 1", "Phối cảnh phòng khách".
-- design_versions: v1, v2… của bản vẽ đó, đánh số theo từng bản vẽ.
--   Tải phiên bản mới thì gửi khách luôn (PENDING_CUSTOMER); phiên bản cũ đang chờ
--   thành SUPERSEDED. Chỉ phiên bản mới nhất được duyệt. Đã duyệt thì khoá; muốn sửa
--   thì tải phiên bản mới. Yêu cầu sửa (CHANGES_REQUESTED) bắt buộc có ý kiến.
--   Khách tự duyệt trên cổng (CUSTOMER) hoặc Trưởng/Phó ghi nhận thay (ON_BEHALF).
-- ============================================================================
BEGIN;

CREATE TABLE designs (
  id SERIAL PRIMARY KEY,
  project_id   INTEGER      NOT NULL REFERENCES projects(id),
  title        VARCHAR(200) NOT NULL,
  description  TEXT,
  created_by   INTEGER      NOT NULL REFERENCES users(id),
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  deleted_at   TIMESTAMPTZ
);

CREATE INDEX idx_designs_project ON designs(project_id);
CREATE TRIGGER trg_designs_updated_at
  BEFORE UPDATE ON designs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TABLE design_versions (
  id SERIAL PRIMARY KEY,
  design_id              INTEGER      NOT NULL REFERENCES designs(id),
  version_no             INTEGER      NOT NULL,
  file_path              TEXT         NOT NULL,
  file_name              VARCHAR(255) NOT NULL,
  file_type              VARCHAR(100) NOT NULL,
  file_size              INTEGER      NOT NULL,
  note                   TEXT,
  status                 VARCHAR(20)  NOT NULL DEFAULT 'PENDING_CUSTOMER'
                         CHECK (status IN ('PENDING_CUSTOMER', 'APPROVED', 'CHANGES_REQUESTED', 'SUPERSEDED')),
  uploaded_by            INTEGER      NOT NULL REFERENCES users(id),
  decided_at             TIMESTAMPTZ,
  decided_by             INTEGER      REFERENCES users(id),
  decision_via           VARCHAR(20)  CHECK (decision_via IN ('ON_BEHALF', 'CUSTOMER')),
  decision_note          TEXT,
  decision_evidence_path TEXT,
  created_at             TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  deleted_at             TIMESTAMPTZ,
  UNIQUE (design_id, version_no),
  CONSTRAINT design_versions_decision_complete CHECK (
    status NOT IN ('APPROVED', 'CHANGES_REQUESTED')
    OR (decided_at IS NOT NULL AND decided_by IS NOT NULL AND decision_via IS NOT NULL)
  ),
  CONSTRAINT design_versions_changes_need_note CHECK (
    status <> 'CHANGES_REQUESTED' OR NULLIF(TRIM(decision_note), '') IS NOT NULL
  )
);

CREATE INDEX idx_design_versions_design ON design_versions(design_id);
CREATE INDEX idx_design_versions_status ON design_versions(status);
CREATE TRIGGER trg_design_versions_updated_at
  BEFORE UPDATE ON design_versions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE designs IS 'Bản vẽ thiết kế của dự án; nội dung từng lần gửi khách nằm ở design_versions.';
COMMENT ON TABLE design_versions IS 'Phiên bản bản vẽ gửi khách duyệt. Chỉ phiên bản mới nhất được duyệt; đã duyệt thì khoá.';

COMMIT;
