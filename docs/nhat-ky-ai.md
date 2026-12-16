# Nhật ký thay đổi do AI thực hiện

File này ghi lại mọi thay đổi mà AI (Claude Code, Codex, Cursor...) làm trong repo, để sinh viên đọc lại, hiểu và giải thích được khi bảo vệ. Quy tắc ghi nằm trong `AGENTS.md`, mục "Nhật ký".

Cách đọc: mục mới nhất ở trên cùng. Mỗi mục có: làm gì, vì sao, file chính, và "nên hiểu" (khái niệm cần nắm để trả lời hội đồng). Muốn xem chính xác code đã đổi: `git show <mã commit>`.

---

## 16/12/2026 · Dựng lại dữ liệu Supabase cho demo 24/12

- **Agent thực hiện:** Codex.
- **Làm gì:** Thay dữ liệu của 22 bảng ứng dụng trong một giao dịch, giữ 15 migration. Tạo lại hai kịch bản A8 và B2 với ID mới, bảy tài khoản mới và các liên kết được quy đổi. Dùng lại ảnh mô phỏng của hai kịch bản trong Storage.
- **Vì sao:** Sinh viên chốt dọn toàn bộ dữ liệu ứng dụng trên Supabase dùng chung, rồi dựng lại bộ demo. Không tạo bản sao lưu mới cho lần dọn này theo yêu cầu.
- **File chính:** `docs/datn/kich-ban-dien-tap.md`, `docs/ban-giao.md`.
- **Kiểm tra:** Admin thấy đúng hai dự án. A8 có phát sinh chờ duyệt. B2 còn phải thu 80 triệu đồng, bảo hành đã xử lý. Hai PDF và ảnh bản vẽ tải được. Khách ngoài dự án nhận 404.

## 16/12/2026 · Chuẩn bị dữ liệu demo Căn hộ A8

- **Agent thực hiện:** Codex.
- **Làm gì:** Sao lưu 23 bảng Supabase rồi tạo dự án mô phỏng A8 qua API Render. Chuẩn bị hợp đồng, bản vẽ, phát sinh chờ duyệt và công việc thi công.
- **Vì sao:** Danh sách của trưởng dự án demo chỉ cần hiện A8 để thao tác và B2 để mở lại kết quả trọn luồng.
- **File chính:** `docs/datn/kich-ban-dien-tap.md`.
- **Kiểm tra:** Trưởng dự án thấy hai dự án. Khách demo mở được A8 và tải bản vẽ qua URL ký. Khách ngoài dự án nhận 404. Đường dẫn A8 trên Vercel trả 200.

## 16/12/2026 · Review mục 3 · Phân quyền và khóa lịch

- **Agent thực hiện:** Codex.
- **Làm gì:** Chặn BOD ghi dữ liệu kể cả khi là Phó dự án. Kiểm tra quyền giám sát, thiết kế và khóa lịch ngay lần thu đầu.
- **Vì sao:** Trước khi sửa, BOD kiêm Phó dự án sửa lịch thành công với HTTP 200.
- **File chính:** `server/src/utils/project-auth.js`, `server/tests/api/acceptance-payments.test.js`.
- **Nên hiểu:** Vai trò chỉ xem của hệ thống được kiểm trước quyền quản lý dự án.
- **Kiểm tra:** Node 22.16.0, server lint và 95/95 test trong 17 bộ đạt. Client lint và build đạt.

## 16/12/2026 · Review mục 4 · Quyết định phát sinh

- **Agent thực hiện:** Codex.
- **Làm gì:** Ghi nhật ký cùng giao dịch cho cả khách và quản lý. Dọn ảnh vừa tải khi giao dịch thất bại.
- **Vì sao:** Tránh thiếu lịch sử và ảnh thừa khi ghi lỗi.
- **File chính:** `server/src/services/change-order.service.js`, `server/src/services/storage.service.js`, `server/tests/api/change-orders.test.js`.
- **Nên hiểu:** Storage nằm ngoài giao dịch PostgreSQL nên cần dọn tệp riêng khi hoàn tác.
- **Kiểm tra:** Hai ca ép lỗi ghi nhật ký duyệt và từ chối đạt, kiểm tra trạng thái phiếu, giá trị hợp đồng, dự toán, lịch sử và đường dẫn ảnh.

## 16/12/2026 · QĐ-11 · Lớp phủ và nút nguy hiểm

- **Agent thực hiện:** Codex.
- **Làm gì:** Ghi độ đục 70% và màu chữ on-brand cho nút danger.
- **Vì sao:** Đồng bộ tài liệu với giao diện đã duyệt.
- **File chính:** `DESIGN.md`.
- **Nên hiểu:** Màu chữ thay đổi theo chế độ sáng và tối.
- **Kiểm tra:** Đối chiếu Drawer, ConfirmDialog, Button và index.css.

## 16/12/2026 · QĐ-05 và QĐ-12 · Triển khai

- **Agent thực hiện:** Codex.
- **Làm gì:** Khai báo Node 22.x, cấu hình Render, hướng dẫn migration tay và đóng server khi nhận SIGTERM.
- **Vì sao:** Giữ nhất quán môi trường và giảm gián đoạn khi triển khai.
- **File chính:** `render.yaml`, `server/src/server.js`, `README.md`.
- **Nên hiểu:** Dừng nhận kết nối, chờ HTTP hoàn tất rồi đóng pool. Giới hạn chờ 25 giây.
- **Kiểm tra:** Mô phỏng SIGTERM với HTTP cục bộ và pool giả đạt. Client lint, build và server lint đạt trên Node 22.16.0.

## 16/12/2026 · QĐ-10 · Tổng số dự án

- **Agent thực hiện:** Codex.
- **Làm gì:** Đếm dự án theo khóa chính khi phân trang.
- **Vì sao:** Test tái hiện một dự án có trưởng và phó bị đếm hai lần.
- **File chính:** `server/src/services/project.service.js`, `server/tests/api/project-access.test.js`.
- **Nên hiểu:** JOIN có thể tạo nhiều dòng cho cùng dự án.
- **Kiểm tra:** Ca limit=1 đã trả đúng một dự án, một trang.

## 16/12/2026 · QĐ-01 · Thông tin bên thi công

- **Agent thực hiện:** Codex.
- **Làm gì:** Dùng chung tên, địa chỉ, mã số thuế giả định cho hai PDF.
- **Vì sao:** Cần thể hiện rõ dữ liệu mô phỏng trên chứng từ.
- **File chính:** `server/src/config/company.js`, `server/src/services/change-order-pdf.service.js`, `server/src/services/acceptance.service.js`.
- **Nên hiểu:** Hai mẫu dùng cùng hàm tạo phần đầu PDF.
- **Kiểm tra:** Kiểm tra nội dung qua Jest và dựng thử phần đầu bằng pdfmake trên Node 22 đạt.

## 16/12/2026 · QĐ-25 · Quyền đọc nhật ký

- **Agent thực hiện:** Codex.
- **Làm gì:** Lọc nhật ký theo dự án, giới hạn dữ liệu tài chính cho người quản lý dự án và cho phép ADMIN, BOD xem toàn bộ.
- **Vì sao:** Nhật ký cũ có thể lộ số tiền và công việc chéo dự án.
- **File chính:** `server/src/services/activity.service.js`.
- **Nên hiểu:** Tra quan hệ gốc cho bản ghi thiếu projectId. Loại mới mặc định bị ẩn với MANAGER.
- **Kiểm tra:** Test API kiểm tra quản lý ngoài dự án, giám sát, trưởng dự án và BOD đạt.

## 16/12/2026 · Kiểm tra CI và diễn tập trên bản triển khai

- **Agent thực hiện:** Codex.
- **Làm gì:** kiểm tra CI #61 và tạo riêng dự án diễn tập Căn hộ B2 trên Supabase demo. Chạy luồng hợp đồng, thiết kế, phát sinh, vật tư, nghiệm thu, thanh toán và bảo hành trên API Render. Kiểm tra thao tác đọc kết quả và tải lại link sâu trên Vercel.
- **Vì sao:** xác nhận luồng phục vụ demo hoạt động với dữ liệu, ảnh riêng tư và PDF thật trên môi trường triển khai.
- **File chính:** `docs/datn/kich-ban-dien-tap.md`, `docs/ban-giao.md`.
- **Kiểm tra:** cả hai job CI đạt trên `1313ba8`. Đã sao lưu 23 bảng Supabase trước khi thêm dữ liệu diễn tập. Hợp đồng 110 triệu đồng, vật tư 2,5 triệu đồng, đã thu 30 triệu đồng, còn phải thu 80 triệu đồng. Phiếu bảo hành đã xử lý. Khách ngoài dự án nhận 404. Thử desktop và kích thước iPhone 13 đạt.
- **Đối chiếu sau khi có phiên đăng nhập:** Render hiển thị `1313ba8` là commit triển khai thành công gần nhất. Vercel hiển thị `0e628b0` là deployment production hiện hành của `housef.vercel.app`. Chênh lệch giữa hai commit là phần tài liệu bàn giao.

## 15/12/2026 · Quyền duyệt công việc bảo hành theo vai trò dự án

- **Agent thực hiện:** Codex.
- **Làm gì:** cho phép Trưởng hoặc Phó dự án chỉnh sửa và duyệt công việc bảo hành khi tài khoản mang vai trò hệ thống `STAFF`.
- **Vì sao:** quyền giao và duyệt việc bảo hành cần khớp với vai trò thực tế trong dự án. Các công việc thông thường vẫn dùng quy tắc quyền hiện có.
- **File chính:** `server/src/routes/task.routes.js`, `server/src/routes/review.routes.js`, `server/src/services/task.service.js`, `server/src/services/review.service.js`, `server/tests/api/warranty.test.js`.
- **Nên hiểu:** API kiểm tra vai trò hệ thống ở route và quyền xử lý theo dự án, loại công việc ở service.
- **Kiểm tra:** client lint và build đạt. Server lint và 87/87 bài kiểm thử đạt, gồm kiểm thử Phó dự án dùng tài khoản `STAFF`.

## 15/12/2026 · Bảo hành sau bàn giao

- **Agent thực hiện:** Codex.
- **Làm gì:** thêm tab Bảo hành trong dự án và cổng khách. Trưởng hoặc Phó dự án mở bảo hành từ phiếu nghiệm thu đã xác nhận. Khách gửi yêu cầu kèm ảnh. Quản lý giao việc sửa chữa cho thợ hoặc từ chối có lý do. Hủy việc đưa yêu cầu về chờ tiếp nhận, duyệt việc đưa yêu cầu sang đã xử lý.
- **Vì sao:** theo dõi sự cố sau bàn giao qua một hồ sơ có ảnh, người xử lý và lịch sử. Thợ dùng lại chức năng nhận việc, nộp minh chứng và duyệt.
- **File chính:** `database/migrations/015_warranty.sql`, `server/src/services/warranty.service.js`, `server/src/services/task.service.js`, `client/src/features/warranty/`, `client/src/features/portal/pages/portal-warranty.jsx`.
- **Nên hiểu:** chỉ mục duy nhất và khóa dòng giới hạn mỗi yêu cầu có một công việc chưa hủy. Trạng thái phiếu phản ánh công việc đang liên kết. API kiểm tra quyền sở hữu dự án trước khi ký URL ảnh khách gửi.
- **Kiểm tra cục bộ:** client lint và build đạt, server lint đạt và 86/86 bài kiểm thử đạt. Chạy 15 migration và 10 seed trên PostgreSQL cục bộ. Playwright kiểm tra khách gửi ảnh, thợ nộp minh chứng và quản lý duyệt trên bộ dữ liệu cục bộ với Storage mô phỏng.
- **Supabase dev/demo:** đã sao lưu 22 bảng trước khi chạy migration 015. Đã xác minh RLS và chỉ mục giới hạn một công việc bảo hành chưa hủy.

## 15/12/2026 · Đề xuất vật tư và chi phí theo hạng mục

- **Agent thực hiện:** Codex.
- **Làm gì:** thêm tab Vật tư. Thợ và giám sát gửi phiếu theo hạng mục, kèm ảnh riêng tư tùy chọn. Trưởng hoặc Phó dự án duyệt, từ chối và điều chỉnh tổng chi phí theo giá mua. Chi phí dự án và báo cáo lấy từ các phiếu đã duyệt.
- **Vì sao:** công trường gửi nhu cầu trên điện thoại, quản lý theo dõi chi phí từ chứng từ có lưu vết. Số nhập tay từ GR2 được loại khỏi phép tính.
- **File chính:** `database/migrations/014_material_requests.sql`, `server/src/services/material-request.service.js`, `server/src/services/project.service.js`, `server/src/services/report.service.js`, `client/src/features/materials/`.
- **Nên hiểu:** PostgreSQL cộng tiền từ phiếu đã duyệt bằng DECIMAL. Khóa dòng và số lần sửa chặn cập nhật ghi đè khi xử lý cùng lúc. API kiểm quyền trước khi trả chi phí và lịch sử điều chỉnh.
- **Kiểm tra:** client lint và build đạt, server lint đạt và 83/83 bài kiểm thử đạt. Chạy 14 migration và 10 seed trên PostgreSQL cục bộ. Playwright kiểm tra thợ gửi phiếu ở kích thước iPhone 13, quản lý duyệt và điều chỉnh giá trên máy tính. Đã sao lưu 21 bảng dev/demo trước khi chạy migration 014, rồi xác minh RLS và quyền truy cập view trên Supabase.

## 15/12/2026 · Nghiệm thu, thanh toán và công nợ

- **Agent thực hiện:** Codex.
- **Làm gì:** thêm phiếu nghiệm thu có lịch sử mỗi lần gửi. Khách xác nhận hoặc yêu cầu xử lý lại trên cổng, rồi tải được biên bản PDF sau khi xác nhận. Quản lý lập lịch thanh toán theo ngày, nghiệm thu hoặc ngày hết hạn bảo hành, ghi nhiều lần thu và theo dõi công nợ.
- **Vì sao:** nối hợp đồng và phát sinh đã duyệt với nghiệm thu bàn giao và thu tiền. Khách theo dõi được phần thanh toán của dự án mình.
- **File chính:** `database/migrations/013_acceptance_payments.sql`, `server/src/services/acceptance.service.js`, `server/src/services/payment.service.js`, `client/src/features/acceptances/`, `client/src/features/payments/`.
- **Nên hiểu:** xác nhận mang số lần gửi để chặn việc duyệt nội dung cũ. Ghi thu khóa hợp đồng trong giao dịch và dùng mã yêu cầu để tránh ghi hai lần. Đợt quyết toán nhận chênh lệch do phát sinh và làm tròn.
- **Chưa làm, cần sinh viên quyết:** thông tin bên thi công trên PDF (QĐ-01) và phạm vi xem nhật ký tài chính cũ (QĐ-25).
- **Kiểm tra:** client lint và build đạt, server lint đạt và 80/80 bài kiểm thử đạt. Chạy 13 migration và 10 seed trên PostgreSQL cục bộ. Playwright kiểm tra luồng nội bộ, cổng ở kích thước iPhone 13, tải PDF thật và công nợ sau ghi thu. Đã sao lưu 18 bảng dev/demo trước khi áp dụng migration 013 trên Supabase và xác minh ba bảng mới có RLS.

## 15/12/2026 · Đưa docs/datn lên GitHub, bỏ thông tin cá nhân

- **Làm gì:** 4 file trong `docs/datn/` nằm trong repo. Trước khi đưa lên đã bỏ họ tên, MSSV, lớp, email và tên giảng viên hướng dẫn; các thông tin này chuyển sang `CLAUDE.local.md` (chỉ có trên máy). Sửa các chỗ ghi `docs/datn` chỉ có trên máy.
- **Vì sao:** sinh viên muốn agent trên cloud đọc được bản mới nhất. Repo đang công khai nên phải bỏ thông tin cá nhân trước.
- **File chính:** `docs/datn/`, `.gitignore`, `AGENTS.md`, `docs/README.md`, `docs/viec-cho-quyet-dinh.md`.
- **Kiểm tra:** tìm tên, MSSV, email, mật khẩu và khoá trong các file sắp commit, không còn. Chỉ sửa tài liệu, không chạy lint/test.

## 15/12/2026 · Ghi chú bàn giao, rút gọn trạng thái trong AGENTS.md

- **Làm gì:** thêm `docs/ban-giao.md` (trạng thái phân hệ 1–2, việc còn lại, môi trường Supabase/Storage, dữ liệu demo, lưu ý migration). Mục 3 của `AGENTS.md` rút còn vài dòng, trỏ sang file này. Ghi QĐ-02, QĐ-03, QĐ-24 vào phần "Đã quyết". Bucket `evidences` giữ đến sau demo.
- **Vì sao:** sinh viên muốn giảm token; `AGENTS.md` được nạp vào mọi phiên nên càng ngắn càng đỡ tốn. Phân hệ 3 sẽ bắt đầu ở thread mới, đọc file bàn giao thay vì lịch sử chat.
- **File chính:** `docs/ban-giao.md`, `AGENTS.md`, `docs/viec-cho-quyet-dinh.md`, `docs/README.md`.
- **Kiểm tra:** chỉ sửa tài liệu, không chạy lint/test.

## 15/12/2026 · Dữ liệu mẫu cổng khách hàng, khôi phục ràng buộc CHECK

- **Làm gì:**
  - Seed mới `database/seeds/090_portal.sql`: tài khoản khách cho "Anh Nguyễn Hoàng" (dự án Biệt thự Thảo Điền, mật khẩu như các tài khoản mẫu, không bắt đổi mật khẩu để demo đăng nhập ngay) và hai bản thiết kế: "Mặt bằng tầng 1" có v1 khách yêu cầu sửa trên cổng, v2 Trưởng dự án ghi nhận thay khách duyệt; "Phối cảnh phòng khách" v1 đang chờ khách duyệt. Có nhật ký hoạt động tương ứng.
  - Migration 012 đặt lại các CHECK của 001 cho 11 cột (phòng ban, trạng thái người dùng; loại và trạng thái dự án; vai trò trong dự án; phòng ban, độ ưu tiên, trạng thái công việc; kết luận và điểm chấm). Trên Supabase các cột này từng là ENUM nên không có CHECK; sau khi 010 đổi sang VARCHAR thì CSDL nhận mọi chuỗi.
- **Vì sao:** bước 6 của phân hệ 2 (dữ liệu demo cho cổng), và lỗ hổng ràng buộc do 010 để lại trên Supabase.
- **File chính:** `database/seeds/090_portal.sql`, `database/migrations/012_restore_checks.sql`.
- **Nên hiểu:** ràng buộc CHECK ở CSDL là lớp chặn cuối, kể cả khi code có lỗi hay ai đó sửa tay trong Supabase; migration 012 dùng đúng tên mặc định PostgreSQL đặt cho CHECK trong 001 nên chạy được trên cả CSDL mới lẫn Supabase.
- **Chưa làm, cần sinh viên quyết:** seed 090 không chạy trên Supabase (không được `db:seed` khi đã có dữ liệu); đưa dữ liệu mẫu lên bản demo thì quyết cùng QĐ-02. Tệp bản vẽ trong seed không có trong Storage nên giao diện hiện "Chưa mở được tệp".
- **Kiểm tra:** `db:migrate` và `db:seed` trên CSDL trống đạt (12 migration, 10 seed); đăng nhập khách mẫu, API cổng trả đúng 2 bản thiết kế; server `yarn lint` đạt, `yarn test` 77/77 đạt. Playwright trên iPhone 13 với dữ liệu mẫu: Tiến độ, Cần duyệt, Ảnh công trình, Tài khoản, chi tiết bản vẽ, chi tiết phiếu phát sinh đều không tràn ngang, không lỗi trang.

## 15/12/2026 · Bản thiết kế theo phiên bản, khách duyệt trên cổng

- **Làm gì:**
  - Hai bảng mới (migration 011): `designs` (một bản vẽ, ví dụ "Mặt bằng tầng 1") và `design_versions` (v1, v2… đánh số riêng cho từng bản vẽ, mỗi phiên bản một tệp). Trạng thái phiên bản: chờ khách duyệt, đã duyệt, khách yêu cầu sửa, đã thay thế.
  - Nội bộ: tab "Thiết kế" trong chi tiết dự án. Trưởng/Phó/Thiết kế (và ADMIN) tạo bản vẽ, tải phiên bản mới; phiên bản đang chờ bị thay bằng bản mới thì chuyển "đã thay thế". Trưởng/Phó ghi nhận khách duyệt hoặc yêu cầu sửa thay khách (bắt buộc ghi khách đồng ý bằng cách nào, bằng chứng tuỳ chọn), có lịch sử duyệt và nút "Sao chép link cho khách".
  - Cổng khách: mục "Bản thiết kế" trong trang Cần duyệt, trang chi tiết bản vẽ với nút "Duyệt phiên bản N" và "Cần sửa" (bắt buộc ghi ý kiến). Khách duyệt thì quản lý dự án nhận thông báo. Số trên biểu tượng Cần duyệt cộng cả phiếu phát sinh và bản vẽ đang chờ.
  - Tách ô chọn ảnh bằng chứng thành component chung `EvidenceInput` (phiếu phát sinh và bản thiết kế dùng chung).
- **Vì sao:** bước 5 của phân hệ 2, theo QĐ-20 và QĐ-21.
- **File chính:** `database/migrations/011_designs.sql`, `server/src/services/design.service.js`, `server/src/routes/design.routes.js`, `server/src/routes/portal.routes.js`, `client/src/features/designs/`, `client/src/features/portal/pages/PortalDesign.jsx`, `client/src/components/ui/EvidenceInput.jsx`.
- **Nên hiểu:**
  - Chỉ phiên bản mới nhất được duyệt; tải phiên bản mới dùng `SELECT ... FOR UPDATE` trên phiên bản cuối để hai người tải cùng lúc không trùng số phiên bản (thêm ràng buộc UNIQUE `(design_id, version_no)` làm chốt chặn cuối).
  - Tệp được tải lên Storage trước khi mở transaction, để transaction không giữ khoá trong lúc chờ mạng.
  - Khách mở bản vẽ của dự án khác nhận 404 (`assertCustomerOwnsProject`), không lộ việc bản vẽ có tồn tại.
- **Chưa làm, cần sinh viên quyết:** QĐ-24, giới hạn 10 MB cho tệp bản vẽ. Loại thông báo `DESIGN_SUBMITTED` đã có trong CHECK nhưng chưa gửi khi tải phiên bản mới (khách không có trang thông báo riêng; quản lý gửi link qua Zalo theo QĐ-23).
- **Kiểm tra:** server `yarn lint` đạt, `yarn test` 77/77 đạt (thêm `tests/api/designs.test.js`, có test khách xem bản vẽ dự án khác bị 404, thợ không tải được phiên bản); client `yarn lint` 0 lỗi 0 cảnh báo, `yarn build` đạt; Playwright: tab Thiết kế nội bộ, trang Cần duyệt và chi tiết bản vẽ trên iPhone 13 không tràn ngang. Trên Supabase cần chạy migration 011.

## 15/12/2026 · Khách duyệt phiếu phát sinh trên cổng khách hàng

- **Làm gì:**
  - API cổng: danh sách phiếu phát sinh của dự án (kèm giá trị hợp đồng ban đầu và hiện tại), chi tiết phiếu, duyệt, từ chối (bắt buộc ghi lý do), tải PDF. Khách chỉ thấy phiếu đã gửi cho mình (chờ duyệt, đã duyệt, đã từ chối), không thấy phiếu nháp, phiếu huỷ, ảnh bằng chứng hay lịch sử nội bộ. Tổng quan dự án có số phiếu đang chờ khách duyệt.
  - Khách duyệt thì chạy cùng một hàm với quản lý ghi nhận thay khách (`applyApproval`): thêm dòng phát sinh vào dự toán, cộng giá trị hợp đồng bằng SQL, lưu vết; phiếu ghi `decision_via = CUSTOMER`. Trưởng/Phó dự án nhận thông báo "Khách đã duyệt/từ chối phiếu PS-xx".
  - Giao diện cổng: mục "Cần duyệt" (có số phiếu chờ trên thanh điều hướng), trang chi tiết phiếu ghi rõ giá trị hợp đồng đổi từ bao nhiêu thành bao nhiêu, nút "Duyệt phát sinh <số tiền>" và "Từ chối" dính cuối màn hình trên điện thoại. Trang Tiến độ báo khi có phiếu chờ duyệt.
  - Nội bộ (QĐ-23): nút "Sao chép link cho khách" trên phiếu đang chờ khách duyệt, dán vào Zalo; lịch sử phiếu ghi "duyệt phiếu trên cổng khách hàng" khi khách tự duyệt.
  - Migration `010_portal_notifications.sql`: đổi mọi cột ENUM còn sót trên Supabase (13 cột, do Sequelize sync thời GR2) sang `VARCHAR(50)`, giữ giá trị mặc định; thêm loại thông báo cho phiếu phát sinh và bản thiết kế. CSDL tạo từ migration không có cột ENUM nên chỉ thêm loại thông báo.
  - Gộp đoạn lưu tệp tải về thành `saveBlob` trong `lib/utils.js`.
- **Vì sao:** bước 4 kế hoạch phân hệ 2. Trước đây chỉ Trưởng/Phó ghi nhận thay khách.
- **File chính:** `server/src/services/change-order.service.js` (`applyApproval`, `decideAsCustomer`), `server/src/services/portal.service.js`, `server/src/services/change-order-pdf.service.js`, `database/migrations/010_portal_notifications.sql`, `server/tests/api/portal-change-orders.test.js`, `client/src/features/portal/pages/PortalApprovals.jsx`, `PortalChangeOrder.jsx`, `client/src/features/contracts/components/ChangeOrderDrawer.jsx`.
- **Nên hiểu:**
  - Hai đường duyệt (khách tự duyệt, quản lý ghi nhận thay) dùng chung một hàm và một transaction có khoá dòng (`SELECT ... FOR UPDATE`), nên hai người bấm cùng lúc thì chỉ một lần được tính, lần sau nhận lỗi 409.
  - Số tiền trên giao diện cộng bằng `BigInt` (tiền là số nguyên đồng), không cộng số thực.
- **Kiểm tra:** server `yarn lint` đạt, `yarn test` 71/71 đạt (thêm 4 test: khách không thấy phiếu nháp; khách duyệt thì giá trị hợp đồng tăng, ghi CUSTOMER, báo Trưởng/Phó, duyệt lần hai bị 409; từ chối phải có lý do; khách khác nhận 404 ở xem, duyệt, PDF, danh sách; nhân viên không gọi được API duyệt của khách, khách không gọi được PDF nội bộ). Client `yarn lint`, `yarn build` đạt. Thử migration 010 trên CSDL dựng cột ENUM có mặc định: đạt. Xem bằng Playwright trên CSDL thử: danh sách "Cần duyệt" và chi tiết phiếu trên iPhone 13 không tràn ngang.
- **Chưa làm:** trên Supabase cần chạy migration 010.

## 15/12/2026 · Cổng khách hàng: tiến độ và ảnh công trình

- **Làm gì:**
  - API `/api/v1/portal` (chỉ tài khoản khách đã đổi mật khẩu tạm): danh sách dự án của khách, tổng quan một dự án (trạng thái, địa chỉ, ngày bắt đầu và bàn giao, số hạng mục đã xong, Trưởng dự án để liên hệ), danh sách hạng mục công việc (tên, trạng thái, ngày dự kiến xong) và ảnh công trình. Không trả ngân sách, chi phí thực tế, ghi chú nội bộ, người được giao việc hay điểm đánh giá.
  - Hàm `assertCustomerOwnsProject` trong `project-auth.js`: khách mở dự án của khách khác thì nhận 404.
  - Ảnh khách xem (QĐ-18): chỉ jpg, png của minh chứng thuộc công việc đã duyệt, đúng vòng nộp được duyệt, trừ ảnh quản lý đã ẩn. Migration `009_customer_photos.sql` thêm cột `task_evidences.hidden_from_customer`. Trong chi tiết công việc, ảnh khách xem được có nhãn "Khách xem được" và nút "Ẩn khỏi khách" (Admin, Manager; server kiểm thêm người bấm phải là Trưởng/Phó dự án).
  - Giao diện `/portal` theo DESIGN.md mục 5.4: không có sidebar; thanh trên có tên dự án (chọn được nếu khách có nhiều dự án); điện thoại có thanh dưới đáy. Gồm các trang Tiến độ, Ảnh công trình (lưới 2 cột trên điện thoại, 3–4 cột trên máy tính, bấm vào thì phóng to bằng component mới `ImageViewer`) và Tài khoản (đổi mật khẩu, đăng xuất). Đăng nhập bằng mật khẩu tạm thì vào màn "Đặt mật khẩu của bạn" trước. Khách vào đường dẫn nội bộ thì được đưa về `/portal`, nhân viên vào `/portal` thì về `/dashboard`.
  - QĐ-15/19: tệp chọn lúc tạo công việc lưu vào `task_attachments` (tệp đính kèm), không vào minh chứng nữa.
- **Vì sao:** bước 3 kế hoạch phân hệ 2: khách xem được tiến độ và ảnh công trình đã duyệt, chỉ của dự án mình.
- **File chính:** `server/src/services/portal.service.js`, `server/src/routes/portal.routes.js`, `server/src/utils/project-auth.js`, `database/migrations/009_customer_photos.sql`, `server/tests/api/portal.test.js`, `client/src/features/portal/`, `client/src/components/ui/ImageViewer.jsx`, `client/src/app/router.jsx`.
- **Nên hiểu:**
  - "Vòng nộp được duyệt" = số lần bị trả lại + 1 (`rejection_count + 1`). Ảnh của các vòng bị trả lại không cho khách xem.
  - Trả 404 thay cho 403 khi khách mở dự án của người khác, để khách không dò được id nào tồn tại.
  - Đếm hạng mục theo trạng thái cho nhiều dự án bằng một truy vấn `GROUP BY`, không đếm trong vòng lặp.
- **Kiểm tra:** server `yarn lint` đạt, `yarn test` 67/67 đạt (thêm 5 test: khách chỉ thấy dự án của mình và không lộ ngân sách, chi phí, ghi chú, tên thợ; đổi id sang dự án khách khác thì 404; nhân viên và khách còn mật khẩu tạm bị chặn; lọc ảnh đúng QĐ-18; Trưởng dự án ẩn được ảnh, thợ thì không). Client `yarn lint`, `yarn build` đạt. Thử bằng Playwright trên CSDL thử: đăng nhập bằng mật khẩu tạm, đổi mật khẩu rồi vào trang tiến độ; iPhone 13 không tràn ngang; khách mở `/dashboard` thì về `/portal`. Chưa xem được ảnh thật vì môi trường thử không có Storage.
- **Chưa làm:** trên Supabase cần chạy migration 009.

## 15/12/2026 · Sửa migration 008 cho Supabase (cột role kiểu ENUM)

- **Làm gì:** migration `008_customer_accounts.sql` đổi `users.role` sang `VARCHAR(20)` trước khi thêm vai trò `CUSTOMER`.
- **Vì sao:** chạy 008 trên Supabase báo lỗi `invalid input value for enum enum_users_role: "CUSTOMER"`. Trên Supabase, cột này là ENUM do Sequelize `sync` tạo từ thời GR2, khác `001_init_schema.sql` (VARCHAR). CSDL thử tạo từ migration nên không gặp. Migration lỗi đã tự hoàn tác, không để lại thay đổi dở.
- **File chính:** `database/migrations/008_customer_accounts.sql`.
- **Nên hiểu:** schema trên Supabase có thể khác file migration ở các bảng cũ: 13 cột khác vẫn là ENUM (ví dụ `notifications.type`, `notifications.reference_type`). Migration sau này thêm giá trị mới cho các cột đó cũng phải đổi kiểu cột trước.
- **Kiểm tra:** chạy 008 trên một CSDL thử dựng cột `role` kiểu ENUM như Supabase: đạt, thêm được tài khoản `CUSTOMER`. Chạy trên CSDL tạo từ migration (cột VARCHAR): không đổi gì.

## 15/12/2026 · Tài khoản khách hàng, đổi mật khẩu, chặn khách khỏi API nội bộ, bỏ Socket.IO

- **Làm gì:**
  - Migration `008_customer_accounts.sql`: thêm vai trò `CUSTOMER` cho `users`, cột `customer_id` (mỗi khách tối đa một tài khoản, QĐ-22) và `must_change_password`.
  - Quản lý (Admin, Manager) tạo tài khoản cho khách trong drawer khách hàng, mục "Tài khoản cổng khách hàng": nhập email, server sinh mật khẩu tạm 10 ký tự (bỏ ký tự dễ nhầm như 0/O, 1/l), chỉ trả một lần, có nút sao chép thông tin đăng nhập để gửi qua Zalo. Cấp lại mật khẩu tạm, khoá và mở khoá tài khoản. API `POST/PATCH /customers/:id/account`, `POST /customers/:id/account/reset-password`.
  - `POST /auth/change-password` cho mọi vai trò (trước đây chưa có): kiểm mật khẩu hiện tại, mật khẩu mới 8–72 ký tự, xong thì bỏ cờ phải đổi và trả token mới. Trang Tài khoản có thêm mục "Đổi mật khẩu".
  - `authMiddleware` nay chặn `CUSTOMER` với mọi API nội bộ (403). Hai middleware mới: `anyRoleAuth` (hồ sơ, đăng xuất, đổi mật khẩu, thông báo) và `customerAuth` (cổng khách hàng, chặn khi còn mật khẩu tạm). Không thêm được tài khoản khách làm thành viên dự án; danh sách người dùng không hiện tài khoản khách; Admin không sửa tài khoản khách ở trang Người dùng.
  - Bỏ Socket.IO khỏi server (QĐ-07): xoá `config/socket.js`, các đoạn phát sự kiện trong service và thư viện `socket.io`. Client không dùng socket từ trước; số thông báo chưa đọc nay hỏi lại mỗi 60 giây và lấy `unreadCount` từ server (trước đây đếm trên trang 20 thông báo đầu nên có thể sai).
- **Vì sao:** bước 2 kế hoạch phân hệ 2 (cổng khách hàng). Khách phải đăng nhập được nhưng không được thấy dữ liệu nội bộ (ngân sách, tên thợ, bản nháp).
- **File chính:** `database/migrations/008_customer_accounts.sql`, `server/src/middleware/auth.js`, `server/src/services/auth.service.js`, `server/src/services/customer.service.js`, `server/tests/api/customer-accounts.test.js`, `client/src/features/customers/components/CustomerAccount.jsx`, `client/src/features/account/components/ChangePasswordForm.jsx`.
- **Nên hiểu:**
  - "Chặn mặc định": `authMiddleware` dùng cho mọi route nội bộ nên tự chặn khách; route nội bộ thêm sau này không thể vô tình mở cho khách. Route cho khách phải khai báo rõ bằng `anyRoleAuth` hoặc `customerAuth`.
  - Mật khẩu tạm chỉ lưu dạng băm (bcrypt), server không xem lại được, nên chỉ hiện một lần; quên thì cấp lại.
  - Cờ `mustChangePassword` nằm trong token của khách, nên đổi mật khẩu xong phải cấp token mới.
- **Kiểm tra:** server `yarn lint` đạt, `yarn test` 62/62 đạt (thêm 7 test: tạo tài khoản và đăng nhập bằng mật khẩu tạm, trùng tài khoản/email bị từ chối, BOD không tạo được, cấp lại và khoá, đổi mật khẩu, khách bị 403 ở 12 API nội bộ nhưng xem được hồ sơ và thông báo, không thêm khách làm thành viên). Client `yarn lint` đạt, `yarn build` đạt. Chạy migration 008 trên CSDL thử, mở drawer khách tạo tài khoản bằng Playwright: hiện mật khẩu tạm, trạng thái "Chưa đổi mật khẩu tạm".
- **Chưa làm, cần sinh viên quyết:** trên Supabase cần chạy `yarn db:migrate --allow-protected` để có migration 008.

## 15/12/2026 · Tệp tải lên chuyển sang bucket riêng tư, trả URL ký có hạn

- **Làm gì:**
  - Mọi tệp mới (minh chứng, tệp đính kèm công việc, ảnh bằng chứng phát sinh) tải vào bucket riêng tư `housef-private` thay cho bucket công khai `evidences`.
  - CSDL lưu đường dẫn tệp trong bucket thay cho URL công khai. Migration `007_private_files.sql` đổi cột `file_url` thành `file_path` (`task_evidences`, `task_attachments`) và `decision_evidence_url` thành `decision_evidence_path` (`change_orders`), cắt URL cũ còn đường dẫn. Seed đổi theo (đường dẫn `seed/...`, không có tệp thật như trước).
  - Khi trả dữ liệu, server ký URL hạn 1 giờ: chi tiết công việc (minh chứng, đính kèm) và phiếu phát sinh. Ký nhiều tệp trong một lần gọi Storage (`createSignedUrls`). Tên trường trả về vẫn là `fileUrl`, `decisionEvidenceUrl` nên giao diện không phải sửa.
  - Ảnh bằng chứng phát sinh chỉ trả cho người xem được tiền (Admin, BOD, Trưởng/Phó); thợ, giám sát, thiết kế không nhận (ảnh tin nhắn thường có giá và số điện thoại của khách).
  - Script `yarn storage:migrate --yes` (`server/scripts/storage.js`): tạo bucket riêng tư nếu chưa có (giới hạn 10 MB, chỉ loại tệp cho phép), chép các tệp CSDL đang trỏ tới từ bucket cũ sang, không xoá gì.
- **Vì sao:** QĐ-06 chốt ngày 15/12: ảnh nhà khách và ảnh tin nhắn Zalo là dữ liệu cá nhân, URL công khai không thu hồi được. Làm trước khi dựng cổng khách hàng.
- **File chính:** `server/src/services/storage.service.js` (`uploadFile`, `removeFile`, `signPaths`, `withSignedUrls`), `database/migrations/007_private_files.sql`, `server/scripts/storage.js`, `server/src/services/task.service.js`, `evidence.service.js`, `attachment.service.js`, `change-order.service.js`, `server/tests/api/private-files.test.js`.
- **Nên hiểu:**
  - URL ký (signed URL) là URL có chữ ký và hạn dùng do server tạo bằng khoá service role; hết hạn thì vô dụng, nên lộ ra cũng chỉ trong 1 giờ. Bucket riêng tư không có URL công khai.
  - CSDL lưu đường dẫn chứ không lưu URL ký, vì URL ký hết hạn; mỗi lần đọc thì ký lại.
- **Chưa làm, cần sinh viên quyết:** trên Supabase, sinh viên tự chạy theo thứ tự: `yarn db:migrate --allow-protected` (gồm cả migration 004–006 nếu chưa chạy, xem QĐ-03), rồi `yarn storage:migrate --yes`, mở ứng dụng kiểm tra ảnh hiện được, sau đó mới xoá bucket `evidences` trên dashboard. Agent không chạy lệnh nào trên Supabase. Chưa thử với Supabase thật (môi trường thử không có Storage).
- **Kiểm tra:** server `yarn lint` đạt, `yarn test` 55/55 đạt (thêm 2 test: tải minh chứng lưu đường dẫn và trả URL ký 1 giờ; ảnh bằng chứng phát sinh chỉ Trưởng dự án nhận, thợ không nhận; Storage được thay bằng bản giả). Chạy migration 007 trên CSDL thử: URL dạng `.../storage/v1/object/public/evidences/tasks/3/...jpg` thành `tasks/3/...jpg`. `db reset` với seed mới đạt (27 minh chứng mẫu).

## 15/12/2026 · Dọn lại thư mục docs

- **Làm gì:** thêm `docs/README.md` (mục lục và quy ước đặt tên, chỗ để tài liệu). Chuyển tài liệu GR2 còn giá trị tham khảo vào `docs/gr2/`, đổi tên sang kebab-case tiếng Việt không dấu; ảnh vào `docs/gr2/hinh/` (bỏ mã project Supabase khỏi tên ảnh schema). Xoá 5 file hết dùng: kế hoạch và theo dõi tiến độ GR2 (`task_management.md`, `task_diagram.md`, `diagram_implementation_plan.md`), `ui_style_guide.md` (token cũ đã gỡ, thay bằng `DESIGN.md`), `database_design.html` (trùng nội dung `.md`). `AGENTS.md` và `README.md` trỏ tới mục lục mới.
- **Vì sao:** sinh viên thấy `docs/` lộn xộn: tài liệu đang dùng lẫn với đặc tả GR2 đã cũ, tên file không thống nhất, có hướng dẫn UI cũ dễ làm agent làm sai.
- **File chính:** `docs/README.md`, `docs/gr2/`, `AGENTS.md`.
- **Nên hiểu:** file đã xoá vẫn lấy lại được từ git, ví dụ `git show gr2-final:docs/ui_style_guide.md`; tách tài liệu "đang dùng" với "lưu trữ" để người mới và agent không đọc nhầm bản cũ.
- **Kiểm tra:** chỉ sửa tài liệu, không đổi code nên không chạy lint/test; đã tìm trong repo, không còn chỗ nào trỏ tới tên file cũ ngoài tài liệu lưu trữ.

## 15/12/2026 · Sổ việc chờ sinh viên quyết định

- **Làm gì:** thêm `docs/viec-cho-quyet-dinh.md`, gom 17 việc đang chờ sinh viên quyết (từ các mục "Chưa làm, cần sinh viên quyết" trong nhật ký này và các trao đổi khi làm GR2, phân hệ 1, triển khai), mỗi việc có bối cảnh, lựa chọn, đề xuất, nguồn, ngày, ưu tiên, trạng thái; kèm bảng các việc đã quyết. `AGENTS.md` mục 1 thêm file này vào danh sách phải đọc, mẫu nhật ký nhắc ghi việc chờ quyết vào đó.
- **Vì sao:** sinh viên muốn có một chỗ chung để xem lại việc chưa quyết; trước đây các việc này rải rác trong nhật ký và các phiên trò chuyện, người hay agent khác không thấy.
- **File chính:** `docs/viec-cho-quyet-dinh.md`, `AGENTS.md`.
- **Nên hiểu:** tách "việc agent được tự làm" với "việc chỉ chủ dự án được quyết" (đổi hành vi, dữ liệu thật, hạ tầng) và ghi lại lý do quyết định là một phần của quản lý dự án.
- **Chưa làm, cần sinh viên quyết:** xem 5 việc "Trước demo" trong file mới (QĐ-01 đến QĐ-05).
- **Kiểm tra:** chỉ sửa tài liệu, không đổi code nên không chạy lint/test.

## 14/12/2026 · Trang Hợp đồng và dữ liệu mẫu hợp đồng, phát sinh

- **Làm gì:**
  - API `GET /api/v1/contracts` (phân trang, tìm theo số hợp đồng hoặc tên dự án, lọc trạng thái). Admin, BOD thấy mọi hợp đồng; người khác chỉ thấy hợp đồng của dự án mình là Trưởng/Phó (vì danh sách có tiền). Mỗi dòng có tổng dự toán (cho hợp đồng nháp) và số phiếu đang chờ khách, tính bằng truy vấn con trong cùng một câu SQL.
  - Trang "Hợp đồng" trong nhóm menu "Hợp đồng & tài chính": số hợp đồng, dự án, khách hàng, trạng thái, nhãn "n phiếu chờ khách", ngày ký, phát sinh đã duyệt, giá trị hiện tại. Bấm một dòng mở tab Hợp đồng của dự án. Trên điện thoại hiện dạng thẻ.
  - Seed `080_contracts.sql`: 4 hợp đồng mẫu. Biệt thự Thảo Điền đã ký, có PS-01 đã duyệt (thêm tủ giày, giảm trần), PS-02 chờ khách, PS-03 khách từ chối; Vinhomes Grand Park đã ký; Showroom Milano đã ký, có PS-01 nháp; TechCorp hợp đồng nháp. Có cả nhật ký hoạt động để lịch sử duyệt không trống.
- **Vì sao:** hoàn tất phân hệ 1 theo kế hoạch: quản lý cần một chỗ xem mọi hợp đồng và phiếu đang chờ khách; demo cần dữ liệu sẵn.
- **File chính:** `server/src/services/contract.service.js` (`listContracts`), `server/src/routes/contract.routes.js`, `client/src/features/contracts/pages/ContractsList.jsx`, `client/src/app/layouts/nav-items.js`, `database/seeds/080_contracts.sql`.
- **Nên hiểu:**
  - Lọc theo quyền nằm ở câu truy vấn (`where.projectId IN (dự án mình quản lý)`), nên đổi tham số trên URL cũng không thấy hợp đồng dự án khác.
  - Seed tìm dự án theo tên, người dùng theo email, và tính giá trị hợp đồng bằng `SUM(amount)` giống server, nên số liệu mẫu luôn khớp với dự toán.
- **Chưa làm, cần sinh viên quyết:** CSDL Supabase dev/demo đã có dữ liệu nên không chạy được `db:seed`; muốn có hợp đồng mẫu ở đó thì nhập tay qua giao diện hoặc chạy riêng file 080 bằng SQL editor (cần sinh viên tự quyết, mình không chạy).
- **Kiểm tra:** server `yarn lint` đạt, `yarn test` 53/53 đạt (thêm test danh sách hợp đồng: Trưởng dự án chỉ thấy của mình, BOD thấy tất cả, thợ không thấy gì, tìm và lọc đúng). Client `yarn lint`, `yarn build` đạt. `db reset` trên CSDL thử: 4 hợp đồng, giá trị Thảo Điền 139.572.500 → 149.802.500 sau PS-01. Chụp màn hình trang Hợp đồng trên máy tính và iPhone 13 (không tràn ngang), bấm dòng mở đúng tab Hợp đồng.

## 14/12/2026 · In phiếu phát sinh ra PDF phía server

- **Làm gì:**
  - API mới `GET /api/v1/change-orders/:id/pdf` trả về tệp PDF phiếu phát sinh (A4): thông tin dự án, khách hàng, hợp đồng; lý do; bảng dòng phát sinh có tổng và dòng "Bằng chữ"; giá trị hợp đồng trước/sau phiếu (phiếu đã duyệt lấy từ lưu vết lúc duyệt, phiếu đang chờ thì tính "nếu khách duyệt"); ý kiến của khách (ghi rõ "ghi nhận thay khách" khi quản lý ghi nhận); ô ký hai bên. Không có dòng VAT (quyết định 14/12).
  - Thêm thư viện `pdfmake` 0.3 (dùng font Roboto kèm theo, đủ dấu tiếng Việt). `services/pdf.service.js` cấu hình font, chặn pdfmake tải URL hay đọc file ngoài thư mục font. Hàm `utils/money-words.js` đọc số tiền bằng chữ.
  - Chỉ ai xem được tiền của dự án (Admin, BOD, Trưởng/Phó dự án) mới in được; thợ và người ngoài dự án nhận 403.
  - Trong panel chi tiết phiếu có nút "Tải phiếu PDF".
- **Vì sao:** phiếu phát sinh cần bản in để khách ký giấy, nhất là khi quản lý ghi nhận thay khách; phạm vi ĐATN yêu cầu xuất PDF phía server.
- **File chính:** `server/src/services/change-order-pdf.service.js`, `server/src/services/pdf.service.js`, `server/src/utils/money-words.js`, `server/tests/api/change-order-pdf.test.js`, `server/tests/unit/money-words.test.js`, `client/src/features/contracts/components/ChangeOrderDrawer.jsx`.
- **Nên hiểu:**
  - pdfmake mô tả tài liệu bằng một object JSON (`content`, `table`, `columns`, `styles`); server dựng object đó từ dữ liệu rồi pdfmake vẽ ra PDF. Tiền định dạng bằng `BigInt` để không qua số thực.
  - pdfmake chỉ được nạp lúc in lần đầu (`import()` động) vì Jest trên Node 22 không nạp được fontkit (ES module) mà pdfmake dùng. Test PDF thay hàm `renderPdf` bằng hàm giả và kiểm tra nội dung object tài liệu (tổng tiền, bằng chữ, giá trị trước/sau, không có VAT).
- **Chưa làm, cần sinh viên quyết:** tên công ty trên đầu phiếu đang để "HouseF", chưa có địa chỉ, mã số thuế của bên thi công; nếu cần thì thêm cấu hình thông tin công ty. Việc vẽ PDF thật chưa có test tự động (đã kiểm bằng tay).
- **Kiểm tra:** server `yarn lint` đạt, `yarn test` 52/52 đạt (thêm 2 test PDF, 10 test đọc số bằng chữ); `yarn audit` trước và sau khi thêm pdfmake đều 65 cảnh báo cũ (từ exceljs, jest, nodemon), pdfmake không thêm cảnh báo nào. Client `yarn lint` và `yarn build` đạt. Tải PDF thật từ server dev, mở ra xem đúng dấu tiếng Việt; thợ tải bị 403.

## 14/12/2026 · Giao diện phiếu phát sinh trong tab Hợp đồng

- **Làm gì:**
  - Hợp đồng đã ký có thêm mục "Phát sinh": bảng phiếu (mã, nội dung, trạng thái, ngày lập, tổng phiếu) có phân trang, nút "Lập phiếu phát sinh" cho Trưởng/Phó dự án.
  - Panel lập/sửa phiếu nháp: mỗi dòng chọn hạng mục có sẵn trong dự toán (để tăng/giảm khối lượng, khối lượng âm là cắt giảm) hoặc "Hạng mục mới"; tạm tính tổng ngay khi nhập.
  - Panel chi tiết phiếu (`?changeOrder=id`): bảng dòng, quyết định của khách, link bằng chứng, lịch sử duyệt. Nút theo trạng thái: nháp có "Sửa phiếu", "Hủy phiếu", "Gửi khách duyệt"; chờ khách có "Ghi nhận khách duyệt", "Ghi nhận khách từ chối" (bắt buộc ghi khách trả lời bằng cách nào, ảnh bằng chứng không bắt buộc), "Hủy phiếu".
  - Dòng dự toán đến từ phiếu có nhãn mã phiếu (PS-01). Server bỏ ghi chú tự sinh "Theo phiếu PS-xx" vì đã có `change_order_id` và nhãn.
  - Thợ, giám sát, thiết kế xem được phiếu nhưng không thấy cột tiền và không có nút thao tác.
- **Vì sao:** bước tiếp theo của phân hệ 1 theo kế hoạch đã duyệt; quyết định 14/12 cho Trưởng/Phó dự án ghi nhận thay khách.
- **File chính:** `client/src/features/contracts/components/ChangeOrderSection.jsx`, `ChangeOrderDrawer.jsx`, `ChangeOrderForm.jsx`, `api/changeOrderApi.js`, `hooks/useChangeOrders.js`, `ContractPanel.jsx`.
- **Nên hiểu:**
  - Quyền hiển thị nút và cột tiền lấy từ `permissions` server trả về cùng hợp đồng, nên giao diện không tự đoán quyền; server vẫn kiểm tra lại mọi thao tác.
  - Sau mỗi thao tác trên phiếu, client làm mới cả danh sách phiếu và hợp đồng (`invalidateQueries`), vì duyệt phiếu làm đổi giá trị hợp đồng và thêm dòng dự toán.
- **Chưa làm, cần sinh viên quyết:** chưa thử tải ảnh bằng chứng với Supabase thật (môi trường thử không có Storage); PDF phiếu phát sinh và trang danh sách hợp đồng làm ở bước sau.
- **Kiểm tra:** client `yarn lint` (0 lỗi, 0 cảnh báo) và `yarn build` đạt; server `yarn lint` đạt, `yarn test` 40/40 đạt. Chạy thử bằng Playwright trên dữ liệu mẫu: lập PS-01 (thêm tủ giày 2,4 md, giảm 2 m² trần), gửi khách, ghi nhận khách duyệt; giá trị hợp đồng tăng 10.230.000 ₫, hai dòng xuất hiện trong dự toán với nhãn PS-01; thợ không thấy tiền; iPhone 13 không tràn ngang.

## 14/12/2026 · Phiếu phát sinh: CSDL, API, ghi nhận thay khách, test

- **Làm gì:**
  - Migration `006_change_orders.sql`: bảng `change_orders` (mã PS-01, PS-02… theo hợp đồng, tiêu đề, lý do, trạng thái, tổng tiền, ai gửi, ai quyết, quyết bằng cách nào, ghi chú, ảnh bằng chứng) và `change_order_items` (dòng phát sinh, khối lượng được âm để ghi cắt giảm, thành tiền là cột tự tính). `boq_items` thêm `change_order_id` để đánh dấu dòng đến từ phiếu nào; dòng từ phiếu được phép âm, dự toán gốc vẫn phải dương.
  - Luồng: Nháp → Chờ khách duyệt → Đã duyệt hoặc Từ chối; Nháp và Chờ khách duyệt huỷ được. Chỉ lập phiếu khi hợp đồng đã ký. Phiếu nháp sửa được (thay cả bảng dòng), gửi rồi thì khoá.
  - Ghi nhận thay khách (quyết định 14/12): LEAD hoặc DEPUTY bấm duyệt/từ chối, bắt buộc ghi chú khách trả lời bằng cách nào, có thể kèm một ảnh hoặc bản scan (`multipart`, trường `evidence`). Phiếu lưu `decision_via = ON_BEHALF` để phân biệt với lúc khách tự bấm ở phân hệ 2.
  - Duyệt phiếu chạy trong một transaction, khoá dòng hợp đồng và phiếu: thêm các dòng phiếu vào `boq_items`, cộng tổng phiếu vào `contracts.current_value` bằng một câu `UPDATE … RETURNING`, rồi ghi hai dòng nhật ký: `APPROVE` của phiếu và `VALUE_CHANGE` của hợp đồng (giá trị cũ, giá trị mới, mã phiếu).
  - API: `GET/POST /contracts/:id/change-orders` (danh sách phân trang), `GET/PATCH /change-orders/:id` (chi tiết kèm dòng và lịch sử duyệt lấy từ `activity_logs`), `POST /change-orders/:id/{submit,cancel,approve,reject}`. Người không có quyền xem tiền nhận phiếu không có tổng tiền, đơn giá, thành tiền, và lịch sử không có phần chi tiết.
  - API hợp đồng trả thêm mã phiếu cho dòng dự toán đến từ phát sinh.
- **Vì sao:** bước 3 của phân hệ 1: "phát sinh được khách duyệt thì giá trị hợp đồng tự cập nhật, có lưu vết".
- **File chính:** `database/migrations/006_change_orders.sql`, `server/src/models/{change-order,change-order-item}.js`, `server/src/services/change-order.service.js`, `server/src/routes/change-order.routes.js`.
- **Nên hiểu:** (1) Máy trạng thái (state machine): mỗi thao tác chỉ hợp lệ ở một số trạng thái, server trả 409 nếu sai. (2) Tính nguyên tử (atomicity): đổi trạng thái phiếu, thêm dòng dự toán và cộng giá trị hợp đồng cùng thành công hoặc cùng huỷ. (3) Lưu vết: `activity_logs` chỉ thêm không sửa, nên lịch sử giá trị hợp đồng (cũ → mới, do phiếu nào) luôn tra lại được.
- **Chưa làm, cần sinh viên quyết:** ảnh bằng chứng lưu vào bucket `evidences` (URL công khai) như minh chứng công việc hiện có; nếu muốn ảnh tin nhắn của khách riêng tư hơn thì cần bucket riêng có URL ký hạn.
- **Kiểm tra:** 40/40 test server đạt (thêm 7 test trong `server/tests/api/change-orders.test.js`: duyệt cập nhật giá trị 15.625.000 → 19.500.000 và ghi lưu vết, từ chối bắt buộc lý do, các bước sai trạng thái bị 409, số PS tăng dần, hợp đồng chưa ký không lập phiếu, chặn dòng trỏ sang hợp đồng khác, thợ không thấy tiền và không duyệt được, Trưởng dự án khác đổi id bị 403); `yarn lint` server đạt. Chưa thử tải ảnh bằng chứng thật vì môi trường test không có Supabase Storage.

---

## 14/12/2026 · Hợp đồng và dự toán: tab Hợp đồng trong chi tiết dự án; ẩn ngân sách với thợ

- **Làm gì:**
  - Chi tiết dự án có thêm tab **Hợp đồng** (`?view=contract`). Chưa có hợp đồng: trạng thái rỗng và nút "Lập hợp đồng" (chỉ Trưởng/Phó dự án, ADMIN). Có hợp đồng: số hợp đồng, trạng thái Nháp/Đã ký; dải số tiền (nháp: tổng dự toán; đã ký: giá trị ký, phát sinh đã duyệt, giá trị hiện tại); bảng dự toán chia theo nhóm, mỗi nhóm có dòng cộng.
  - Thêm/sửa hạng mục bằng panel trượt (`?boqItem=12` hoặc `?boqItem=new` trên URL), có ô nhóm gợi ý tên nhóm đã có, khối lượng nhập kiểu "12,5", thành tiền tạm tính để đối chiếu. Xoá hạng mục, xoá hợp đồng nháp có hộp xác nhận.
  - Nút "Ký hợp đồng 139.572.500 ₫" chỉ hiện với Trưởng dự án hoặc ADMIN, mở hộp xác nhận có ngày ký và nói rõ dự toán sẽ bị khoá. Đã ký thì bảng chỉ còn xem, kèm dòng "Dự toán lúc ký đã khoá…".
  - Thợ, giám sát, thiết kế mở tab Hợp đồng chỉ thấy hạng mục, đơn vị, khối lượng (không có cột tiền, vì API không trả về).
  - Theo cùng quyết định "thợ không thấy giá": API dự án (`GET /projects`, `GET /projects/:id`) không trả `budget`, `actualCost` cho người không có quyền xem tài chính; thẻ "Ngân sách / đã chi" ẩn theo. Trước đây thợ vẫn thấy ngân sách dự án.
- **Vì sao:** giao diện cho bước 2 của phân hệ 1; phần ẩn ngân sách là chỗ còn sót của quy tắc "thợ không thấy giá".
- **File chính:** `client/src/features/contracts/`, `client/src/features/projects/pages/ProjectDetail.jsx`, `server/src/services/project.service.js`.
- **Nên hiểu:** cộng tiền ở giao diện dùng `BigInt` (số nguyên đồng) để không sai số dấu phẩy động; tổng chính thức vẫn do SQL tính. Quyền hiển thị nút lấy từ `permissions` server trả về, nhưng server vẫn kiểm tra lại ở từng API.
- **Kiểm tra:** 33/33 test server đạt (thêm test thợ không nhận `budget`/`actualCost`); lint server, lint và build client đạt; chụp màn hình bằng Playwright với dữ liệu mẫu 8 hạng mục: Trưởng dự án (nháp, hộp ký, panel thêm hạng mục, đã ký), thợ (không có cột tiền), iPhone 13 (không tràn ngang, bảng thành danh sách).

---

## 14/12/2026 · Hợp đồng và dự toán: CSDL, API, test

- **Làm gì:**
  - Migration `005_contracts.sql`: bảng `contracts` (mỗi dự án một hợp đồng còn hiệu lực, số hợp đồng không trùng, trạng thái Nháp/Đã ký, giá trị ký, giá trị hiện tại) và `boq_items` (hạng mục dự toán: nhóm, tên, đơn vị, khối lượng, đơn giá; thành tiền là cột PostgreSQL tự tính `ROUND(quantity × unit_price)`).
  - API: `GET/POST /projects/:projectId/contract`, `PATCH/DELETE /contracts/:id`, `POST /contracts/:id/sign`, `POST /contracts/:id/items`, `PATCH/DELETE /boq-items/:id`.
  - Quy tắc theo quyết định 14/12, kiểm tra ở server: hạng mục chỉ thêm/sửa/xoá khi hợp đồng còn nháp (đã ký thì trả 409 "lập phiếu phát sinh"); ký hợp đồng cần ít nhất một hạng mục, chỉ Trưởng dự án hoặc ADMIN ký; lúc ký, giá trị ký và giá trị hiện tại được tính bằng một câu `UPDATE … SUM(amount)`.
  - Thêm `canViewFinance` và `assertCanManageFinance` vào `utils/project-auth.js`. Người không có quyền xem tiền (SUPERVISOR, DESIGNER, WORKER) nhận hạng mục, đơn vị, khối lượng nhưng response bị bỏ hẳn đơn giá, thành tiền, giá trị hợp đồng. Response kèm `permissions` để giao diện ẩn nút.
- **Vì sao:** bước 2 của phân hệ 1 (kế hoạch đã duyệt 14/12).
- **File chính:** `database/migrations/005_contracts.sql`, `server/src/models/{contract,boq-item}.js`, `server/src/services/contract.service.js`, `server/src/routes/contract.routes.js`, `server/src/utils/project-auth.js`.
- **Nên hiểu:** (1) cột sinh tự động (generated column): thành tiền do CSDL tính nên không thể lệch với khối lượng × đơn giá, và tiền không đi qua số thực JS. (2) Transaction và khoá dòng `SELECT … FOR UPDATE`: thao tác sửa dự toán và thao tác ký cùng khoá dòng hợp đồng, nên không thể thêm hạng mục chen vào đúng lúc đang ký. (3) Phân quyền ở tầng dữ liệu: ẩn giá bằng cách không gửi trường đó, không phải chỉ ẩn trên giao diện.
- **Chưa làm, cần sinh viên quyết:** danh sách hạng mục của một hợp đồng trả về đầy đủ, không phân trang, vì đây là một văn bản (dự toán thường dưới vài trăm dòng).
- **Kiểm tra:** 32/32 test server đạt (thêm 8 test trong `server/tests/api/contracts.test.js`: tính tiền với khối lượng lẻ 12,5 m², khoá sau khi ký, chỉ LEAD ký, thợ không nhận được số tiền nào, BOD chỉ xem, Trưởng dự án khác đổi id bị 403, một dự án một hợp đồng, kiểm tra dữ liệu nhập); `yarn lint` server đạt.

---

## 14/12/2026 · Khách hàng: bảng customers thay cho thông tin khách trong dự án

- **Làm gì:**
  - Migration `004_customers.sql`: thêm bảng `customers` (tên, SĐT, email, địa chỉ, CCCD/MST, ghi chú, xoá mềm), thêm `projects.customer_id`, chuyển dữ liệu `client_name/phone/email` cũ sang (mỗi bộ tên + SĐT + email khác nhau thành một khách) rồi bỏ ba cột đó. Dữ liệu mẫu trong `database/seeds/` đổi theo: mỗi dự án tạo khách tương ứng.
  - API `/customers` (danh sách có tìm kiếm và phân trang, chi tiết kèm dự án của khách, tạo, sửa, xoá). ADMIN, MANAGER sửa được; BOD chỉ xem; STAFF không vào được vì danh sách có CCCD/MST. Không xoá được khách đang có dự án (409).
  - Dự án trả về `customer` (tên, SĐT, email, địa chỉ, không có CCCD/MST). Tạo/sửa dự án nhận `customerId`, chặn khách không tồn tại.
  - Giao diện: trang **Khách hàng** trong nhóm menu "Hợp đồng & tài chính", panel thêm/sửa khách có danh sách dự án của khách. Form dự án thay ba ô tên/SĐT/email bằng ô chọn "Bên ký hợp đồng", có lựa chọn "Thêm khách hàng mới" để nhập nhanh tên, SĐT, email ngay trong form.
- **Vì sao:** bước 1 của phân hệ 1, theo quyết định 14/12 (làm bảng `customers` ngay vì hợp đồng và phiếu phát sinh cần thông tin bên ký, và để dữ liệu chỉ phải chuyển một lần).
- **File chính:** `database/migrations/004_customers.sql`, `server/src/{models/customer.js,services/customer.service.js,routes/customer.routes.js}`, `server/src/services/project.service.js`, `client/src/features/customers/`, `client/src/features/projects/components/ProjectForm.jsx`.
- **Nên hiểu:** chuẩn hoá dữ liệu (tách thực thể khách hàng khỏi dự án để một khách nhiều dự án không bị nhập lặp, sửa một chỗ là đúng mọi nơi); migration chuyển dữ liệu chạy trong một transaction (`BEGIN`/`COMMIT`) nên lỗi giữa chừng thì không mất cột cũ; cùng một khách nhưng mỗi API trả về số trường khác nhau tuỳ người xem (CCCD chỉ quản lý thấy).
- **Chưa làm, cần sinh viên quyết:** (1) Ô chọn khách trong form dự án chỉ tải 100 khách đầu theo tên, đủ cho công ty nhỏ; nhiều hơn thì cần ô tìm kiếm có gợi ý. (2) Chạy `yarn db:migrate` trên Supabase dev: các dự án cũ sẽ được gắn khách tự động, cột `updated_at` của các dự án đó đổi thành lúc chạy migration (do trigger). (3) `GET /projects` có thể đếm tổng sai khi dự án có nhiều trưởng/phó (`findAndCountAll` kèm `include` hasMany mà không có `distinct`, có từ GR2), chưa kiểm tra và chưa sửa vì ngoài phạm vi.
- **Kiểm tra:** 24/24 test server đạt (thêm 6 test trong `server/tests/api/customers.test.js`, có test STAFF bị chặn và thợ không thấy CCCD); lint server, lint và build client đạt; chạy migration trên CSDL Postgres có dữ liệu mẫu bản cũ: 10/10 dự án gắn đúng khách; `db:reset` với seed mới đạt; chụp màn hình trang Khách hàng, panel khách, form dự án ở 1440 px.

---

## 13/12/2026 · Chuyển toàn bộ màn hình sang nền giao diện mới, gỡ token cũ

- **Làm gì:**
  - Tổng quan: một dải số liệu (dự án đang chạy, việc chờ duyệt, quá hạn, đã xong), bảng dự án đang chạy, hoạt động gần đây; câu hoạt động không còn tô màu hay viết hoa.
  - Dự án: danh sách dùng `Table` chung, bộ lọc, trang và sắp xếp lưu trên URL; form tạo/sửa dự án, thành viên dự án chuyển sang `Drawer` (panel trượt từ phải). Chi tiết dự án: phần thông tin dạng lưới, tab Công việc/Tiến độ lưu trên URL, nút sửa/xoá chỉ hiện cho ADMIN/MANAGER (khớp quyền ở server).
  - Công việc: chi tiết công việc, gửi minh chứng (có nút chụp ảnh trên điện thoại), duyệt và chấm điểm đều là `Drawer`; kanban dùng thẻ mới.
  - Người dùng, Nhật ký hoạt động, Báo cáo quản trị: dùng `PageHeader`, `Select`, `Table`, `Pagination`, `ConfirmDialog` chung; bảng KPI nhân viên và bảng tài chính dự án chuyển sang `Table`; gọi API báo cáo gom vào `features/reports/api/reportApi.js`; phần xuất PDF tách ra `utils/export-report-pdf.js`, màu PDF lấy theo token đang dùng.
  - Thêm component `PageHeader`, `ProgressBar`, `Pagination`; xoá component không còn dùng (`Modal`, `StatCard`, `TaskCard`, `FileUpload`, `KpiBarChart`, `ScoreDisplay`, các dòng bảng báo cáo riêng). Gỡ toàn bộ token màu, font và hiệu ứng cũ của GR2 khỏi `index.css`.
- **Vì sao:** sinh viên muốn làm lại toàn bộ frontend theo `DESIGN.md` trước khi làm phân hệ mới, để phân hệ mới chỉ cần ghép component có sẵn.
- **File chính:** `client/src/components/ui/`, `client/src/features/{dashboard,projects,tasks,users,reports}/`, `client/src/index.css`, `client/src/app/router.jsx`.
- **Nên hiểu:** trạng thái lọc, trang, tab lưu trên URL (`useSearchParamState`) nên tải lại trang hay gửi link vẫn giữ nguyên chỗ đang xem. Drawer giữ ngữ cảnh danh sách phía sau, chỉ dùng hộp xác nhận cho thao tác không hoàn tác được (xoá). Mọi màu lấy từ token CSS nên giao diện tối tự đổi theo, kể cả biểu đồ.
- **Chưa làm, cần sinh viên quyết:** (1) `html2canvas-pro` khai báo cần Node ≥ 24, máy dev và CI đang dùng Node 22 nên phải cài với `--ignore-engines`; nếu CI báo lỗi lúc cài thì nâng Node trong CI hoặc khoá phiên bản cũ hơn. (2) Form tạo công việc tải tệp đính kèm vào mục minh chứng (giữ như GR2), nên tách thành tệp đính kèm thật. (3) Sắp xếp ở danh sách dự án, người dùng chỉ sắp trong trang hiện tại vì API chưa hỗ trợ sắp xếp. (4) Biểu đồ Gantt không tự cuộn tới hôm nay khi dữ liệu mẫu nằm xa ngày hiện tại.
- **Kiểm tra:** `yarn lint` (0 lỗi, 0 cảnh báo) và `yarn build` ở client đạt sau mỗi commit; chụp màn hình bằng Playwright ở 1440 px và 375 px, sáng và tối, đo không còn tràn ngang trên điện thoại; thử xuất Excel và PDF ở tab KPI và Tài chính đều tải được tệp.

---

## 13/12/2026 · Khung giao diện mới: sidebar, thanh trên, điều hướng trên điện thoại

- **Làm gì:** Làm lại khung ứng dụng theo `DESIGN.md` mục 5: sidebar 240 px thu gọn còn 64 px (nhớ lựa chọn trong `localStorage`, máy tính bảng mặc định thu gọn), menu chia nhóm (Báo cáo, Quản trị); thanh trên 56 px có đường dẫn trang, ô tìm dự án theo tên (chuyển sang `/projects?search=`), thông báo và menu tài khoản (đổi sáng/tối, đăng xuất). Dưới 768 px ẩn sidebar, thêm thanh dưới đáy 4 mục: Việc của tôi, Dự án, Thông báo, Tài khoản. Thêm trang `/notifications` và `/account` (trang Tài khoản trên điện thoại liệt kê các mục còn lại để không mất chức năng). Bỏ trang "Cài đặt" đang để trống. Làm lại trang đăng nhập, màn hình chờ máy chủ, `Avatar` (chữ cái đầu, không gọi dịch vụ ảnh bên ngoài), thêm `Popover` cho menu xổ. Đưa `DESIGN.md` lên repo.
- **Vì sao:** sinh viên muốn làm lại toàn bộ frontend trước khi làm các phân hệ mới, để phân hệ mới dựng thẳng trên nền mới thay vì làm hai lần.
- **File chính:** `client/src/app/layouts/{AppShell,Sidebar,Topbar,mobile-nav}.jsx`, `client/src/app/layouts/nav-items.js`, `client/src/features/notifications/components/NotificationList.jsx`, `client/src/features/{account,notifications}/pages/`, `client/src/components/ui/{Avatar,Popover}.jsx`.
- **Nên hiểu:** menu khai báo một lần trong `nav-items.js` (kèm vai trò được thấy), sidebar, thanh dưới đáy và trang Tài khoản cùng đọc từ đó. Ẩn mục menu chỉ là giao diện, quyền thật vẫn kiểm ở server.
- **Kiểm tra:** `yarn lint` và `yarn build` ở client đạt; chụp màn hình bằng Playwright ở 1440 px và 375 px, sáng và tối, với server chạy trên Postgres cục bộ có dữ liệu mẫu.

---

## 13/12/2026 · Sửa bộ lọc dự án theo chi nhánh cho MANAGER/BOD

- **Làm gì:** Token đăng nhập và thông tin người dùng (`/auth/login`, `/auth/me`) có thêm `branch`. API `GET /projects` nhận `branch=ALL` (không lọc), `branch=NORTH|CENTRAL|SOUTH` (lọc theo chi nhánh đó); không truyền `branch` thì MANAGER/BOD có chi nhánh chỉ thấy dự án chi nhánh của mình. Trang Danh mục dự án: MANAGER/BOD mở ra thấy sẵn chi nhánh của mình trong ô lọc, chọn "Tất cả chi nhánh" để xem hết. Thêm 3 test trong `server/tests/api/project-branch.test.js`.
- **Vì sao:** code GR2 đã có ý lọc theo chi nhánh, nhưng đọc `user.branch` từ token mà token không chứa trường này, nên bộ lọc không bao giờ chạy. Ô lọc ở client để trống lại ghi "Tất cả chi nhánh", nếu chỉ sửa server thì nhãn sẽ sai, nên client gửi rõ `ALL`.
- **File chính:** `server/src/services/{auth,project}.service.js`, `server/src/routes/project.routes.js`, `client/src/features/projects/pages/ProjectsList.jsx`.
- **Nên hiểu:** payload JWT là dữ liệu chụp lúc đăng nhập: đổi chi nhánh của một người thì họ phải đăng nhập lại mới có hiệu lực. Bộ lọc này là *mặc định hiển thị*, không phải phân quyền: BOD vẫn được chọn xem chi nhánh khác.
- **Kiểm tra:** 18/18 test server đạt, lint server và client đạt, build client đạt.

---

## 11/12/2026 · Bộ quy tắc cho agent (AGENTS.md), nhật ký AI, chốt lint và CI

- **Làm gì:**
  - Thêm `AGENTS.md`: một nguồn quy tắc duy nhất cho mọi agent: bối cảnh và phạm vi ĐATN, trạng thái hiện tại, lệnh, kiến trúc, checklist bảo mật và hiệu năng, danh sách lỗi kiểu AI đã gặp trong repo, quy trình và "định nghĩa xong việc", cách ghi nhật ký. `CLAUDE.md` rút gọn còn phần riêng cho Claude Code và nạp `AGENTS.md` bằng dòng `@AGENTS.md`.
  - Nhật ký này (`docs/nhat-ky-ai.md`) thành bắt buộc: mỗi thay đổi code kèm một mục, commit cùng lúc.
  - ESLint: thêm `prefer-const`, `no-var`, `eqeqeq` cho cả hai bên; server cấm spread `req.body` (gợi ý dùng `validatedBody`); `yarn lint` dừng cả khi có cảnh báo (`--max-warnings 0`).
  - CI chạy thêm `yarn lint` cho client.
  - `.gitignore` chặn `docs/datn/` và `CLAUDE.local.md` để không lỡ đẩy lên GitHub.
- **Vì sao:** quy tắc chỉ nằm trong `CLAUDE.md` thì agent khác (Codex, Cursor) không đọc; quy tắc chỉ viết bằng chữ thì dễ bị bỏ qua, nên những gì kiểm được bằng máy (lint, CI) thì để máy kiểm.
- **File chính:** `AGENTS.md`, `CLAUDE.md`, `client/eslint.config.js`, `server/eslint.config.js`, `.github/workflows/ci.yml`, `.gitignore`, `README.md`.
- **Nên hiểu:** vai trò của linter và CI như "hàng rào" tự động; vì sao giữ một nguồn tài liệu duy nhất (single source of truth).
- **Kiểm tra:** lint client và server đạt với rule mới (0 lỗi, 0 cảnh báo), thử một file vi phạm `...req.body` thì ESLint báo lỗi đúng; 15/15 test server đạt; build client đạt.

---

## 11/12/2026 · Client: tải trang theo nhu cầu (code splitting)

- **Làm gì:** Các trang trong `client/src/app/router.jsx` được nạp bằng `React.lazy` + `Suspense`; `AppShell` bọc `<Outlet />` trong `Suspense` để sidebar và topbar vẫn hiện khi trang con đang tải. Trang Báo cáo chỉ tải `jspdf` và `html2canvas-pro` khi người dùng bấm xuất PDF (`import()` động).
- **Vì sao:** Trước đây toàn bộ ứng dụng nằm trong một file JS 1,7 MB, mở trang đăng nhập cũng phải tải thư viện vẽ biểu đồ và xuất PDF. Nay file chính còn khoảng 400 KB; biểu đồ, Kanban, PDF tách thành file riêng.
- **File chính:** `client/src/app/router.jsx`, `client/src/app/layouts/AppShell.jsx`, `client/src/features/reports/pages/Reports.jsx`.
- **Nên hiểu:** bundle, code splitting, lazy loading; đánh đổi: lần đầu mở một trang có thêm một request nhỏ.
- **Kiểm tra:** lint và build client đạt. Chạy thử toàn hệ thống (server + CSDL Postgres có dữ liệu mẫu + bản build client) bằng trình duyệt tự động: đăng nhập, mở Tổng quan, Dự án, chi tiết dự án, form tạo dự án/công việc/người dùng (mở, đóng, mở lại), Công việc, chi tiết công việc, Báo cáo, Nhật ký: không có lỗi JavaScript. Gọi API bằng tài khoản STAFF: xem được công việc, dự án của mình, bị chặn ở `/reports/kpi`.

---

## 11/12/2026 · Server: log lỗi, kiểm tra biến môi trường, giới hạn đăng nhập, gộp code tải file

- **Làm gì:**
  - `config/env.js` dừng server ngay khi thiếu `DATABASE_URL` hoặc `JWT_SECRET`, và là nơi duy nhất đọc `CLIENT_URL` (dùng chung cho CORS của API và Socket.IO; trước đây Socket.IO chỉ nhận được một origin). Thêm `server/.env.example` liệt kê mọi biến.
  - `error-handler.js`: lỗi 5xx luôn được ghi log (trước đây chỉ log khi `NODE_ENV=development`, nên lỗi trên Render bị nuốt mất). Lỗi multer (file quá lớn) và JSON sai cú pháp trả 400 thay vì 500. Lỗi validate trả kèm `details` (trường nào sai).
  - Giới hạn 20 lần đăng nhập / 15 phút / IP bằng `express-rate-limit`; `trust proxy` để lấy đúng IP người dùng khi chạy sau proxy của Render.
  - Gộp đoạn tải file lên Supabase bị chép lặp ở `evidence.service.js` và `attachment.service.js` vào `storage.service.js`. Phần mở rộng file lấy theo loại file đã kiểm tra, không theo tên file người dùng gửi.
  - Socket.IO chỉ nhận token qua `auth`, không qua query string. Giảm giới hạn body JSON từ 10 MB xuống 1 MB (file đi qua multer).
  - Thêm 3 test trong `server/tests/api/errors.test.js`.
- **Vì sao:** lỗi không có log thì không sửa được; thiếu giới hạn đăng nhập thì dò mật khẩu được; code chép lặp thì sửa một chỗ quên chỗ kia.
- **File chính:** `server/src/config/env.js`, `server/src/app.js`, `server/src/middleware/{error-handler,upload}.js`, `server/src/routes/auth.routes.js`, `server/src/services/storage.service.js`, `server/.env.example`.
- **Nên hiểu:** fail fast khi cấu hình sai; brute-force và rate limiting; vì sao không tin tên file và header do client gửi; nguyên tắc DRY ở mức vừa phải (gộp khi đã lặp thật, không tạo lớp trừu tượng trước).
- **Chưa làm, cần sinh viên quyết:** tài khoản bị khoá vẫn dùng được token cũ đến khi hết hạn (mặc định 1 ngày), vì middleware không tra CSDL. Lọc dự án theo chi nhánh cho MANAGER/BOD trong `getProjects` không chạy vì token không chứa `branch`.
- **Kiểm tra:** 15/15 test server đạt, lint đạt.

---

## 11/12/2026 · Server: chặn gán hàng loạt, kiểm tra quyền theo dự án, bỏ truy vấn N+1

- **Làm gì:**
  - Thêm `validatedBody(req)` (`server/src/middleware/validate.js`): controller chỉ chuyển xuống service các trường đã khai báo trong validator của route, thay cho `req.body`. Áp dụng cho tạo/sửa dự án, công việc, người dùng, đánh giá. Bổ sung vào validator các trường client vẫn gửi (`status` khi tạo thẻ nhanh, `actualCost`, `phone`, `position`...) để hành vi không đổi.
  - Thêm `assertCanViewProject(projectId, user)` trong `utils/project-auth.js`: ADMIN, BOD xem mọi dự án; vai trò khác phải là thành viên. Gọi ở chi tiết dự án, danh sách công việc của dự án, chi tiết công việc, bình luận, đính kèm, minh chứng, burndown. Báo cáo toàn công ty (`/reports/kpi`, `/projects`, `/export`, `/kpi/trend`) chỉ cho ADMIN, MANAGER, BOD.
  - Chuyển logic trang Tổng quan từ controller sang `report.service.js`; đếm task của 5 dự án bằng một truy vấn `GROUP BY` thay vì 2 truy vấn cho mỗi dự án; các phép đếm độc lập chạy song song bằng `Promise.all`. Chi tiết dự án lấy thống kê từ danh sách task đã tải, không đếm lại. Bỏ các khối `try/catch` lặp lại trong `report.controller.js`, để lỗi đi qua `errorHandler` chung.
  - Client: form tạo công việc không gửi `dueDate` rỗng (trước đây server trả 400 khi bỏ trống ngày).
  - Thêm 6 test trong `server/tests/api/project-access.test.js`.
- **Vì sao:** Trước đây `Task.create({ ...req.body })` nhận mọi trường, ví dụ quản lý gửi `projectId` để chuyển công việc sang dự án mình không quản lý, hoặc tự đặt `rejectionCount`. STAFF đổi id trên URL là xem được công việc, bình luận của dự án khác (lỗi IDOR). Trang Tổng quan chạy 10 truy vấn đếm cho 5 dự án.
- **File chính:** `server/src/middleware/validate.js`, `server/src/utils/project-auth.js`, `server/src/services/{task,project,comment,attachment,evidence,report}.service.js`, `server/src/controllers/*.controller.js`, `server/src/routes/{report,user,project,project-tasks,task}.routes.js`.
- **Nên hiểu:** mass assignment và cách chặn bằng danh sách trắng (whitelist); IDOR (Insecure Direct Object Reference) và vì sao phải kiểm tra quyền theo *dữ liệu*, không chỉ theo vai trò; truy vấn N+1 và cách gộp bằng `GROUP BY`. Khi thêm vai trò CUSTOMER, quyền của khách sẽ đặt cùng chỗ trong `project-auth.js`.
- **Kiểm tra:** 12/12 test server đạt (4 test mới thất bại trên code cũ, đạt sau khi sửa), lint server và client đạt.

---

## 11/12/2026 · Vá lỗ hổng thư viện, bỏ thư viện không dùng

- **Làm gì:** Chạy `yarn upgrade` để nâng các thư viện lên bản vá mới nhất *trong cùng khoảng phiên bản* đã khai báo ở `package.json` (không đổi phiên bản chính). Giữ nguyên `html2canvas-pro` vì bản mới đòi Node 24. Bỏ `uuid` và `strip-comments` ở server (thay `uuid` bằng `crypto.randomUUID()` có sẵn của Node), bỏ `@supabase/supabase-js` và file `src/lib/supabase.js` ở client (không nơi nào import). Bản `eslint-plugin-react-hooks` mới bắt thêm lỗi `setState` trong `useEffect` ở `TaskDetail`: chuyển sang nạp form khi bấm "Chỉnh sửa".
- **Vì sao:** `yarn audit` báo client 113 và server 279 cảnh báo (axios, react-router, express, multer, socket.io...). Sau khi nâng: client 0, server còn 1 high và một số moderate, đều nằm trong công cụ test (jest) hoặc phần đọc file zip của `exceljs` mà server không dùng (server chỉ *ghi* file Excel), nên chấp nhận.
- **File chính:** `client/yarn.lock`, `server/yarn.lock`, hai `package.json`, `server/src/services/{attachment,evidence}.service.js`, `client/src/features/tasks/pages/TaskDetail.jsx`.
- **Nên hiểu:** khác nhau giữa `^1.15.0` (nhận bản vá và tính năng phụ) và nâng phiên bản chính; lock file giữ đúng phiên bản cho mọi máy; vì sao ít thư viện hơn thì ít bề mặt tấn công hơn.
- **Kiểm tra:** lint client và server đạt, build client đạt, 6/6 test server đạt.

---

## 11/12/2026 · Sửa lỗi lint client (hook gọi có điều kiện, code thừa)

- **Làm gì:** 5 component modal/form (`ProjectForm`, `ProjectMembersModal`, `TaskForm`, `EvidenceUploadModal`, `UserForm`) trước đây `return null` khi đóng *trước* khi gọi hook. Tách mỗi cái thành vỏ ngoài (kiểm tra `isOpen`) và phần nội dung (`...Content`) chứa toàn bộ hook. Form khởi tạo state thẳng từ props thay vì dùng `useEffect` để chép props vào state. Bỏ `useMemo` vô tác dụng trong `ProjectMembersModal`. Xoá biến, import không dùng; bọc `case` có khai báo biến trong `{}`; sửa `__dirname` trong `vite.config.js` (ESM không có biến này).
- **Vì sao:** React yêu cầu hook được gọi đúng thứ tự ở mọi lần render. Gọi hook sau một `return` sớm làm React báo lỗi "Rendered more/fewer hooks than during the previous render" khi mở/đóng modal. Đây là lỗi kinh điển của code sinh tự động.
- **File chính:** `client/src/features/**/components/*Form.jsx`, `*Modal.jsx`, `vite.config.js`.
- **Nên hiểu:** Rules of Hooks; vì sao unmount phần nội dung khi đóng giúp state tự reset; `useMemo` chỉ có ích khi dependency ổn định giữa các lần render.
- **Kiểm tra:** `yarn lint` client từ 46 lỗi/cảnh báo xuống 0, `yarn build` đạt.
