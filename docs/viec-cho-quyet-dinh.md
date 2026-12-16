# Việc chờ sinh viên quyết định

Sổ chung cho mọi người và mọi agent làm trong repo: những việc chỉ sinh viên được quyết (đổi hành vi, đổi phạm vi, đụng tới dữ liệu thật hay hạ tầng) nhưng chưa quyết. Agent **không tự làm** các việc ở đây; chỉ làm khi sinh viên đã chốt và mục đã chuyển sang "Đã quyết".

Cập nhật lần cuối ngày 16/12/2026. Hiện không có việc chờ.

## Cách dùng

- **Thêm việc:** khi gặp việc cần sinh viên quyết, agent thêm một dòng vào bảng và một mục chi tiết, mã tiếp theo (đã dùng tới `QĐ-25`). Mục "Chưa làm, cần sinh viên quyết" trong `docs/nhat-ky-ai.md` vẫn ghi như cũ, nhưng phải có mặt ở đây.
- **Khi đã quyết:** điền dòng "Đã chốt" (ngày, lựa chọn, ai chốt), đổi trạng thái thành `Đã quyết`, rồi chuyển mục xuống phần "Đã quyết". Quyết định ảnh hưởng tới quy tắc nghiệp vụ thì sinh viên ghi thêm vào `docs/datn/quyet-dinh.md`.
- **Trạng thái:** `Chờ quyết` · `Đã quyết` · `Để sau` (đã cân nhắc, cố ý chưa làm trong ĐATN).
- **Ưu tiên:** `Trước demo` (cần trước 24/12/2026) · `Nên làm` · `Thấp`.
- Không ghi thông tin cá nhân, URL có khoá hay mật khẩu vào file này (file lên GitHub).

## Bảng tổng hợp

| Mã | Việc cần quyết | Nhóm | Ngày phát sinh | Ưu tiên | Trạng thái |
|---|---|---|---|---|---|
| — | Không có việc chờ | — | — | — | — |

## Chi tiết các việc đang chờ

Hiện không có việc nào đang chờ.

## Đã quyết

Mới nhất ở trên.

| Ngày chốt | Việc | Quyết định | Nguồn |
|---|---|---|---|
| 16/12/2026 | QĐ-25 · Quyền xem nhật ký tài chính và công việc chéo dự án | **Sửa trước demo.** Đổi bộ lọc nhật ký hoạt động sang danh sách cho phép, mặc định chặn: mỗi loại bản ghi khai báo rõ ai được xem (thành viên dự án, hay người có `canViewFinance`); loại mới mặc định chỉ ADMIN/BOD thấy. Thêm test: MANAGER ngoài dự án không thấy bản ghi hợp đồng, phát sinh, công việc của dự án đó; SUPERVISOR trong dự án không thấy bản ghi có số tiền. Sinh viên chốt | Rà soát code 16/12/2026 (`docs/datn/review-16-12.md`); sinh viên chốt trong chat với Claude trên claude.ai |
| 16/12/2026 | QĐ-01 · Thông tin công ty trên PDF | (b) cấu hình thông tin công ty dùng chung cho mọi PDF (phiếu phát sinh, biên bản nghiệm thu), dữ liệu công ty giả định và ghi rõ là giả định. Làm trước demo. Sinh viên chốt | Rà soát code 16/12/2026 (`docs/datn/review-16-12.md`); sinh viên chốt trong chat với Claude trên claude.ai |
| 16/12/2026 | QĐ-04 · Nâng Node lên 24 | (c) giữ Node 22 đến sau buổi bảo vệ, không đổi môi trường sát ngày demo. Sinh viên chốt | Rà soát code 16/12/2026 (`docs/datn/review-16-12.md`); sinh viên chốt trong chat với Claude trên claude.ai |
| 16/12/2026 | QĐ-05, QĐ-12 · Cấu hình triển khai trong repo, xử lý `SIGTERM` | (a) viết `render.yaml`, `engines.node` khoá ở Node 22, mục "Triển khai" trong README; thêm xử lý `SIGTERM` cùng lúc. Sinh viên chốt | Rà soát code 16/12/2026 (`docs/datn/review-16-12.md`); sinh viên chốt trong chat với Claude trên claude.ai |
| 16/12/2026 | QĐ-08 · Chặn deploy khi CI đỏ | (a) bật chờ CI đạt rồi mới deploy trên Render và Vercel (sinh viên tự bật trên dashboard). Sinh viên chốt | Rà soát code 16/12/2026 (`docs/datn/review-16-12.md`); sinh viên chốt trong chat với Claude trên claude.ai |
| 16/12/2026 | QĐ-09 · Tự chạy migration khi deploy | (b) chạy tay sau khi kiểm `db:status`, ghi lệnh trong README. Sinh viên chốt | Rà soát code 16/12/2026 (`docs/datn/review-16-12.md`); sinh viên chốt trong chat với Claude trên claude.ai |
| 16/12/2026 | QĐ-10 · Đếm tổng sai ở danh sách dự án | (a) viết test tái hiện rồi sửa (`distinct: true`). Sinh viên chốt | Rà soát code 16/12/2026 (`docs/datn/review-16-12.md`); sinh viên chốt trong chat với Claude trên claude.ai |
| 16/12/2026 | QĐ-11 · Màu lớp phủ và nút `danger` | (a) giữ lựa chọn hiện tại và ghi vào DESIGN.md. Sinh viên chốt | Rà soát code 16/12/2026 (`docs/datn/review-16-12.md`); sinh viên chốt trong chat với Claude trên claude.ai |
| 16/12/2026 | QĐ-13, QĐ-14, QĐ-16, QĐ-17 · Dự toán không phân trang, ô chọn 100 khách, sắp xếp phía server, Gantt cuộn tới hôm nay | Giữ nguyên như đề xuất (QĐ-13 ghi lý do trong quyển). Sinh viên chốt | Rà soát code 16/12/2026 (`docs/datn/review-16-12.md`); sinh viên chốt trong chat với Claude trên claude.ai |
| 15/12/2026 | QĐ-03 · Chạy migration trên Supabase | Sinh viên giao agent tự chạy mọi việc Supabase (sao lưu trước mỗi lần). Đã chạy migration 001–012 | Thread phân hệ 2, 15/12/2026 |
| 15/12/2026 | QĐ-24 · Giới hạn dung lượng tệp bản thiết kế | Giữ 10 MB (`uploadDrawing` và giới hạn bucket `housef-private`). Đổi thì sửa cả hai chỗ. Sinh viên chốt | Thread phân hệ 2, 15/12/2026 |
| 15/12/2026 | QĐ-02 · Dữ liệu mẫu trên Supabase cho bản demo | Nạp hợp đồng, phiếu phát sinh, bản thiết kế và tài khoản khách mẫu cho dự án "Biệt thự Thảo Điền" bằng nhân viên đang có trên Supabase; mật khẩu khách ngẫu nhiên. Sinh viên chốt | Thread phân hệ 2, 15/12/2026 |
| 15/12/2026 | QĐ-06 · Ảnh bằng chứng và mọi tệp tải lên: URL công khai hay bucket riêng | Bucket riêng, trả URL ký có hạn (khoảng 1 giờ) thay cho URL công khai, áp dụng cho mọi tệp (minh chứng, đính kèm, bằng chứng phát sinh, bản thiết kế). CSDL lưu đường dẫn tệp thay cho URL; `storage.service.js` tạo URL ký bằng `createSignedUrls` (ký nhiều tệp một lần); migration đổi URL cũ thành đường dẫn. Làm trước khi dựng cổng khách hàng; nếu quá căng thì sau demo 24/12 nhưng phải xong trước khi nộp quyển. Sinh viên chốt (khác đề xuất ban đầu) | Chat với Claude trên claude.ai, 15/12/2026; `docs/datn/quyet-dinh.md` mục 15/12 |
| 15/12/2026 | QĐ-07, QĐ-23 · Realtime Socket.IO và cách báo cho khách | Bỏ Socket.IO khỏi server. Thông báo dùng bảng hiện có, không realtime; số thông báo chưa đọc tự cập nhật mỗi 60 giây bằng `refetchInterval` của React Query (cả nội bộ và cổng). Thêm nút "Sao chép link" trên phiếu phát sinh và bản thiết kế để quản lý gửi khách qua Zalo (không có dịch vụ email). Sinh viên chốt | Chat với Claude trên claude.ai, 15/12/2026; `docs/datn/quyet-dinh.md` mục 15/12 |
| 15/12/2026 | QĐ-18 · Ảnh nào khách được xem trên cổng | Tự động: chỉ ảnh (jpg, png), không PDF, của minh chứng thuộc công việc đã duyệt, chỉ vòng nộp được duyệt. Mỗi ảnh có nút "Ẩn khỏi khách", mặc định hiện. Sinh viên chốt | Chat với Claude trên claude.ai, 15/12/2026; `docs/datn/quyet-dinh.md` mục 15/12 |
| 15/12/2026 | QĐ-15, QĐ-19 · Tệp đính kèm lúc tạo công việc | Tách: tệp đính kèm lúc tạo công việc lưu vào `task_attachments`, không vào minh chứng. Dữ liệu cũ không phân biệt được thì để nguyên (dữ liệu dev). Sinh viên chốt | Chat với Claude trên claude.ai, 15/12/2026; `docs/datn/quyet-dinh.md` mục 15/12 |
| 15/12/2026 | QĐ-20 · Cách tổ chức bản thiết kế | Hai bảng `designs` (một bản vẽ, ví dụ "Phòng khách") và `design_versions` (v1, v2… đánh số theo từng bản vẽ). Trạng thái theo phiên bản: chờ duyệt, đã duyệt, yêu cầu sửa (bắt buộc ghi ý kiến). Chỉ phiên bản mới nhất được duyệt; đã duyệt thì khoá, muốn sửa thì tải phiên bản mới. Xem lại giới hạn 10 MB cho tệp bản vẽ. Sinh viên chốt | Chat với Claude trên claude.ai, 15/12/2026; `docs/datn/quyet-dinh.md` mục 15/12 |
| 15/12/2026 | QĐ-21 · Ghi nhận thay khách khi duyệt thiết kế | Có, giống phiếu phát sinh: Trưởng/Phó ghi nhận thay, bắt buộc ghi khách đồng ý bằng cách nào, bằng chứng tuỳ chọn, lịch sử ghi rõ "ghi nhận thay khách". Sinh viên chốt | Chat với Claude trên claude.ai, 15/12/2026; `docs/datn/quyet-dinh.md` mục 15/12 |
| 15/12/2026 | QĐ-22 · Mỗi khách có mấy tài khoản | Một tài khoản cho mỗi khách hàng; khách có nhiều dự án thì chọn dự án trong cổng. Sinh viên chốt | Chat với Claude trên claude.ai, 15/12/2026; `docs/datn/quyet-dinh.md` mục 15/12 |
| 14/12/2026 | Ai ghi nhận khách duyệt phát sinh khi chưa có cổng khách hàng | Trưởng và Phó dự án ghi nhận thay khách, bắt buộc ghi khách trả lời bằng cách nào, ảnh bằng chứng tuỳ chọn | Thread phân hệ 1; `docs/datn/quyet-dinh.md` mục 14/12 |
| 13/12/2026 | Tài khoản bị khoá vẫn dùng token cũ đến khi hết hạn (1 ngày) | Giữ nguyên | Thread "Dọn tech debt và đặt chuẩn code" |
| 13/12/2026 | Bộ lọc dự án theo chi nhánh cho MANAGER/BOD không chạy | Sửa (commit `40ea89e`) | Thread "Dọn tech debt và đặt chuẩn code" |
| 13/12/2026 | Đưa DESIGN.md lên repo | Đồng ý | Thread "Làm lại nền frontend" |
| 11/12/2026 | Token trùng tên, font trang cũ, sửa `Reports.jsx` và `router.jsx` | Làm theo đề xuất cả 3 điểm | Thread "Làm lại token và component UI" |
| 11/12/2026 | Quy trình push | Xong mỗi bước (lint/test đạt) thì push thẳng `master`, không force push | AGENTS.md mục 10 |
