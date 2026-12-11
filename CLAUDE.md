# HouseF – Đồ án tốt nghiệp (ĐATN) HUST 2026.1

Luôn trả lời bằng tiếng Việt. Thông tin cá nhân của sinh viên và giảng viên nằm trong `CLAUDE.local.md` (chỉ có trên máy, không đưa lên GitHub).

## Đọc trước khi làm việc

Ở đầu mỗi phiên mới, đọc `PRODUCT.md` (và `DESIGN.md` khi đã có). Nếu có thư mục `docs/datn/` (chỉ có trên máy của sinh viên, không có trên GitHub), đọc thêm theo thứ tự:

1. `docs/datn/phieu-giao-nhiem-vu.md`: phạm vi chính thức đã nộp. Điểm khối lượng chấm theo đúng phiếu này.
2. `docs/datn/ke-hoach.md`: đánh giá hiện trạng và kế hoạch theo tuần đến ngày bảo vệ.
3. `docs/datn/quyet-dinh.md`: các quyết định đã chốt và lý do (vì sao bỏ app di động, bỏ học máy, hoãn AI...).
4. `docs/datn/ui-guidelines.md`: nguyên tắc UI doanh nghiệp và danh sách mẫu "AI slop" cần tránh.

Các file trong `docs/` (ngoài `docs/datn/`) là đặc tả của GR2, một phần đã cũ.

## Bối cảnh

HouseF là hệ thống web quản lý dự án thiết kế - thi công nội thất, làm từ học phần GR2. Bản GR2 (tag `gr2-final`) mới chỉ quản lý công việc nội bộ: dự án, nhiệm vụ, minh chứng, duyệt và chấm điểm, KPI. ĐATN mở rộng thành quản lý trọn vòng đời dự án, có khách hàng tham gia.

## Phạm vi ĐATN

1. Hợp đồng, hạng mục, dự toán (khối lượng × đơn giá), phát sinh. Phát sinh được khách duyệt thì giá trị hợp đồng tự cập nhật, có lưu vết.
2. Cổng khách hàng (vai trò CUSTOMER): xem tiến độ, ảnh minh chứng đã duyệt, duyệt bản thiết kế theo phiên bản, duyệt phát sinh, xác nhận nghiệm thu, gửi yêu cầu bảo hành. Khách chỉ được thấy dự án của mình.
3. Nghiệm thu và thanh toán theo đợt, theo dõi công nợ, xuất biên bản nghiệm thu PDF phía server.
4. Vật tư (bản tối giản): thợ đề xuất, quản lý duyệt, cộng vào chi phí thực tế của hạng mục.
5. Bảo hành (bản tối giản): khách gửi yêu cầu kèm ảnh, quản lý tạo nhiệm vụ cho thợ từ yêu cầu.
6. Kiểm thử tự động API bằng Jest + Supertest (gồm test phân quyền khách hàng), CI bằng GitHub Actions, triển khai Vercel + Render + Supabase.

Thứ tự làm: 1 → 2 → 3 → 4 → 5. Không thêm tính năng ngoài danh sách này (không AI, không app di động) trừ khi sinh viên yêu cầu.

## Mốc thời gian

- 24/12/2026: demo bản chạy được cho thầy.
- 27/12/2026: hạn thầy xác nhận cho bảo vệ.
- 17h00 12/01/2027: nộp quyển đồ án.
- 25–31/01/2027: bảo vệ.

## Trạng thái hiện tại (cập nhật 11/12/2026)

- Đã xong: repo tách từ GR2, tag `gr2-final`, `.gitignore` chặn `.env`.
- Đã xong (11/12, đã push, CI đạt): xóa file trùng ở client; gộp migration/seed vào `database/migrations` + `database/seeds` với `server/scripts/db.js`; baseline migration 001–003 trên Supabase; dựng Jest + Supertest (6 test đăng nhập); ESLint cho server; workflow CI; chuyển sang yarn.
- Các quyết định thiết kế đã chốt (mô hình khách hàng C, thanh toán theo thực tế, pdfmake...) ghi ở cuối `docs/datn/quyet-dinh.md`.
- Việc tiếp theo: lập kế hoạch (plan mode) cho phân hệ 1: bảng, migration SQL, model, API, luồng trạng thái phiếu phát sinh, màn hình. Chờ sinh viên duyệt rồi mới code.
- Khi xong một mục, cập nhật mục "Trạng thái hiện tại" này.

## Stack

- Client (`client/`): React 19, Vite, Tailwind CSS v4 (token trong `src/index.css`), Zustand (chỉ auth, theme), TanStack Query v5 cho mọi API, Axios, React Router, Lucide icons, Recharts.
- Server (`server/`): Node.js ESM, Express 5, Sequelize 6, PostgreSQL trên Supabase, Socket.IO, JWT, express-validator, Supabase Storage.

## Lệnh

- Client: `cd client && yarn install && yarn dev` (cổng 5173), `yarn build`, `yarn lint`. Dùng yarn 1 (classic) cho cả client và server, không dùng npm (lock file là `yarn.lock`).
- Server: `cd server && yarn install && yarn dev` (cổng 3000, API ở `/api/v1`), `yarn lint`.
- Test: `cd server && yarn test` (Jest + Supertest, test trong `server/tests/`). Dùng `TEST_DATABASE_URL` nếu có (không được là Supabase), nếu không tự bật Postgres nhúng (embedded-postgres). CI: `.github/workflows/ci.yml`.
- CSDL (trong `server/`): `yarn db:status | db:migrate | db:seed`, `yarn db:reset --yes`, `yarn db:baseline <file>`. Script: `server/scripts/db.js`; bảng `schema_migrations` ghi migration đã chạy. `PROTECTED_DB_REFS` trong `.env` chặn seed/reset vào CSDL demo.
- Server khởi động từ `src/server.js`; `src/app.js` chỉ export app Express (để Supertest dùng).

## Quy ước code (giữ đúng cách GR2 đang làm)

- Server đi theo tầng: `routes/` (express-validator + `validate`, bọc `asyncHandler`) → `controllers/` (mỏng) → `services/` (nghiệp vụ) → `models/` (Sequelize, khai báo quan hệ trong `models/index.js`).
- Lỗi nghiệp vụ ném `new AppError(statusCode, message, code)` từ `utils/app-error.js`.
- Quyền trong dự án dùng helper ở `utils/project-auth.js` (LEAD, DEPUTY là quản lý; SUPERVISOR, DESIGNER, WORKER là thực thi). Quyền của CUSTOMER thêm vào cùng chỗ này, không rải kiểm tra quyền trong controller.
- Hằng số trạng thái, vai trò đặt trong `server/src/utils/constants.js` và `client/src/lib/constants.js`.
- Schema CSDL quản lý bằng file SQL trong `database/migrations/` (đánh số `NNN_ten.sql`), dữ liệu mẫu trong `database/seeds/`. Bảng mới thì viết file migration SQL mới, đồng thời viết model Sequelize tương ứng. Không dùng `sequelize.sync({ alter: true })` trên CSDL thật. Dev và demo dùng chung một project Supabase: migrate được, nhưng không chạy db:reset/db:seed khi đã có dữ liệu.
- Xóa mềm (soft delete) và ghi nhật ký hoạt động như các bảng hiện có. Tiền lưu kiểu DECIMAL, không dùng float.
- Client tổ chức theo `src/features/<module>/{api,components,hooks,pages}`. Mỗi module mới (contracts, customer-portal, acceptance, materials, warranty) làm theo cấu trúc này.
- Tên file kebab-case, component PascalCase, hàm và biến camelCase.

## Giao diện

- Sinh viên tự thiết kế lại UI. Không tự ý chọn hay đổi màu, font, layout chung.
- Khi đã có `DESIGN.md` ở gốc repo thì mọi thay đổi giao diện phải tuân theo file đó. Khi chưa có, trang mới chỉ dùng component trong `client/src/components/ui`.
- Không viết cỡ chữ hay màu tuỳ ý kiểu `text-[10px]`, `#xxxxxx` trong JSX; dùng token.
- Màn hình của thợ và khách hàng phải dùng tốt trên điện thoại.
- Tiền hiển thị bằng `Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })`, ngày dạng `dd/MM/yyyy`; cột số dùng `tabular-nums`.

## Cách làm việc

- Mỗi phân hệ: lập kế hoạch trước (plan mode), chờ sinh viên duyệt rồi mới code.
- Viết test API cho mỗi luồng nghiệp vụ ngay khi làm xong luồng đó.
- Commit nhỏ theo từng phần, message dạng `feat(contracts): ...`, viết bằng tiếng Anh như các commit cũ.
- **Commit và PR không được có bất kỳ dòng ghi công nào cho Claude**: không `Co-Authored-By: Claude`, không "Generated with Claude Code", không link session.
- Không commit file `.env`.
- Mỗi bước làm xong (đã chạy lint/test) thì commit và push thẳng lên `master`, không cần hỏi lại. Sai thì revert commit sau. Không force push.
