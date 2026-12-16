# Kịch bản diễn tập HouseF

Chạy ngày 16/12/2026 trên bản web Vercel, API Render và Supabase demo. Mọi dữ liệu trong kịch bản đều là dữ liệu mô phỏng.

## Bản chạy và dữ liệu

- Kịch bản Căn hộ B2 đã chạy xong trong lần diễn tập đầu. Bản dữ liệu đang dùng cho buổi demo có ID mới ở mục bên dưới.
- [CI #61](https://github.com/cvkhang/housef-gr2/actions/runs/49581106924) xanh trên `1313ba8`. Job `client` cài từ lockfile, lint và build. Job `server-test` cài từ lockfile, lint và test trên PostgreSQL 17.
- Khi đối chiếu dashboard, domain `housef.vercel.app` trỏ tới deployment **Production · Current** của `0e628b0`. Commit này chỉ cập nhật tài liệu sau lần chạy thử. Trình duyệt tải bản public, đăng nhập và gọi đúng API Render trên desktop và ở kích thước iPhone 13, gồm mở trực tiếp và tải lại đường dẫn sâu. [Deployment Vercel](https://vercel.com/cvkhangs-projects/housef/61b5HXEMbxrSGWzJvtKnY38K5R8t) · [CI của commit bàn giao](https://github.com/cvkhang/housef-gr2/actions/runs/49787708684)
- Render hiển thị `1313ba8` là commit triển khai thành công gần nhất. API health trả HTTP 200 và Phó dự án mang vai trò hệ thống `STAFF` duyệt được bảo hành trên bản chạy. [Deployment Render](https://dashboard.render.com/web/srv-d7ghvi0sfn5c738ouepg/deploys/dep-dcgm3abtqb8s73b39njg) · [API health](https://housef.onrender.com/api/v1/health)
- Supabase demo có migration đến `015_warranty.sql`. Đã sao lưu 23 bảng trước khi tạo dữ liệu diễn tập. Kiểm tra tải ảnh qua URL ký và hai PDF sinh trên Render.

## Dữ liệu cho demo 24/12

- [Căn hộ A8](https://housef.vercel.app/projects/29) đang thi công. Hợp đồng `HD-DEMO-A8-2412` đã ký với bốn hạng mục, tổng 100 triệu đồng. Bản vẽ mặt đứng bếp và phiếu phát sinh đèn LED 10 triệu đồng chờ khách duyệt. Thợ đã bắt đầu việc lắp tủ bếp và còn một việc kiểm tra điện chưa bắt đầu.
- [Căn hộ B2](https://housef.vercel.app/projects/28) dùng để mở kết quả đã có. Hợp đồng 110 triệu đồng, đã thu 30 triệu đồng, vật tư 2,5 triệu đồng. [Phiếu bảo hành đã xử lý](https://housef.vercel.app/portal/p/28/warranty?warranty=5).
- Database dùng chung đã được thay toàn bộ dữ liệu ứng dụng bằng hai dự án mô phỏng với ID mới, bảy tài khoản mới và 15 migration đã ghi nhận. Tài khoản lưu cục bộ trong `%LOCALAPPDATA%\HouseF\demo-2026-12-24\tai-khoan.clixml`, dùng được từ tài khoản Windows đã tạo tệp. Tài khoản và đường dẫn cũ cần được thay khi diễn lại.

## Diễn lại từ đầu

Tạo một dự án diễn tập mới nếu muốn thao tác từ đầu. Dự án đã chạy xong dùng để kiểm tra từng màn và đối chiếu kết quả.

Tài khoản và tệp ảnh mẫu lưu cục bộ trong `%LOCALAPPDATA%\HouseF\dien-tap-2026-12-15`. Tệp `tai-khoan.clixml` mã hóa theo tài khoản Windows đã tạo. Các khóa trong tệp là `lead` (Trưởng dự án), `worker` (thợ), `buyer` (khách của dự án), `deputy` (Phó dự án có vai trò hệ thống `STAFF`) và `outsider` (khách dùng kiểm tra phân quyền). Các ảnh đầu vào là `mat-dung.png`, `thi-cong.png` và `ban-le.png`.

| Bước | Thao tác | Kết quả cần thấy |
| --- | --- | --- |
| 1. Hợp đồng | Trưởng dự án gắn khách mẫu, thêm thợ và Phó dự án, rồi lập dự toán 10 mét dài tủ bếp × 10 triệu đồng/mét trong tab **Hợp đồng** và ký. | Hợp đồng đã ký, giá trị gốc **100.000.000 ₫**. |
| 2. Thiết kế và phát sinh | Trưởng dự án tải ảnh mặt đứng ở tab **Thiết kế**, gửi phiếu bổ sung đèn dưới tủ 10 triệu đồng. Khách mở **Cần duyệt**, xem tệp, duyệt bản thiết kế và phiếu phát sinh, tải PDF phiếu. | Bản thiết kế và phát sinh đều đã duyệt. Hợp đồng lên **110.000.000 ₫**. |
| 3. Thi công và vật tư | Trưởng dự án giao việc lắp tủ. Thợ bắt đầu, gửi ảnh minh chứng và đề xuất bộ ray, bản lề. Trưởng dự án duyệt minh chứng, duyệt vật tư 2,7 triệu đồng rồi chốt giá mua 2,5 triệu đồng. | Khách thấy ảnh thi công đã duyệt. Quản lý thấy **2.500.000 ₫** chi phí vật tư, thợ xem được trạng thái đề xuất. |
| 4. Nghiệm thu | Trưởng dự án lập phiếu từ công việc lắp tủ đã hoàn thành rồi gửi. Khách xác nhận trên **Cần duyệt** và tải biên bản. | Phiếu đã nghiệm thu và tải được PDF biên bản. |
| 5. Thanh toán | Tạo ba đợt theo tỷ lệ 30%, 65%, 5%. Đợt đặt cọc có ngày đến hạn, đợt quyết toán gắn phiếu nghiệm thu, khoản giữ lại đến hạn theo ngày hết bảo hành. Ghi thu 30 triệu đồng ở đợt đặt cọc. | Đặt cọc **30.000.000 ₫**, quyết toán **75.000.000 ₫**, giữ lại **5.000.000 ₫**. Đã thu **30.000.000 ₫**, còn phải thu **80.000.000 ₫**, đến hạn chưa thu **75.000.000 ₫**. |
| 6. Bảo hành | Trưởng dự án chọn phiếu đã xác nhận làm mốc bàn giao. Khách gửi sự cố cánh tủ kẹt kèm ảnh. Quản lý giao việc, thợ mở việc và gửi minh chứng sửa chữa. Phó dự án duyệt hoàn thành. | Phiếu hiện **Đã xử lý**. Tải lại đường dẫn thẳng đến phiếu vẫn mở đúng nội dung và ảnh. |
| 7. Phân quyền | Đăng nhập bằng khách kiểm tra rồi mở đường dẫn đến thiết kế, thanh toán và phiếu bảo hành của dự án diễn tập. | Cả ba API trả HTTP 404. |

Các kết quả trên đã được kiểm qua API Render. Trên Vercel, trình duyệt đã đăng nhập, đọc công nợ và chi phí vật tư, mở và tải lại phiếu bảo hành ở kích thước iPhone 13. Ảnh và hai PDF tải được lưu cùng kết quả cục bộ.
