# Tài liệu dự án HouseF

Mục lục thư mục `docs/`. Ai thêm, đổi tên hay xoá tài liệu thì sửa file này cùng lúc.

## Tài liệu đang dùng

| File | Nội dung | Ai cập nhật |
|---|---|---|
| [ban-giao.md](ban-giao.md) | Trạng thái hiện tại, môi trường, việc còn lại; agent mới đọc file này trước | Agent, khi xong một phân hệ |
| [nhat-ky-ai.md](nhat-ky-ai.md) | Nhật ký mọi thay đổi do AI làm, mới nhất ở trên | Agent, sau mỗi thay đổi code |
| [viec-cho-quyet-dinh.md](viec-cho-quyet-dinh.md) | Việc đang chờ sinh viên quyết và các việc đã quyết | Agent thêm việc; sinh viên chốt |

Tài liệu nằm ngoài `docs/`:

- `PRODUCT.md`: sản phẩm, người dùng, phạm vi.
- `DESIGN.md`: thiết kế giao diện (màu, chữ, component). Mọi thay đổi giao diện theo file này.
- `AGENTS.md`: quy tắc cho mọi agent và người viết code. `CLAUDE.md` nạp lại file này.
- `database/`: migration và seed SQL; đây là nguồn đúng về schema hiện tại.

## Tài liệu đồ án: `datn/`

Nằm trong repo, agent trên máy hay trên cloud đều đọc thẳng từ đây. Không ghi thông tin cá nhân vào các file này; thông tin đó để ở `CLAUDE.local.md` (chỉ có trên máy sinh viên).

| File | Nội dung |
|---|---|
| [datn/phieu-giao-nhiem-vu.md](datn/phieu-giao-nhiem-vu.md) | Phạm vi chính thức của đồ án |
| [datn/ke-hoach.md](datn/ke-hoach.md) | Đánh giá hiện trạng và kế hoạch theo tuần |
| [datn/quyet-dinh.md](datn/quyet-dinh.md) | Các quyết định đã chốt và lý do |
| [datn/ui-guidelines.md](datn/ui-guidelines.md) | Nguyên tắc UI, các mẫu "AI slop" cần tránh |
| [datn/review-16-12.md](datn/review-16-12.md) | Rà soát phân hệ 2–5 ngày 16/12 và các ca kiểm thử cần bổ sung |
| [datn/kich-ban-dien-tap.md](datn/kich-ban-dien-tap.md) | Kết quả CI, xác minh bản triển khai và các bước demo từ hợp đồng đến bảo hành |

## Lưu trữ GR2: `gr2/`

Tài liệu của học phần GR2 (tháng 4–6/2026), giữ lại để tham khảo khi viết quyển. **Đã cũ**: không dùng làm quy tắc hay nguồn schema; không sửa nội dung.

| File | Nội dung | Còn đúng tới đâu |
|---|---|---|
| [gr2/dac-ta-he-thong.md](gr2/dac-ta-he-thong.md) | Đặc tả hệ thống GR2 v3.0 (tiếng Anh) | Vai trò, luồng công việc GR2 còn đúng; chưa có hợp đồng, khách hàng |
| [gr2/nhan-xet-dac-ta.md](gr2/nhan-xet-dac-ta.md) | Nhận xét bản đặc tả ban đầu (15/04/2026) | Lịch sử |
| [gr2/thiet-ke-csdl.md](gr2/thiet-ke-csdl.md), [.pdf](gr2/thiet-ke-csdl.pdf) | Mục 3.3 thiết kế CSDL: ERD, bảng | Thiếu các bảng của ĐATN (`customers`, `contracts`...) |
| [gr2/nhan-xet-csdl.md](gr2/nhan-xet-csdl.md) | Nhận xét CSDL v4.0 | Lịch sử |
| [gr2/phan-tich-bieu-do.md](gr2/phan-tich-bieu-do.md) | Phân tích biểu đồ báo cáo theo góc nhìn MIS | Đã làm phần lớn ở GR2 |
| [gr2/kiem-thu-thu-cong.md](gr2/kiem-thu-thu-cong.md) | Kế hoạch kiểm thử thủ công toàn hệ thống GR2 | Dùng lại được cho phần GR2 |
| `gr2/hinh/` | ERD, lược đồ quan hệ, schema Supabase, sơ đồ IFD (`ifd/so-do-ifd.drawio` là file gốc) | Theo GR2 |

Các file GR2 đã bỏ vì hết dùng (kế hoạch, theo dõi tiến độ GR2, hướng dẫn UI cũ đã thay bằng `DESIGN.md`, bản HTML trùng với `thiet-ke-csdl.md`) vẫn xem được ở tag `gr2-final`: `git show gr2-final:docs/<tên file cũ>`.

## Quy ước

- Tài liệu viết tiếng Việt. Tên file kebab-case, tiếng Việt không dấu (`thiet-ke-csdl.md`).
- Tài liệu đang dùng đặt ở gốc `docs/`; ảnh đặt trong thư mục `hinh/` cạnh tài liệu dùng nó.
- Không tạo file "để sau dùng", bản nháp hay bản xuất trùng (HTML, PDF) của một file `.md`, trừ bản đã nộp.
- Không ghi thông tin cá nhân, mật khẩu, khoá hay mã project Supabase vào `docs/` (thư mục này lên GitHub).
- Tài liệu hết dùng thì xoá (git vẫn giữ lịch sử) và ghi lại trong mục lục này, không để nằm lẫn với tài liệu đang dùng.
