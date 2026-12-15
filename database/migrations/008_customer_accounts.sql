-- ============================================================================
-- 008: Tài khoản đăng nhập của khách hàng (phân hệ 2, QĐ-22)
-- Mỗi khách hàng có tối đa một tài khoản (users.role = 'CUSTOMER', users.customer_id).
-- Khách có nhiều dự án thì chọn dự án trong cổng khách hàng.
-- Quản lý tạo tài khoản với mật khẩu tạm; must_change_password buộc khách đổi
-- mật khẩu ở lần đăng nhập đầu trước khi xem được cổng.
-- ============================================================================
BEGIN;

ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check
  CHECK (role IN ('ADMIN', 'MANAGER', 'STAFF', 'BOD', 'CUSTOMER'));

ALTER TABLE users
  ADD COLUMN customer_id INTEGER REFERENCES customers(id),
  ADD COLUMN must_change_password BOOLEAN NOT NULL DEFAULT FALSE;

-- Tài khoản khách luôn gắn đúng một khách hàng; nhân viên thì không.
ALTER TABLE users ADD CONSTRAINT users_customer_role_check
  CHECK ((role = 'CUSTOMER') = (customer_id IS NOT NULL));

CREATE UNIQUE INDEX idx_users_customer ON users(customer_id)
  WHERE customer_id IS NOT NULL AND deleted_at IS NULL;

COMMENT ON COLUMN users.customer_id IS 'Khách hàng sở hữu tài khoản (chỉ với role CUSTOMER).';
COMMENT ON COLUMN users.must_change_password IS 'TRUE khi đang dùng mật khẩu tạm do quản lý cấp; phải đổi trước khi vào cổng khách hàng.';

COMMIT;
