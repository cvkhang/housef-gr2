-- ============================================================================
-- MIGRATION 005: Hợp đồng và hạng mục dự toán (BOQ)
-- ============================================================================
-- Quy tắc (docs/datn/quyet-dinh.md, 14/12/2026):
--   - Mỗi dự án một hợp đồng.
--   - Hợp đồng ở trạng thái nháp thì sửa dự toán tự do. Ký xong thì chốt giá
--     trị ký và khoá dự toán gốc; mọi thay đổi sau đó đi qua phiếu phát sinh.
--   - Tiền là số nguyên đồng (DECIMAL(15,0)), không tách VAT.
-- ============================================================================

BEGIN;

CREATE TABLE contracts (
  id SERIAL PRIMARY KEY,
  project_id        INTEGER NOT NULL REFERENCES projects(id),
  code              VARCHAR(50)  NOT NULL,
  status            VARCHAR(10)  NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'SIGNED')),
  signed_date       DATE,
  signed_at         TIMESTAMPTZ,
  signed_by         INTEGER REFERENCES users(id),
  original_value    DECIMAL(15,0),
  current_value     DECIMAL(15,0),
  notes             TEXT,
  created_by        INTEGER NOT NULL REFERENCES users(id),
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  deleted_at        TIMESTAMPTZ,
  -- Đã ký thì phải có đủ ngày ký và giá trị.
  CONSTRAINT contracts_signed_has_values CHECK (
    status = 'DRAFT'
    OR (signed_date IS NOT NULL AND original_value IS NOT NULL AND current_value IS NOT NULL)
  )
);

COMMENT ON TABLE contracts IS 'Hợp đồng thi công. Mỗi dự án tối đa một hợp đồng (chưa xoá).';
COMMENT ON COLUMN contracts.code IS 'Số hợp đồng do công ty đặt. VD: "HĐ-2026/012".';
COMMENT ON COLUMN contracts.original_value IS 'Giá trị lúc ký = tổng dự toán gốc. Không đổi sau khi ký.';
COMMENT ON COLUMN contracts.current_value IS 'Giá trị hiện tại = giá trị ký + tổng phát sinh đã được khách duyệt.';

-- Mỗi dự án một hợp đồng; hợp đồng nháp đã xoá mềm không tính.
CREATE UNIQUE INDEX uq_contracts_project ON contracts(project_id) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX uq_contracts_code    ON contracts(code) WHERE deleted_at IS NULL;
CREATE INDEX idx_contracts_status        ON contracts(status);
CREATE INDEX idx_contracts_created_by    ON contracts(created_by);

CREATE TRIGGER trg_contracts_updated_at
  BEFORE UPDATE ON contracts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TABLE boq_items (
  id SERIAL PRIMARY KEY,
  contract_id       INTEGER NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
  group_name        VARCHAR(100),
  name              VARCHAR(300) NOT NULL,
  unit              VARCHAR(20)  NOT NULL,
  quantity          DECIMAL(12,2) NOT NULL CHECK (quantity > 0),
  unit_price        DECIMAL(15,0) NOT NULL CHECK (unit_price >= 0),
  -- PostgreSQL tự tính, làm tròn tới đồng: không cộng số thực trong JS.
  amount            DECIMAL(15,0) GENERATED ALWAYS AS (ROUND(quantity * unit_price)) STORED,
  sort_order        INTEGER      NOT NULL DEFAULT 0,
  notes             TEXT,
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  deleted_at        TIMESTAMPTZ
);

COMMENT ON TABLE boq_items IS 'Hạng mục dự toán (Bill of Quantities): khối lượng × đơn giá.';
COMMENT ON COLUMN boq_items.group_name IS 'Nhóm hạng mục để trình bày. VD: "Phòng khách", "Bếp".';
COMMENT ON COLUMN boq_items.amount IS 'Thành tiền = ROUND(quantity × unit_price), cột sinh tự động.';

CREATE INDEX idx_boq_items_contract ON boq_items(contract_id, sort_order);

CREATE TRIGGER trg_boq_items_updated_at
  BEFORE UPDATE ON boq_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

COMMIT;
