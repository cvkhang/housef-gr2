# Việc chờ sinh viên quyết định

Sổ chung cho mọi người và mọi agent làm trong repo: những việc chỉ sinh viên được quyết (đổi hành vi, đổi phạm vi, đụng tới dữ liệu thật hay hạ tầng) nhưng chưa quyết. Agent **không tự làm** các việc ở đây; chỉ làm khi sinh viên đã chốt và mục đã chuyển sang "Đã quyết".

Cập nhật lần cuối: 15/12/2026. Hiện có 23 việc chờ, trong đó 11 việc nên chốt trước buổi demo 24/12/2026.

## Cách dùng

- **Thêm việc:** khi gặp việc cần sinh viên quyết, agent thêm một dòng vào bảng và một mục chi tiết, mã tiếp theo (`QĐ-18`, `QĐ-19`...). Mục "Chưa làm, cần sinh viên quyết" trong `docs/nhat-ky-ai.md` vẫn ghi như cũ, nhưng phải có mặt ở đây.
- **Khi đã quyết:** điền dòng "Đã chốt" (ngày, lựa chọn, ai chốt), đổi trạng thái thành `Đã quyết`, rồi chuyển mục xuống phần "Đã quyết". Quyết định ảnh hưởng tới quy tắc nghiệp vụ thì sinh viên ghi thêm vào `docs/datn/quyet-dinh.md` (chỉ có trên máy).
- **Trạng thái:** `Chờ quyết` · `Đã quyết` · `Để sau` (đã cân nhắc, cố ý chưa làm trong ĐATN).
- **Ưu tiên:** `Trước demo` (cần trước 24/12/2026) · `Nên làm` · `Thấp`.
- Không ghi thông tin cá nhân, URL có khoá hay mật khẩu vào file này (file lên GitHub).

## Bảng tổng hợp

| Mã | Việc cần quyết | Nhóm | Ngày phát sinh | Ưu tiên | Trạng thái |
|---|---|---|---|---|---|
| QĐ-01 | Thêm tên công ty, địa chỉ, mã số thuế vào đầu phiếu PDF phát sinh | Phân hệ 1 | 14/12/2026 | Trước demo | Chờ quyết |
| QĐ-02 | Có đưa hợp đồng mẫu (file 080) lên Supabase cho bản demo không | Phân hệ 1 | 14/12/2026 | Trước demo | Chờ quyết |
| QĐ-03 | Chạy `db:migrate` trên Supabase cho các bảng của phân hệ 1 | Phân hệ 1 | 14/12/2026 | Trước demo | Chờ quyết |
| QĐ-04 | Nâng Node 22 lên 24 cho CI và Render | Triển khai | 13/12/2026 | Trước demo | Chờ quyết |
| QĐ-05 | Viết `render.yaml`, thêm `engines.node`, mục "Triển khai" trong README | Triển khai | 13/12/2026 | Trước demo | Chờ quyết |
| QĐ-06 | Ảnh bằng chứng khách duyệt phát sinh: URL công khai hay bucket riêng | Phân hệ 1 | 14/12/2026 | Nên làm | Chờ quyết |
| QĐ-07 | Giữ hay bỏ realtime Socket.IO (client chưa kết nối) | Triển khai | 13/12/2026 | Nên làm | Chờ quyết |
| QĐ-08 | Chặn deploy khi CI đỏ | Triển khai | 13/12/2026 | Nên làm | Chờ quyết |
| QĐ-09 | Tự chạy migration mỗi lần deploy | Triển khai | 13/12/2026 | Nên làm | Chờ quyết |
| QĐ-10 | Sửa lỗi đếm tổng sai ở danh sách dự án (có từ GR2) | Phân hệ 1 | 14/12/2026 | Nên làm | Chờ quyết |
| QĐ-11 | Xác nhận màu lớp phủ và chữ nút `danger` (DESIGN.md chưa quy định) | Giao diện | 11/12/2026 | Nên làm | Chờ quyết |
| QĐ-12 | Xử lý `SIGTERM` để Render deploy không cắt ngang request | Triển khai | 13/12/2026 | Nên làm | Chờ quyết |
| QĐ-13 | Dự toán của một hợp đồng trả về đủ, không phân trang | Phân hệ 1 | 14/12/2026 | Thấp | Chờ quyết |
| QĐ-14 | Ô chọn khách trong form dự án chỉ tải 100 khách đầu | Phân hệ 1 | 14/12/2026 | Thấp | Chờ quyết |
| QĐ-15 | Tách tệp đính kèm công việc khỏi mục minh chứng | Giao diện | 13/12/2026 | Thấp | Chờ quyết |
| QĐ-16 | Sắp xếp danh sách dự án, người dùng phía server | Giao diện | 13/12/2026 | Thấp | Chờ quyết |
| QĐ-17 | Biểu đồ Gantt tự cuộn tới hôm nay | Giao diện | 13/12/2026 | Thấp | Chờ quyết |
| QĐ-18 | Ảnh nào khách được xem trên cổng | Phân hệ 2 | 15/12/2026 | Trước demo | Chờ quyết |
| QĐ-19 | Sửa nơi lưu tệp đính kèm khi tạo công việc (gắn với QĐ-15) | Phân hệ 2 | 15/12/2026 | Trước demo | Chờ quyết |
| QĐ-20 | Tổ chức bản thiết kế: bản vẽ và phiên bản | Phân hệ 2 | 15/12/2026 | Trước demo | Chờ quyết |
| QĐ-21 | Quản lý ghi nhận thay khách khi duyệt thiết kế | Phân hệ 2 | 15/12/2026 | Trước demo | Chờ quyết |
| QĐ-22 | Mỗi khách hàng có mấy tài khoản cổng | Phân hệ 2 | 15/12/2026 | Trước demo | Chờ quyết |
| QĐ-23 | Báo cho khách khi có phiếu, bản vẽ mới | Phân hệ 2 | 15/12/2026 | Trước demo | Chờ quyết |

## Chi tiết các việc đang chờ

### QĐ-01 · Thông tin công ty trên phiếu PDF phát sinh

- **Bối cảnh:** PDF phiếu phát sinh (pdfmake, phía server) chỉ ghi "HouseF" ở đầu phiếu, chưa có địa chỉ, mã số thuế của bên thi công. Biên bản nghiệm thu ở phân hệ 3 cũng sẽ cần phần đầu này.
- **Lựa chọn:** (a) giữ "HouseF"; (b) thêm cấu hình thông tin công ty (biến môi trường hoặc một file cấu hình) dùng chung cho mọi PDF; (c) ghi cứng vào code.
- **Đề xuất:** (b), với thông tin công ty giả định cho demo. Làm một lần, phân hệ 3 dùng lại.
- **Nguồn:** thread "Xây phân hệ hợp đồng, dự toán, phát sinh"; `docs/nhat-ky-ai.md` mục 14/12/2026 "In phiếu phát sinh ra PDF phía server".
- **Đã chốt:**

### QĐ-02 · Hợp đồng mẫu trên Supabase cho bản demo

- **Bối cảnh:** `database/seeds/080_contracts.sql` có 4 hợp đồng mẫu. Supabase dev/demo đã có dữ liệu thật nên agent không chạy `db:seed` ở đó (`PROTECTED_DB_REFS` chặn).
- **Lựa chọn:** (a) chạy riêng file 080 bằng SQL editor của Supabase; (b) nhập tay 1–2 hợp đồng qua giao diện; (c) không cần hợp đồng mẫu trên demo.
- **Đề xuất:** (a) nếu Supabase có đủ 4 dự án mẫu (tìm theo tên, như "Biệt thự Thảo Điền") và tài khoản `manager1@housef.vn`, `manager2@housef.vn`, vì file 080 tìm theo tên và email, không theo id; nếu thiếu thì (b). Chạy trên Supabase là việc không hoàn tác dễ, sinh viên tự chạy.
- **Nguồn:** thread "Xây phân hệ hợp đồng, dự toán, phát sinh"; nhật ký mục 14/12/2026 "Trang Hợp đồng và dữ liệu mẫu".
- **Đã chốt:**

### QĐ-03 · Chạy migration phân hệ 1 trên Supabase

- **Bối cảnh:** phân hệ 1 thêm bảng `customers`, `contracts`, `boq_items`, `change_orders`. Migration khách hàng tự gắn khách cho các dự án cũ; cột `updated_at` của các dự án đó sẽ đổi thành lúc chạy (do trigger). Chưa rõ đã chạy trên Supabase hay chưa.
- **Lựa chọn:** (a) chạy `yarn db:migrate --allow-protected` (trong `server/`) ngay; (b) chờ tới sát demo.
- **Đề xuất:** (a), sau khi kiểm `yarn db:status`. Bản demo cần các bảng này, chạy sớm để còn thời gian xử lý nếu lỗi.
- **Nguồn:** nhật ký mục 14/12/2026 "Khách hàng: bảng customers..."; thread "Kiểm tra công việc deployment" (mục 3: chưa tự chạy migration khi deploy).
- **Đã chốt:**

### QĐ-04 · Nâng Node lên 24

- **Bối cảnh:** `html2canvas-pro` (xuất PDF ở trang Báo cáo) khai báo cần Node ≥ 24; máy dev và CI đang dùng Node 22 nên phải cài với `--ignore-engines`. Hiện vẫn chạy được.
- **Lựa chọn:** (a) nâng Node 24 cho CI, Render, máy dev; (b) khoá `html2canvas-pro` ở bản cũ hơn chạy được với Node 22; (c) giữ nguyên.
- **Đề xuất:** (a), làm cùng QĐ-05 (`engines.node`) để CI và Render cùng một bản Node.
- **Nguồn:** thread "Làm lại nền frontend"; nhật ký mục 13/12/2026 "Chuyển toàn bộ màn hình sang nền giao diện mới".
- **Đã chốt:**

### QĐ-05 · Ghi cấu hình triển khai vào repo

- **Bối cảnh:** cấu hình Render, Vercel chỉ nằm trên dashboard; README chưa ghi biến môi trường cần đặt; `package.json` chưa có `engines.node`, nên Render có thể chọn bản Node khác CI. Dựng lại để demo dễ sót.
- **Lựa chọn:** (a) viết `render.yaml`, thêm `engines.node`, thêm mục "Triển khai" vào README; (b) chỉ thêm mục README; (c) giữ nguyên.
- **Đề xuất:** (a). Phần này cũng dùng được cho chương triển khai trong quyển.
- **Nguồn:** thread "Kiểm tra công việc deployment" (mục 1, 2).
- **Đã chốt:**

### QĐ-06 · Nơi lưu ảnh bằng chứng khách duyệt phát sinh

- **Bối cảnh:** khi Trưởng/Phó ghi nhận khách duyệt phát sinh, ảnh bằng chứng (thường là ảnh tin nhắn của khách) lưu vào bucket `evidences` với URL công khai, giống minh chứng công việc.
- **Lựa chọn:** (a) giữ URL công khai; (b) bucket riêng, trả URL ký có hạn.
- **Đề xuất:** (a) trong ĐATN, ghi là hạn chế trong quyển. Nên quyết trước phân hệ 2 vì khách hàng sẽ xem ảnh qua cổng.
- **Nguồn:** nhật ký mục 14/12/2026 "Phiếu phát sinh: CSDL, API, ghi nhận thay khách, test".
- **Đã chốt:**

### QĐ-07 · Realtime Socket.IO

- **Bối cảnh:** server có Socket.IO nhưng client chưa cài `socket.io-client`, không chỗ nào kết nối. Phần realtime hiện không ai nhận.
- **Lựa chọn:** (a) bỏ Socket.IO khỏi server; (b) giữ và nối ở client (thông báo realtime); (c) giữ nguyên.
- **Đề xuất:** quyết khi lập kế hoạch phân hệ 2: nếu cổng khách hàng cần thông báo tức thời thì (b), nếu không thì (a) cho code gọn và dễ giải thích.
- **Nguồn:** thread "Kiểm tra công việc deployment" (mục 5).
- **Đã chốt:**

### QĐ-08 · Chặn deploy khi CI đỏ

- **Bối cảnh:** Vercel và Render deploy `master` kể cả khi CI (GitHub Actions) báo lỗi.
- **Lựa chọn:** (a) bật chờ CI đạt rồi mới deploy (cài trên dashboard Render/Vercel); (b) giữ nguyên.
- **Đề xuất:** (a), vì mọi commit đều push thẳng `master`.
- **Nguồn:** thread "Kiểm tra công việc deployment" (mục 6).
- **Đã chốt:**

### QĐ-09 · Tự chạy migration khi deploy

- **Bối cảnh:** không có bước tự chạy migration khi deploy; phải nhớ tự chạy `db:migrate --allow-protected`.
- **Lựa chọn:** (a) thêm vào lệnh build/start của Render; (b) chạy tay, ghi rõ lệnh trong README.
- **Đề xuất:** (b). Supabase đang chứa dữ liệu thật, chạy tay để kiểm `db:status` trước an toàn hơn.
- **Nguồn:** thread "Kiểm tra công việc deployment" (mục 3).
- **Đã chốt:**

### QĐ-10 · Đếm tổng sai ở danh sách dự án

- **Bối cảnh:** `GET /projects` dùng `findAndCountAll` kèm `include` quan hệ nhiều (trưởng/phó) mà không có `distinct`, nên tổng có thể sai khi dự án có nhiều trưởng/phó. Lỗi có từ GR2, chưa kiểm chứng.
- **Lựa chọn:** (a) viết test tái hiện rồi sửa (`distinct: true`); (b) để nguyên.
- **Đề xuất:** (a), việc nhỏ, ảnh hưởng tới phân trang.
- **Nguồn:** nhật ký mục 14/12/2026 "Khách hàng: bảng customers...".
- **Đã chốt:**

### QĐ-11 · Màu lớp phủ và nút `danger`

- **Bối cảnh:** DESIGN.md chưa quy định hai điểm, agent tạm chọn: lớp phủ sau panel và hộp xác nhận là `bg` mờ 70 %; nút `danger` dùng chữ `on-brand` (trắng ở chế độ sáng, tối ở chế độ tối).
- **Lựa chọn:** (a) giữ và ghi vào DESIGN.md; (b) đổi theo ý sinh viên.
- **Đề xuất:** (a), để DESIGN.md đủ và các agent sau không chọn khác.
- **Nguồn:** thread "Làm lại token và component UI".
- **Đã chốt:**

### QĐ-12 · Xử lý `SIGTERM`

- **Bối cảnh:** server không xử lý `SIGTERM`, mỗi lần Render deploy lại có thể cắt ngang request đang chạy. Rủi ro thấp.
- **Lựa chọn:** (a) thêm vài dòng đóng server và kết nối CSDL khi nhận `SIGTERM`; (b) để nguyên.
- **Đề xuất:** (a), làm cùng QĐ-05.
- **Nguồn:** thread "Kiểm tra công việc deployment" (mục 4).
- **Đã chốt:**

### QĐ-13 · Dự toán không phân trang

- **Bối cảnh:** danh sách hạng mục của một hợp đồng trả về đủ, không phân trang (khác quy tắc chung ở AGENTS.md mục 7), vì dự toán là một văn bản, thường dưới vài trăm dòng.
- **Lựa chọn:** (a) giữ, ghi lý do trong quyển; (b) phân trang.
- **Đề xuất:** (a).
- **Nguồn:** nhật ký mục 14/12/2026 "Hợp đồng và dự toán: CSDL, API, test".
- **Đã chốt:**

### QĐ-14 · Ô chọn khách chỉ tải 100 khách

- **Bối cảnh:** ô chọn khách trong form dự án tải 100 khách đầu theo tên, đủ cho công ty nhỏ.
- **Lựa chọn:** (a) giữ; (b) đổi sang ô tìm kiếm có gợi ý.
- **Đề xuất:** (a) trong ĐATN.
- **Nguồn:** nhật ký mục 14/12/2026 "Khách hàng: bảng customers...".
- **Đã chốt:**

### QĐ-15 · Tệp đính kèm khi tạo công việc

- **Bối cảnh:** form tạo công việc tải tệp đính kèm vào mục minh chứng (giữ như GR2), lẫn với ảnh minh chứng thợ gửi.
- **Lựa chọn:** (a) tách thành tệp đính kèm riêng; (b) giữ.
- **Đề xuất:** (b), trừ khi cổng khách hàng (chỉ hiện minh chứng đã duyệt) bị lẫn dữ liệu; xem lại khi lập kế hoạch phân hệ 2.
- **Nguồn:** nhật ký mục 13/12/2026 "Chuyển toàn bộ màn hình sang nền giao diện mới".
- **Đã chốt:**

### QĐ-16 · Sắp xếp phía server

- **Bối cảnh:** danh sách dự án, người dùng chỉ sắp xếp trong trang hiện tại vì API chưa hỗ trợ sắp xếp.
- **Lựa chọn:** (a) thêm tham số sắp xếp vào API; (b) giữ.
- **Đề xuất:** (b), không thuộc phạm vi ĐATN.
- **Nguồn:** nhật ký mục 13/12/2026 "Chuyển toàn bộ màn hình sang nền giao diện mới".
- **Đã chốt:**

### QĐ-17 · Gantt cuộn tới hôm nay

- **Bối cảnh:** biểu đồ Gantt không tự cuộn tới ngày hiện tại khi dữ liệu nằm xa hôm nay.
- **Lựa chọn:** (a) sửa; (b) giữ.
- **Đề xuất:** (b), chỉ thấy rõ với dữ liệu mẫu cũ.
- **Nguồn:** nhật ký mục 13/12/2026 "Chuyển toàn bộ màn hình sang nền giao diện mới".
- **Đã chốt:**

### QĐ-18 · Ảnh nào khách được xem trên cổng

- **Bối cảnh:** cổng khách hàng hiện "ảnh minh chứng đã duyệt". Minh chứng gắn với công việc, có nhiều vòng nộp; vòng bị trả lại cũng còn ảnh.
- **Lựa chọn:** (a) tự động mọi ảnh của công việc đã duyệt, chỉ vòng nộp được duyệt; (b) quản lý chọn từng ảnh gửi khách.
- **Đề xuất:** (a), không thêm thao tác cho quản lý.
- **Nguồn:** thread "Lập kế hoạch phân hệ 2"; kế hoạch phân hệ 2 (Claude Doc), mục "Cần bạn chốt trước khi code".
- **Đã chốt:**

### QĐ-19 · Tệp đính kèm khi tạo công việc

- **Bối cảnh:** form tạo công việc tải tệp vào mục minh chứng (QĐ-15). Nếu giữ, bản vẽ, báo giá nội bộ đính kèm công việc sẽ hiện trên cổng như ảnh công trình.
- **Lựa chọn:** (a) sửa: tệp lúc tạo công việc lưu vào bảng `task_attachments` đã có; (b) giữ, cổng lọc theo người tải.
- **Đề xuất:** (a). Chốt mục này thì QĐ-15 cũng chốt theo.
- **Nguồn:** thread "Lập kế hoạch phân hệ 2"; kế hoạch phân hệ 2 (Claude Doc), mục "Cần bạn chốt trước khi code".
- **Đã chốt:**

### QĐ-20 · Tổ chức bản thiết kế theo phiên bản

- **Bối cảnh:** cổng khách hàng cần duyệt bản thiết kế theo phiên bản.
- **Lựa chọn:** (a) hai bảng `designs` (một bản vẽ, ví dụ "Phòng khách") và `design_versions` (v1, v2…); (b) một bảng, đánh số phiên bản chung cho cả dự án.
- **Đề xuất:** (a), khách duyệt từng khu vực riêng.
- **Nguồn:** thread "Lập kế hoạch phân hệ 2"; kế hoạch phân hệ 2 (Claude Doc), mục "Cần bạn chốt trước khi code".
- **Đã chốt:**

### QĐ-21 · Ghi nhận thay khách khi duyệt thiết kế

- **Bối cảnh:** quyết định 14/12 cho Trưởng/Phó ghi nhận thay khách với phiếu phát sinh.
- **Lựa chọn:** (a) làm giống phát sinh: bắt buộc ghi khách đồng ý bằng cách nào; (b) chỉ khách tự duyệt trên cổng.
- **Đề xuất:** (a), cho khách không dùng cổng.
- **Nguồn:** thread "Lập kế hoạch phân hệ 2"; kế hoạch phân hệ 2 (Claude Doc), mục "Cần bạn chốt trước khi code".
- **Đã chốt:**

### QĐ-22 · Số tài khoản cổng mỗi khách

- **Lựa chọn:** (a) một tài khoản mỗi khách hàng; (b) nhiều tài khoản (ví dụ vợ và chồng).
- **Đề xuất:** (a), đủ cho đồ án.
- **Nguồn:** thread "Lập kế hoạch phân hệ 2"; kế hoạch phân hệ 2 (Claude Doc), mục "Cần bạn chốt trước khi code".
- **Đã chốt:**

### QĐ-23 · Thông báo cho khách

- **Bối cảnh:** khi có phiếu phát sinh hay bản vẽ chờ duyệt, khách cần biết. Gắn với QĐ-07 (Socket.IO).
- **Lựa chọn:** (a) dùng bảng `notifications` hiện có, khách xem khi mở trang, không realtime; (b) realtime qua Socket.IO; (c) email.
- **Đề xuất:** (a). Khi đó QĐ-07 nên chọn bỏ Socket.IO.
- **Nguồn:** thread "Lập kế hoạch phân hệ 2"; kế hoạch phân hệ 2 (Claude Doc), mục "Cần bạn chốt trước khi code".
- **Đã chốt:**

## Đã quyết

Mới nhất ở trên.

| Ngày chốt | Việc | Quyết định | Nguồn |
|---|---|---|---|
| 14/12/2026 | Ai ghi nhận khách duyệt phát sinh khi chưa có cổng khách hàng | Trưởng và Phó dự án ghi nhận thay khách, bắt buộc ghi khách trả lời bằng cách nào, ảnh bằng chứng tuỳ chọn | Thread phân hệ 1; `docs/datn/quyet-dinh.md` mục 14/12 |
| 13/12/2026 | Tài khoản bị khoá vẫn dùng token cũ đến khi hết hạn (1 ngày) | Giữ nguyên | Thread "Dọn tech debt và đặt chuẩn code" |
| 13/12/2026 | Bộ lọc dự án theo chi nhánh cho MANAGER/BOD không chạy | Sửa (commit `40ea89e`) | Thread "Dọn tech debt và đặt chuẩn code" |
| 13/12/2026 | Đưa DESIGN.md lên repo | Đồng ý | Thread "Làm lại nền frontend" |
| 11/12/2026 | Token trùng tên, font trang cũ, sửa `Reports.jsx` và `router.jsx` | Làm theo đề xuất cả 3 điểm | Thread "Làm lại token và component UI" |
| 11/12/2026 | Quy trình push | Xong mỗi bước (lint/test đạt) thì push thẳng `master`, không force push | AGENTS.md mục 10 |
