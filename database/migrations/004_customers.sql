-- ============================================================================
-- MIGRATION 004: Khách hàng (bên ký hợp đồng)
-- ============================================================================
-- Trước đây thông tin khách nằm ngay trong projects (client_name/phone/email),
-- nên một khách có nhiều dự án thì bị nhập lặp và không gắn được hợp đồng,
-- tài khoản đăng nhập vào cùng một người. Migration này tách ra bảng customers,
-- chuyển dữ liệu cũ sang rồi bỏ ba cột client_*.
-- Tài khoản đăng nhập của khách (users.role = CUSTOMER) làm ở phân hệ 2.
-- ============================================================================

BEGIN;

CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  name              VARCHAR(200) NOT NULL,
  phone             VARCHAR(20),
  email             VARCHAR(255),
  address           TEXT,
  id_number         VARCHAR(20),
  notes             TEXT,
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  deleted_at        TIMESTAMPTZ
);

COMMENT ON TABLE customers IS 'Khách hàng, bên ký hợp đồng. Một khách có thể có nhiều dự án.';
COMMENT ON COLUMN customers.name IS 'Tên người hoặc tổ chức ký hợp đồng. VD: "Anh Nguyễn Hoàng", "Công ty TNHH Green Living".';
COMMENT ON COLUMN customers.id_number IS 'Số CCCD (cá nhân) hoặc mã số thuế (tổ chức), in trên hợp đồng và phiếu phát sinh.';

CREATE INDEX idx_customers_name  ON customers(name);
CREATE INDEX idx_customers_phone ON customers(phone) WHERE phone IS NOT NULL;

CREATE TRIGGER trg_customers_updated_at
  BEFORE UPDATE ON customers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE projects ADD COLUMN customer_id INTEGER REFERENCES customers(id);
CREATE INDEX idx_projects_customer ON projects(customer_id) WHERE customer_id IS NOT NULL;
COMMENT ON COLUMN projects.customer_id IS 'Khách hàng của dự án (bên ký hợp đồng).';

-- Chuyển dữ liệu cũ: mỗi bộ (tên, SĐT, email) khác nhau thành một khách hàng.
INSERT INTO customers (name, phone, email)
SELECT DISTINCT
  COALESCE(NULLIF(TRIM(client_name), ''), client_phone, client_email),
  client_phone,
  client_email
FROM projects
WHERE COALESCE(NULLIF(TRIM(client_name), ''), client_phone, client_email) IS NOT NULL;

UPDATE projects p
SET customer_id = c.id
FROM customers c
WHERE c.name = COALESCE(NULLIF(TRIM(p.client_name), ''), p.client_phone, p.client_email)
  AND c.phone IS NOT DISTINCT FROM p.client_phone
  AND c.email IS NOT DISTINCT FROM p.client_email;

ALTER TABLE projects
  DROP COLUMN client_name,
  DROP COLUMN client_phone,
  DROP COLUMN client_email;

COMMIT;
