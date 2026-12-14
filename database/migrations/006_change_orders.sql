-- ============================================================================
-- MIGRATION 006: Phiếu phát sinh (change order)
-- ============================================================================
-- Sau khi hợp đồng đã ký, mọi thay đổi khối lượng/đơn giá đi qua phiếu phát sinh:
--   Nháp → Chờ khách duyệt → Đã duyệt | Từ chối   (Nháp, Chờ khách duyệt có thể huỷ)
-- Khi phiếu được duyệt (một transaction): các dòng của phiếu được thêm vào dự toán
-- (boq_items.change_order_id = phiếu) và tổng phiếu cộng vào contracts.current_value.
-- Lịch sử duyệt (ai, lúc nào, ghi chú) ghi trong activity_logs (entity_type = 'CHANGE_ORDER').
-- ============================================================================

BEGIN;

CREATE TABLE change_orders (
  id SERIAL PRIMARY KEY,
  contract_id           INTEGER NOT NULL REFERENCES contracts(id),
  seq                   INTEGER NOT NULL,
  code                  VARCHAR(20)  NOT NULL,
  title                 VARCHAR(200) NOT NULL,
  reason                TEXT,
  status                VARCHAR(20)  NOT NULL DEFAULT 'DRAFT'
                        CHECK (status IN ('DRAFT', 'PENDING_CUSTOMER', 'APPROVED', 'REJECTED', 'CANCELLED')),
  total_amount          DECIMAL(15,0) NOT NULL DEFAULT 0,
  submitted_at          TIMESTAMPTZ,
  submitted_by          INTEGER REFERENCES users(id),
  decided_at            TIMESTAMPTZ,
  decided_by            INTEGER REFERENCES users(id),
  decision_via          VARCHAR(20)  CHECK (decision_via IN ('ON_BEHALF', 'CUSTOMER')),
  decision_note         TEXT,
  decision_evidence_url TEXT,
  created_by            INTEGER NOT NULL REFERENCES users(id),
  created_at            TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  deleted_at            TIMESTAMPTZ,
  UNIQUE (contract_id, seq),
  -- Đã duyệt/từ chối thì phải biết ai quyết, lúc nào, bằng cách nào.
  CONSTRAINT change_orders_decision_complete CHECK (
    status NOT IN ('APPROVED', 'REJECTED')
    OR (decided_at IS NOT NULL AND decided_by IS NOT NULL AND decision_via IS NOT NULL)
  )
);

COMMENT ON TABLE change_orders IS 'Phiếu phát sinh của hợp đồng đã ký.';
COMMENT ON COLUMN change_orders.code IS 'Mã phiếu trong hợp đồng: PS-01, PS-02…';
COMMENT ON COLUMN change_orders.total_amount IS 'Tổng các dòng (có thể âm khi cắt giảm). Server tính lại bằng SQL mỗi khi lưu dòng.';
COMMENT ON COLUMN change_orders.decision_via IS 'ON_BEHALF: Trưởng/Phó dự án ghi nhận thay khách. CUSTOMER: khách tự bấm trên cổng khách hàng (phân hệ 2).';
COMMENT ON COLUMN change_orders.decision_note IS 'Khách đồng ý/từ chối bằng cách nào (Zalo, ký giấy, gọi điện…) hoặc lý do từ chối.';

CREATE INDEX idx_change_orders_contract ON change_orders(contract_id);
CREATE INDEX idx_change_orders_status   ON change_orders(status);

CREATE TRIGGER trg_change_orders_updated_at
  BEFORE UPDATE ON change_orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TABLE change_order_items (
  id SERIAL PRIMARY KEY,
  change_order_id   INTEGER NOT NULL REFERENCES change_orders(id) ON DELETE CASCADE,
  boq_item_id       INTEGER REFERENCES boq_items(id),
  group_name        VARCHAR(100),
  name              VARCHAR(300) NOT NULL,
  unit              VARCHAR(20)  NOT NULL,
  -- Âm khi cắt giảm khối lượng.
  quantity          DECIMAL(12,2) NOT NULL CHECK (quantity <> 0),
  unit_price        DECIMAL(15,0) NOT NULL CHECK (unit_price >= 0),
  amount            DECIMAL(15,0) GENERATED ALWAYS AS (ROUND(quantity * unit_price)) STORED,
  sort_order        INTEGER      NOT NULL DEFAULT 0,
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  deleted_at        TIMESTAMPTZ
);

COMMENT ON TABLE change_order_items IS 'Dòng của phiếu phát sinh: khối lượng (có thể âm) × đơn giá.';
COMMENT ON COLUMN change_order_items.boq_item_id IS 'Hạng mục dự toán bị thay đổi (nếu có). NULL: hạng mục mới.';

CREATE INDEX idx_co_items_change_order ON change_order_items(change_order_id, sort_order);
CREATE INDEX idx_co_items_boq_item     ON change_order_items(boq_item_id) WHERE boq_item_id IS NOT NULL;

CREATE TRIGGER trg_change_order_items_updated_at
  BEFORE UPDATE ON change_order_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Dòng dự toán sinh ra từ phiếu phát sinh đã duyệt: được phép âm (cắt giảm).
ALTER TABLE boq_items ADD COLUMN change_order_id INTEGER REFERENCES change_orders(id);
CREATE INDEX idx_boq_items_change_order ON boq_items(change_order_id) WHERE change_order_id IS NOT NULL;
ALTER TABLE boq_items DROP CONSTRAINT boq_items_quantity_check;
ALTER TABLE boq_items ADD CONSTRAINT boq_items_quantity_check
  CHECK (quantity <> 0 AND (quantity > 0 OR change_order_id IS NOT NULL));
COMMENT ON COLUMN boq_items.change_order_id IS 'NULL: dự toán gốc lúc ký. Có giá trị: dòng thêm từ phiếu phát sinh đã duyệt.';

COMMIT;
