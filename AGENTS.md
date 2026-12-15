# AGENTS.md: quy tắc chung cho mọi AI agent trong repo HouseF

File này dành cho mọi agent viết code trong repo (Claude Code, Codex, Cursor, Copilot...). `CLAUDE.md` chỉ nạp lại file này và thêm vài điều riêng cho Claude Code. Sửa quy tắc thì sửa ở đây, không chép sang file khác.

Luôn trả lời và viết tài liệu bằng tiếng Việt. Code, tên biến, commit message viết bằng tiếng Anh như các commit cũ.

## 1. Đọc trước khi làm

1. `PRODUCT.md`: sản phẩm, người dùng, phạm vi.
2. `DESIGN.md` (nếu có ở gốc repo): mọi thay đổi giao diện phải theo file này.
3. Nếu có thư mục `docs/datn/` (chỉ có trên máy sinh viên, không có trên GitHub), đọc theo thứ tự: `phieu-giao-nhiem-vu.md` (phạm vi chính thức, chấm điểm theo phiếu này), `ke-hoach.md`, `quyet-dinh.md` (các quyết định đã chốt và lý do), `ui-guidelines.md` (nguyên tắc UI và các mẫu "AI slop" cần tránh).
4. 3 mục mới nhất của `docs/nhat-ky-ai.md`: việc agent trước vừa làm, việc còn dở.
5. `docs/viec-cho-quyet-dinh.md`: các việc đang chờ sinh viên quyết. Không tự làm việc nào còn `Chờ quyết`; việc liên quan tới phần mình làm thì nhắc sinh viên.

Mục lục và quy ước của thư mục `docs/` ở `docs/README.md`; thêm, đổi tên hay xoá tài liệu thì sửa mục lục cùng lúc. `docs/gr2/` là tài liệu GR2 lưu trữ, đã cũ: không dùng làm quy tắc hay nguồn schema (schema đúng nằm ở `database/`).

## 2. Bối cảnh

HouseF là hệ thống web quản lý dự án thiết kế - thi công nội thất, làm từ học phần GR2, nay mở rộng thành đồ án tốt nghiệp (ĐATN) HUST 2026.1. Bản GR2 (tag `gr2-final`) mới quản lý công việc nội bộ: dự án, nhiệm vụ, minh chứng, duyệt và chấm điểm, KPI. ĐATN mở rộng thành quản lý trọn vòng đời dự án, có khách hàng tham gia.

Phạm vi ĐATN, làm theo đúng thứ tự:

1. Hợp đồng, hạng mục, dự toán (khối lượng × đơn giá), phát sinh. Phát sinh được khách duyệt thì giá trị hợp đồng tự cập nhật, có lưu vết.
2. Cổng khách hàng (vai trò CUSTOMER): xem tiến độ, ảnh minh chứng đã duyệt, duyệt bản thiết kế theo phiên bản, duyệt phát sinh, xác nhận nghiệm thu, gửi yêu cầu bảo hành. Khách chỉ thấy dự án của mình.
3. Nghiệm thu và thanh toán theo đợt, công nợ, xuất biên bản nghiệm thu PDF phía server.
4. Vật tư (tối giản): thợ đề xuất, quản lý duyệt, cộng vào chi phí thực tế của hạng mục.
5. Bảo hành (tối giản): khách gửi yêu cầu kèm ảnh, quản lý tạo nhiệm vụ cho thợ.
6. Kiểm thử API bằng Jest + Supertest (có test phân quyền khách hàng), CI GitHub Actions, triển khai Vercel + Render + Supabase.

Không thêm tính năng ngoài danh sách (không AI, không app di động) trừ khi sinh viên yêu cầu.

Mốc: demo 24/12/2026 · thầy xác nhận 27/12/2026 · nộp quyển 17h00 12/01/2027 · bảo vệ 25–31/01/2027.

## 3. Trạng thái hiện tại (cập nhật 15/12/2026)

- Đã xong: tách repo từ GR2; gộp migration/seed vào `database/` với `server/scripts/db.js`; Jest + Supertest (18 test); ESLint client và server; CI; chuyển sang yarn; token và component UI mới theo DESIGN.md (trang xem thử `/dev/ui` khi chạy dev).
- Đã xong (11/12): dọn tech debt và lỗ hổng, xem `docs/nhat-ky-ai.md`.
- Đã xong (13/12): làm lại toàn bộ frontend theo `DESIGN.md` (khung sidebar/thanh trên/điều hướng điện thoại, mọi trang GR2 dùng component chung, form và chi tiết dạng Drawer, gỡ token cũ). Trang mới chỉ ghép từ `client/src/components/ui`.
- Phân hệ 1 (kế hoạch đã duyệt 14/12, quy tắc trong `docs/datn/quyet-dinh.md` mục 14/12): đã xong. Gồm bảng khách hàng (`customers`, trang Khách hàng); hợp đồng, dự toán (`contracts`, `boq_items`, tab Hợp đồng trong chi tiết dự án, ký và khoá dự toán, ẩn tiền với người không có quyền tài chính); phiếu phát sinh (`change_orders`, Trưởng/Phó ghi nhận thay khách, duyệt thì cộng giá trị hợp đồng và thêm dòng dự toán, có lưu vết); PDF phiếu phát sinh phía server (pdfmake); trang Hợp đồng; dữ liệu mẫu `database/seeds/080_contracts.sql`. Tiếp theo: phân hệ 2, cổng khách hàng.
- Phân hệ 2 (kế hoạch duyệt 15/12, quyết định QĐ-06, 07, 15, 18–23 trong `docs/viec-cho-quyet-dinh.md` và `docs/datn/quyet-dinh.md` mục 15/12): đã xong bước 1, tệp tải lên vào bucket riêng tư `housef-private`, CSDL lưu đường dẫn, API trả URL ký 1 giờ (`storage.service.js`). Bước 2 xong: tài khoản khách (`users.role = CUSTOMER`, `customer_id`, mật khẩu tạm phải đổi), `POST /auth/change-password`, `authMiddleware` chặn CUSTOMER khỏi API nội bộ (route cho khách dùng `anyRoleAuth`/`customerAuth`), bỏ Socket.IO (thông báo hỏi lại mỗi 60 giây). Bước 3 xong: cổng `/portal` (API `/api/v1/portal` dùng `assertCustomerOwnsProject`, trang Tiến độ, Ảnh công trình, Tài khoản; ẩn ảnh khỏi khách bằng `hidden_from_customer`). Bước 4 xong: khách duyệt/từ chối phiếu phát sinh trên cổng (`decideAsCustomer`, dùng chung `applyApproval`), nút sao chép link cho khách; migration 010 đổi hết cột ENUM trên Supabase sang VARCHAR. Bước 5 xong: bản thiết kế theo phiên bản (`designs`, `design_versions`, migration 011), tab Thiết kế nội bộ, khách duyệt hoặc yêu cầu sửa trên cổng, Trưởng/Phó ghi nhận thay khách. Bước 6 xong: dữ liệu mẫu `database/seeds/090_portal.sql` (khách mẫu hoang.nguyen@gmail.com, mật khẩu như tài khoản mẫu), migration 012 khôi phục CHECK trên Supabase. Phân hệ 2 xong phần duyệt; xác nhận nghiệm thu và yêu cầu bảo hành trên cổng làm cùng phân hệ 3 và 5. Tiếp theo: phân hệ 3, nghiệm thu và thanh toán (cần lập kế hoạch, chờ duyệt). Lưu ý: trên Supabase nhiều cột cũ là ENUM (do Sequelize sync thời GR2), migration thêm giá trị mới phải đổi kiểu cột trước (xem migration 008).
- Đã chốt giữ nguyên (13/12): tài khoản bị khoá vẫn dùng được token cũ đến khi hết hạn (mặc định 1 ngày).
- Khi xong một mục, cập nhật mục này.

## 4. Stack và lệnh

- Client (`client/`): React 19, Vite, Tailwind CSS v4 (token trong `src/index.css`), Zustand (chỉ auth, theme), TanStack Query v5 cho mọi API, Axios, React Router, Lucide, Recharts.
- Server (`server/`): Node.js 22 ESM, Express 5, Sequelize 6, PostgreSQL (Supabase), JWT, express-validator, Supabase Storage.
- Dùng **yarn 1** cho cả hai, không dùng npm (lock file là `yarn.lock`).

| Việc | Lệnh |
|---|---|
| Client dev / lint / build | `cd client && yarn dev` (5173) · `yarn lint` · `yarn build` |
| Server dev / lint / test | `cd server && yarn dev` (3000, API `/api/v1`) · `yarn lint` · `yarn test` |
| CSDL (trong `server/`) | `yarn db:status` · `yarn db:migrate` · `yarn db:seed` · `yarn db:reset --yes` · `yarn db:baseline <file>` |

- Biến môi trường: xem `server/.env.example`. Server dừng ngay nếu thiếu `DATABASE_URL` hoặc `JWT_SECRET`.
- Test dùng `TEST_DATABASE_URL` nếu có (không được là Supabase), nếu không tự bật Postgres nhúng.
- Dev và demo dùng chung một project Supabase: được `db:migrate`, **không** chạy `db:reset`/`db:seed` khi đã có dữ liệu. `PROTECTED_DB_REFS` chặn việc này.
- `src/server.js` khởi động server; `src/app.js` chỉ export app Express (Supertest dùng).

## 5. Kiến trúc và quy ước

### Server

- Tầng: `routes/` (express-validator + `validate`, bọc `asyncHandler`) → `controllers/` (mỏng, không chứa nghiệp vụ, không kiểm tra quyền) → `services/` (nghiệp vụ, kiểm tra quyền) → `models/` (Sequelize, quan hệ khai báo trong `models/index.js`).
- Lỗi nghiệp vụ: `throw new AppError(statusCode, message, code)` (`utils/app-error.js`). Không `try/catch` trong controller chỉ để trả 500: để lỗi đi tới `middleware/error-handler.js`.
- Dữ liệu từ client vào model **chỉ** qua `validatedBody(req)` (`middleware/validate.js`), không spread `req.body` (ESLint chặn). Trường nào client được gửi thì khai báo trong validator của route.
- Quyền theo dự án đặt ở `utils/project-auth.js`: `assertCanViewProject`, `canManageProject`, `isProjectLead`... (LEAD, DEPUTY là quản lý; SUPERVISOR, DESIGNER, WORKER là thực thi). Quyền của CUSTOMER thêm vào cùng file này. Mọi API đọc/ghi dữ liệu thuộc một dự án phải gọi một hàm kiểm tra ở đây.
- Tải file: dùng `services/storage.service.js` (`uploadFile`, `removeFileByUrl`); loại file cho phép ở `middleware/upload.js`.
- Hằng số trạng thái, vai trò: `server/src/utils/constants.js` và `client/src/lib/constants.js`.
- Schema: file SQL mới `database/migrations/NNN_ten.sql` + model Sequelize tương ứng. Không dùng `sequelize.sync({ alter: true })`. Bảng mới có xoá mềm (`deleted_at`, `paranoid`) và ghi nhật ký hoạt động (`logActivity`) như bảng hiện có. Khoá ngoại và cột hay lọc phải có index.
- Tiền lưu `DECIMAL`, không dùng float; tính tiền trong SQL hoặc bằng số nguyên đồng, không cộng số thực trong JS.

### Client

- Mỗi module: `src/features/<module>/{api,components,hooks,pages}`. Gọi API trong `api/`, bọc bằng hook TanStack Query trong `hooks/`; component không gọi `apiClient` trực tiếp (code GR2 cũ còn vài chỗ, sửa dần khi chạm tới).
- Trang mới thêm vào `app/router.jsx` bằng `lazy(() => import(...))`.
- Modal/form: vỏ ngoài kiểm tra `isOpen`, phần nội dung là component riêng chứa hook (xem `ProjectForm.jsx`).
- Tên file kebab-case (component cũ PascalCase giữ nguyên), component PascalCase, hàm và biến camelCase.

## 6. Bảo mật (kiểm trước khi xong mỗi việc)

- [ ] Route mới có `authMiddleware`; quyền theo vai trò hệ thống bằng `roleMiddleware`, quyền theo dự án bằng helper ở `project-auth.js`, trong service.
- [ ] Đổi id trên URL không xem/sửa được dữ liệu của dự án khác (viết test cho việc này, nhất là với CUSTOMER).
- [ ] Mọi input qua express-validator; model chỉ nhận `validatedBody(req)`.
- [ ] SQL thô chỉ dùng `replacements`/bind, không nối chuỗi từ input.
- [ ] Response không lộ `password`, token, khoá Supabase, stack trace (chỉ hiện khi `development`).
- [ ] Không commit `.env`, `CLAUDE.local.md`, `docs/datn/`. Không ghi khoá bí mật vào code hay log. Client chỉ dùng biến `VITE_*` công khai.
- [ ] File tải lên: kiểm loại và dung lượng ở `upload.js`; tên file lưu do server sinh.
- [ ] Thêm thư viện: chạy `yarn audit` sau khi cài; ưu tiên không thêm nếu vài dòng code tự viết được.

## 7. Hiệu năng

- Không truy vấn trong vòng lặp (N+1): dùng `include`, `Op.in` hoặc một truy vấn `GROUP BY`. Các truy vấn độc lập chạy song song bằng `Promise.all`.
- Danh sách luôn phân trang (`page`, `limit` tối đa 100) và chỉ lấy cột cần (`attributes`).
- Không đếm lại dữ liệu đã tải; không tải cả bảng để đếm.
- Client: dữ liệu server chỉ qua TanStack Query (không copy vào `useState`/Zustand); `queryKey` đúng để `invalidateQueries` làm mới đúng chỗ; thư viện nặng (PDF, biểu đồ lớn) tải bằng `import()` động.
- `useMemo`/`useCallback` chỉ dùng khi đo được lợi ích, không rắc khắp nơi.

## 8. Lỗi hay gặp ở code do AI viết: không được làm

Các lỗi dưới đây đã thật sự xuất hiện trong repo này và đã được sửa (xem `docs/nhat-ky-ai.md`):

1. Gọi hook sau `return` sớm (`if (!isOpen) return null` rồi mới `useState`).
2. `useEffect` chỉ để chép props/dữ liệu query vào state; khởi tạo state thẳng từ props hoặc tính trực tiếp khi render.
3. `{ ...req.body }` đưa thẳng vào `create`/`update`.
4. Chỉ kiểm tra vai trò hệ thống mà quên kiểm tra người dùng có thuộc dự án không.
5. `try/catch` nuốt lỗi, `console.log` rồi trả 500 chung chung; lỗi production không có log.
6. Chép nguyên một đoạn code sang file khác thay vì gọi hàm chung đã có.
7. Truy vấn đếm trong `map` (N+1).
8. Import, biến, state, thư viện không dùng; file "để sau dùng".
9. Comment `TODO` không có kế hoạch; comment kể lại code làm gì. Comment chỉ giải thích *vì sao*.

Ngoài ra:

- Không bịa API, tên cột, tên hàm: đọc model, migration, service liên quan trước khi viết.
- Không tạo lớp trừu tượng, "helper chung", config cho trường hợp chưa có. Ba dòng lặp lại dễ hiểu hơn một abstraction sớm. Code phải đủ đơn giản để sinh viên giải thích được trước hội đồng.
- Không đổi hành vi ngoài phạm vi được giao. Thấy lỗi khác thì ghi vào nhật ký, mục "Chưa làm".
- Không tắt rule lint, không `eslint-disable`, không bỏ qua hay xoá test cho "xanh".
- Không tự chọn hay đổi màu, font, layout chung. Không viết cỡ chữ/màu tuỳ ý kiểu `text-[10px]`, `#xxxxxx` trong JSX; dùng token.

## 9. Giao diện

- Sinh viên tự thiết kế UI. Có `DESIGN.md` thì theo `DESIGN.md`; chưa có thì trang mới chỉ dùng component trong `client/src/components/ui`.
- Màn hình của thợ và khách hàng phải dùng tốt trên điện thoại.
- Tiền: `Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })`; ngày `dd/MM/yyyy`; cột số `tabular-nums`.

## 10. Quy trình làm việc

- Mỗi phân hệ mới: lập kế hoạch trước, chờ sinh viên duyệt rồi mới code.
- Viết test API cho mỗi luồng nghiệp vụ ngay khi xong luồng đó (gồm cả test bị chặn quyền).
- **Định nghĩa xong việc**: `yarn lint` (0 lỗi, 0 cảnh báo) và `yarn build` ở client; `yarn lint` và `yarn test` ở server; đã thêm mục vào `docs/nhat-ky-ai.md`; đã cập nhật mục 3 nếu xong một phần trong kế hoạch.
- Commit nhỏ theo từng phần, message tiếng Anh dạng `feat(contracts): ...`, `fix(server): ...`.
- Commit và PR **không** có dòng ghi công cho AI: không `Co-Authored-By`, không "Generated with ...", không link phiên làm việc.
- Xong mỗi bước (lint/test đạt) thì commit và push thẳng lên `master`, không cần hỏi lại. Sai thì `git revert` ở commit sau. Không force push.

## 11. Nhật ký thay đổi (bắt buộc)

Sau mỗi thay đổi code, thêm một mục **ở đầu** `docs/nhat-ky-ai.md` (ngay dưới dòng `---` đầu tiên), commit cùng thay đổi đó. Mẫu:

```markdown
## dd/MM/yyyy · Tiêu đề ngắn

- **Làm gì:** thay đổi chính, viết cho người chưa đọc code.
- **Vì sao:** vấn đề trước đó, hoặc yêu cầu của sinh viên.
- **File chính:** đường dẫn.
- **Nên hiểu:** 1–3 khái niệm sinh viên cần nắm để trả lời hội đồng.
- **Chưa làm, cần sinh viên quyết:** (nếu có; mỗi việc cũng thêm vào `docs/viec-cho-quyet-dinh.md` với mã QĐ-xx)
- **Kiểm tra:** lệnh đã chạy và kết quả.
```

Viết ngắn, đúng sự thật: chỉ ghi "đạt" khi đã chạy thật. Không ghi thông tin cá nhân hay khoá bí mật vào nhật ký (file này lên GitHub).
