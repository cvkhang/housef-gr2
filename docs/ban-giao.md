# Bàn giao giữa các phiên làm việc

Agent mới đọc file này thay vì đọc lại lịch sử chat. Cập nhật khi xong một phân hệ hoặc khi trạng thái môi trường đổi. Chi tiết từng thay đổi ở `nhat-ky-ai.md`.

Cập nhật ngày 16/12/2026, sau khi chạy diễn tập phần 6.

## Đã xong

- **Phân hệ 1** (hợp đồng, dự toán, phát sinh, PDF phiếu phát sinh): xem nhật ký 14/12.
- **Phân hệ 2** (cổng khách hàng, phần duyệt):
  - Tệp riêng tư: bucket `housef-private`, CSDL lưu đường dẫn, API trả URL ký 1 giờ (`server/src/services/storage.service.js`).
  - Tài khoản khách: `users.role = CUSTOMER` + `customer_id`, mật khẩu tạm phải đổi. Ba middleware: `authMiddleware` (chặn CUSTOMER), `anyRoleAuth`, `customerAuth` (cho `/portal`).
  - Cổng `/portal` (client `features/portal/`, API `/api/v1/portal`, quyền `assertCustomerOwnsProject`, khách khác nhận 404): Tiến độ, Cần duyệt (phiếu phát sinh, bản thiết kế), Ảnh công trình, Tài khoản.
  - Bản thiết kế theo phiên bản: `designs`, `design_versions` (`server/src/services/design.service.js`, tab Thiết kế trong chi tiết dự án).
  - Không có Socket.IO; thông báo hỏi lại mỗi 60 giây. Quản lý gửi link cho khách qua Zalo bằng nút "Sao chép link".
- **Phân hệ 3** (nghiệm thu, thanh toán, công nợ):
  - Trong chi tiết dự án, tab **Nghiệm thu** có phiếu, lịch thanh toán và ghi thu. Phiếu chọn từ công việc đã hoàn thành. Khách xác nhận hoặc yêu cầu xử lý lại tại **Cần duyệt**, sau đó có thể tải biên bản PDF.
  - Cổng có trang **Thanh toán** và tổng hợp **Còn phải thu**, **Đến hạn chưa thu**. Hợp đồng dùng tổng tỷ lệ 100%, phần phát sinh và sai số làm tròn vào đợt quyết toán. Khoản giữ lại đến hạn theo ngày hết hạn bảo hành nhập trong lịch.
  - Lịch có thể thay thế trước lần ghi thu đầu tiên. Mỗi lần ghi thu có mã yêu cầu để xử lý gửi lại và được lưu riêng với người ghi nhận. Nhật ký tài chính áp dụng quyền theo dự án.
- **Phân hệ 4** (vật tư):
  - Tab **Vật tư** trong chi tiết dự án. Thợ hoặc giám sát gửi đề xuất cho hạng mục dương của hợp đồng đã ký, có thể tải một ảnh riêng tư. Trưởng hoặc Phó dự án duyệt, từ chối và điều chỉnh giá sau khi mua.
  - Mỗi lần điều chỉnh lưu giá trước, giá sau và lý do. API của thợ và giám sát giới hạn theo người đề xuất, ẩn số tiền và ghi chú điều chỉnh. Khách hàng bị chặn truy cập phân hệ.
  - Chi phí dự án lấy từ các phiếu đã duyệt qua `project_material_costs`. Cột `projects.actual_cost` cũ chỉ còn để tương thích với seed GR2. Chi tiết hạng mục, báo cáo và Excel lấy chi phí từ phiếu vật tư.
- **Phân hệ 5** (bảo hành):
  - Trưởng hoặc Phó dự án mở bảo hành bằng một phiếu nghiệm thu đã được khách xác nhận. Khách gửi yêu cầu kèm một ảnh trên cổng và theo dõi trạng thái. Quản lý đối chiếu thời hạn trong hợp đồng khi tiếp nhận.
  - Quản lý giao một công việc sửa chữa cho thợ của dự án hoặc từ chối kèm lý do. Công việc dùng luồng nộp minh chứng và duyệt hiện có. Khi hủy việc, phiếu quay về chờ tiếp nhận để giao lại. Khi duyệt hoàn thành, phiếu hiện **Đã xử lý** trên cổng.
  - Ảnh khách gửi có URL ký. Minh chứng sửa chữa và công việc bảo hành được theo dõi trong hồ sơ nội bộ. Ngày đến hạn khoản giữ lại lấy từ lịch thanh toán theo quy tắc phân hệ 3.
- Kiểm thử server đạt 87 bài, gồm phân quyền khách hàng, giao bảo hành đồng thời, hủy để giao lại và duyệt theo vai trò trong dự án.
- **Phần 6** (CI và chạy thử bản triển khai): CI #61 xanh trên `1313ba8`. Dự án diễn tập Căn hộ B2 chạy từ hợp đồng đến yêu cầu bảo hành **Đã xử lý** trên Vercel và Render với Supabase demo. Kết quả và dữ liệu mô phỏng ghi ở [kịch bản diễn tập](datn/kich-ban-dien-tap.md).

## Còn lại trong phạm vi

- Đối chiếu SHA bản production trên dashboard Vercel và Render khi có phiên đăng nhập. Các luồng vận hành của bản public đã kiểm.
- Việc chờ quyết: xem `viec-cho-quyet-dinh.md` (QĐ-01, 04, 05, 08–14, 16, 17, 25).

## Môi trường

- **Supabase** (dùng chung dev và demo): đã sao lưu dữ liệu và chạy migration 001–015. Không chạy `db:seed`/`db:reset`. Migration 015 tạo bảng bảo hành có RLS, mốc bàn giao và liên kết với công việc.
- **Dữ liệu demo trên Supabase** (QĐ-02): dự án "Biệt thự Thảo Điền" có hợp đồng HĐ-2026/012, 3 phiếu phát sinh (PS-02 chờ khách), 2 bản thiết kế (phối cảnh phòng khách chờ khách), tài khoản khách `hoang.nguyen@gmail.com`; mật khẩu chỉ lưu trên máy sinh viên. Bản thiết kế mẫu chưa có tệp thật. Supabase không có `designer1@`, `manager2@` như seed; `manager1@` trên Supabase là BOD.
- **Storage:** 25/53 tệp cũ đã chép sang `housef-private`; 28 tệp còn lại vốn không tồn tại (URL seed). Bucket cũ `evidences` giữ đến sau demo 24/12 (sinh viên chốt 15/12), sau đó hỏi lại rồi mới xoá.
- **Máy sinh viên:** repo ở `D:\STUDY\HUST\Subject\DATN\housef`. Việc cần Supabase thật (migrate, storage) chạy ở đó; sao lưu trước mỗi lần vào `D:\STUDY\HUST\Subject\DATN\backup-supabase\`.
- **Render/Vercel:** đã thử luồng demo trên bản public, kiểm tra đăng nhập, ảnh riêng tư và hai PDF. GitHub báo deployment Vercel của `1313ba8` thành công. Dashboard yêu cầu đăng nhập để xem SHA đang phục vụ production.

## Lưu ý khi viết migration

- Migration thêm giá trị cho cột trạng thái: đổi/sửa CHECK theo tên mặc định của PostgreSQL (`<bảng>_<cột>_check`), như 010, 012.
- Thử migration trên CSDL trống (`db:migrate` + `db:seed`) trước khi push.
- Seed tìm dự án theo tên, người dùng theo email; không dùng id.

## Tiết kiệm token cho agent

- Đọc `nhat-ky-ai.md` chỉ phần đầu (3 mục mới nhất), không đọc cả file.
- `DESIGN.md` chỉ đọc khi sửa giao diện; `docs/gr2/` không cần đọc.
- Mỗi phân hệ làm trong một thread mới, bắt đầu bằng file này.
