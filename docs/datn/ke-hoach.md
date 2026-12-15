# HouseF ĐATN – Đánh giá hiện trạng và kế hoạch hoàn thiện

Lập ngày 01/12/2026. Bản gốc trên claude.ai, chép vào repo ngày 11/12/2026.

> **Cập nhật 11/12/2026:** đã tạo repo `DATN/housef` từ `cvkhang/housef-gr2`, gắn tag `gr2-final` cho bản nộp GR2, thêm `.env` vào `.gitignore` (commit `2cc8735`). Chưa có code cho phân hệ nào. Hôm nay đang ở giữa tuần 2 của kế hoạch. Chưa xác nhận: đã mail thầy chưa, Render/Supabase đã khôi phục chưa (hỏi sinh viên).

## Tóm tắt

Cả 5 phân hệ mới ghi trong phiếu giao nhiệm vụ đều chưa có dòng code nào. Code hiện tại vẫn là bản GR2 (commit cuối 12/06/2026). Từ nay đến hạn nộp quyển còn 6 tuần, và chỉ còn khoảng 4 tuần là đến hạn thầy xác nhận cho bảo vệ.

| Mốc | Hạn | Còn lại tính từ 01/12 |
| --- | --- | --- |
| Thầy xác nhận đồng ý cho bảo vệ trên QLĐT | 27/12/2026 | \~4 tuần |
| Nộp quyển (bản mềm lên QLĐT) | 17h00 12/01/2027 | \~6 tuần |
| Bảo vệ tốt nghiệp | 25–31/01/2027 | \~8 tuần |

Kết luận:

- Phần nền của GR2 khá chắc: phân quyền theo từng dự án, luồng trạng thái nhiệm vụ, minh chứng, thông báo thời gian thực. Các phân hệ mới chỉ cần gắn thêm vào, không phải làm lại.
- Làm đủ cả 5 phân hệ trong 4 tuần là rất căng. Kế hoạch dưới đây xếp thứ tự ưu tiên: 3 phân hệ lõi trước (hợp đồng – dự toán – phát sinh, cổng khách hàng, nghiệm thu – thanh toán), rồi vật tư và bảo hành ở mức tối giản.
- Muốn có gì cho thầy xem trước 27/12 thì phải làm từ tuần này, 35–40 giờ mỗi tuần, chứ không phải 12 tiết/tuần như phiếu ghi.
- Redesign UI làm song song: dựng bộ token và component trước, trang mới làm luôn bằng giao diện mới, trang cũ chuyển sau.

## Hiện trạng: HouseF (GR2) đã có gì

HouseF hiện chỉ quản lý công việc nội bộ trong giai đoạn thi công, gồm khoảng 70 file client và 60 file server. Mình đánh giá dựa trên code trong folder `GR2/final-report/housef-original`.

| Phân hệ | Đã có | Dùng lại cho ĐATN |
| --- | --- | --- |
| Tài khoản, phân quyền | JWT, 4 vai trò hệ thống (ADMIN, MANAGER, STAFF, BOD) và 5 vai trò trong dự án (LEAD, DEPUTY, SUPERVISOR, DESIGNER, WORKER) qua `project-auth.js` | Thêm vai trò Khách hàng, dùng lại cơ chế kiểm tra quyền theo dự án |
| Dự án, thành viên | CRUD dự án, Gantt, thêm thành viên; dự án chỉ có 2 trường tiền là `budget` và `actualCost` | Gắn hợp đồng, hạng mục, đợt thanh toán vào dự án |
| Nhiệm vụ | Luồng TODO → IN\_PROGRESS → PENDING\_REVIEW → DONE, Kanban kéo thả, bình luận, đính kèm | Bảo hành tạo nhiệm vụ cho thợ; nghiệm thu gắn với nhiệm vụ đã DONE |
| Minh chứng, duyệt | Upload ảnh/PDF lên Supabase Storage, chấm điểm 0–100 | Ảnh minh chứng đã duyệt hiển thị trên cổng khách hàng |
| KPI, báo cáo | Dashboard, trang báo cáo với burndown, waterfall ngân sách, radar KPI | Thêm số liệu công nợ, chi phí thực tế so với dự toán |
| Thông báo, nhật ký | Socket.IO, bảng thông báo và nhật ký hoạt động | Thông báo khách khi có phát sinh hoặc nghiệm thu cần duyệt |
| Triển khai | Vercel (client) + Render (server) + Supabase | Dùng tiếp |

Hôm nay mình mở housef.vercel.app thì trang dừng ở màn hình "Đang khởi động máy chủ" hơn 2 phút. Có thể dịch vụ trên Render hoặc project Supabase gói miễn phí đã bị tạm dừng do lâu không dùng. Mình không kiểm tra trực tiếp được từ phía mình, nên bạn cần tự mở dashboard Render và Supabase để xem.

## Phần chưa hoàn thiện so với phiếu giao nhiệm vụ

Theo phiếu, đến tuần 13 (hiện tại) lẽ ra phải xong khảo sát, thiết kế và phần lớn phần code. Thực tế chưa có nội dung nào được làm. Điểm khối lượng công việc được chấm bằng cách so với chính phiếu này.

| Nội dung trong phiếu | Tuần theo phiếu | Hiện trạng | Còn thiếu |
| --- | --- | --- | --- |
| 1. Khảo sát nghiệp vụ, thu biểu mẫu thật | 1–3 | Chưa có | Biểu mẫu dự toán, phiếu phát sinh, biên bản nghiệm thu; so sánh MISA AMIS, Base, Procore, Buildertrend |
| 2. Tìm hiểu công nghệ | 2–4 | Một phần từ GR2 | Sinh PDF phía server, Jest/Supertest, GitHub Actions |
| 3. Phân tích thiết kế | 3–7 | Chưa có | Use case vai trò Khách hàng; CSDL cho khoảng 9 bảng mới; luồng trạng thái phát sinh, nghiệm thu, thanh toán, vật tư, bảo hành |
| 4a. Hợp đồng, hạng mục, dự toán, phát sinh | 6–14 | Chưa có | Toàn bộ |
| 4b. Cổng khách hàng, duyệt thiết kế theo phiên bản | 6–14 | Chưa có | Toàn bộ; chưa có vai trò CUSTOMER |
| 4c. Nghiệm thu, thanh toán theo đợt, công nợ, biên bản PDF | 6–14 | Chưa có | Toàn bộ |
| 4d. Vật tư, bảo hành | 6–14 | Chưa có | Toàn bộ |
| 4e. Triển khai | 6–14 | Bản GR2 đang không phản hồi | Khôi phục Render/Supabase, triển khai bản mới |
| 5. Kiểm thử tự động, chạy thử người dùng thật | 12–17 | 0 file test, chưa có CI | Test API và phân quyền khách hàng; chạy thử, lấy phản hồi |
| Quyển đồ án, slide | 12–17 | Chưa có | Toàn bộ; có thể tận dụng khung LaTeX và chương 1–2 của GR2 |

Các bảng CSDL cần thêm: `customers` (hoặc thêm vai trò CUSTOMER vào `users`), `contracts`, `boq_items` (hạng mục dự toán), `change_orders` (kèm dòng chi tiết), `design_versions`, `acceptances`, `payment_milestones`, `material_requests`, `warranty_requests`.

## Nợ kỹ thuật cần dọn trong code GR2

Code GR2 không có lỗi nào chặn việc làm tiếp. Dưới đây là những chỗ nên dọn trước khi thêm phân hệ mới, vì hội đồng có thể mở mã nguồn ra xem.

| Vấn đề | Chỗ cụ thể | Việc cần làm | Thời gian |
| --- | --- | --- | --- |
| Không có kiểm thử tự động | 0 file test, server không cài Jest | Cài Jest + Supertest, tạo CSDL test riêng | 0,5 ngày để dựng khung |
| File trùng, không còn dùng | `lib/api-client.js` trùng `lib/apiClient.js`, `stores/auth-store.js` trùng `stores/useAuthStore.js` (không file nào import) | Xóa bản thừa | 15 phút |
| Script lặt vặt trong server | 8 script tạm trong `server/src/scripts` (`fix_seeds`, `query_pm`, `seed_techcorp`…) và 3 script trong `server/scripts` | Gộp lại thành một lệnh seed duy nhất | 1 giờ |
| Trang Cài đặt để trống | Route `/settings` chỉ hiện chữ "Settings (In Development)" | Bỏ menu đi, hoặc làm trang đổi mật khẩu/hồ sơ | 1–2 giờ |
| File component quá dài | `TaskDetail.jsx` 754 dòng, `Reports.jsx` 534 dòng | Tách nhỏ khi redesign các trang này | Tính vào redesign |
| Giao diện điện thoại yếu | Cả client chỉ có \~39 dòng dùng class responsive (`sm:`/`md:`), sidebar cố định | Làm lại theo hướng ưu tiên điện thoại cho thợ và khách hàng | Tính vào redesign |
| `.gitignore` chưa chặn `.env` | Chỉ có `.env.local`; may là trong lịch sử git chưa commit `.env` nào | Thêm dòng `.env` trước khi push repo mới | 1 phút |
| Link trong báo cáo GR2 lệch với repo thật | Báo cáo ghi sai link, repo thật là `cvkhang/housef-gr2` | Dùng đúng link trong quyển ĐATN | — |

## Kế hoạch theo tuần đến bảo vệ

Phần code phải xong trong 4 tuần đầu để thầy có bản chạy được xem trước 27/12. Hai tuần sau dành cho kiểm thử, redesign trang cũ và hoàn thiện quyển.

| Giai đoạn | Thời gian | Nội dung |
| --- | --- | --- |
| Tuần 1 | 01–06/12 | Khởi động, thiết kế CSDL, chốt UI |
| Tuần 2 | 07–13/12 | Hợp đồng, hạng mục, dự toán, phát sinh |
| Tuần 3 | 14–20/12 | Cổng khách hàng, nghiệm thu, thanh toán |
| Tuần 4 | 21–26/12 | Vật tư, bảo hành (tối giản), triển khai |
| Mốc | 24/12 | Demo cho thầy |
| **Mốc** | **27/12** | **Thầy xác nhận cho bảo vệ** |
| Tuần 5 | 28/12–03/01 | Kiểm thử, CI, redesign trang cũ, chạy thử |
| Song song | 01/12–12/01 | Viết quyển |
| **Mốc** | **12/01, 17h00** | **Nộp quyển** |
| Chuẩn bị | 13–24/01 | Slide, tập thuyết trình |
| Bảo vệ | 25–31/01 | Bảo vệ |

Thứ tự các phân hệ đi theo luồng tiền của dự án: hợp đồng → phát sinh → nghiệm thu → thanh toán. Nếu bị trễ, phần cắt trước là tuần 4 (vật tư, bảo hành).

### Tuần 1 (01–06/12): khởi động và thiết kế

Việc cụ thể nằm trong danh sách ở mục cuối. Kết quả cần có cuối tuần: sơ đồ CSDL mới, sơ đồ trạng thái, repo mới đã dọn và bộ component giao diện mới.

### Tuần 2 (07–13/12): hợp đồng, hạng mục, dự toán, phát sinh

- [ ] Bảng `contracts`, `boq_items`, `change_orders` cùng API
- [ ] Nhập hạng mục dự toán (khối lượng × đơn giá), tự tính tổng giá trị hợp đồng
- [ ] Phiếu phát sinh: tạo → gửi khách → khách duyệt hoặc từ chối. Duyệt xong thì giá trị hợp đồng tự cập nhật và có lưu vết
- [ ] Viết test API cho luồng phát sinh ngay khi làm xong
- [ ] Quyển: chương 1–2, tận dụng GR2 nhưng viết lại phần bài toán

### Tuần 3 (14–20/12): cổng khách hàng, nghiệm thu, thanh toán

- [ ] Vai trò CUSTOMER chỉ thấy dự án của mình; viết test phân quyền
- [ ] Cổng khách hàng: tiến độ, ảnh minh chứng đã duyệt, duyệt bản thiết kế theo phiên bản, duyệt phát sinh
- [ ] Đợt thanh toán gắn với mốc nghiệm thu: khách xác nhận nghiệm thu, ghi nhận số tiền đã thu, tính công nợ
- [ ] Xuất biên bản nghiệm thu PDF phía server
- [ ] Quyển: chương phân tích thiết kế (use case, CSDL, luồng trạng thái)

### Tuần 4 (21–27/12): vật tư, bảo hành, triển khai, demo

- [ ] Vật tư bản tối giản: thợ đề xuất, quản lý duyệt, cộng vào chi phí thực tế của hạng mục
- [ ] Bảo hành bản tối giản: khách gửi yêu cầu kèm ảnh, quản lý tạo nhiệm vụ cho thợ từ yêu cầu đó
- [ ] Triển khai bản mới lên Vercel, Render, Supabase; nạp dữ liệu mẫu 2–3 dự án trọn vòng
- [ ] Demo cho thầy trước 24/12, để thầy còn thời gian xác nhận trước 27/12

### Tuần 5 (28/12–03/01): kiểm thử, redesign trang cũ, chạy thử

- [ ] Hoàn thiện test Jest + Supertest cho các luồng chính và phân quyền; GitHub Actions chạy test mỗi lần push
- [ ] Redesign trang cũ theo thứ tự ở mục redesign
- [ ] Cho 3–5 người dùng thử theo kịch bản, thu phản hồi bằng phiếu khảo sát ngắn
- [ ] Quyển: chương cài đặt và triển khai

### Tuần 6 (04–12/01): hoàn thiện quyển

- [ ] Chương kiểm thử và đánh giá (số ca test, tỷ lệ đạt, kết quả dùng thử) và chương kết luận
- [ ] Chụp màn hình, soát quy cách theo template của trường
- [ ] Nộp bản mềm lên QLĐT. Nên nộp từ 11/01, đừng để đến 17h00 ngày 12/01

### 13–24/01: chuẩn bị bảo vệ

- [ ] Slide, tập thuyết trình, quay video demo dự phòng, sửa lỗi nhỏ

## Cách lồng redesign UI vào kế hoạch

Không nên dành riêng một đợt để redesign trước khi làm tính năng. Chốt hệ thống thiết kế trong tuần đầu, trang mới làm thẳng bằng giao diện mới, trang cũ chuyển dần sau khi thầy đã xem bản demo. Tổng thời gian cho redesign nên giới hạn trong khoảng 5–6 ngày.

1. **Tuần 1: chốt token và component.** Màu (sáng/tối), cỡ chữ, khoảng cách, bo góc nằm trong `client/src/index.css`. Viết lại các component trong `components/ui` (Button, Input, Table, Modal, Badge, Card, EmptyState, Toast). Vì trang cũ đều dùng các component này, chúng sẽ đổi giao diện theo một phần mà không phải sửa.
2. **Tuần 1: làm lại khung trang.** Sidebar và Topbar cần co giãn được: trên điện thoại đổi thành menu trượt hoặc thanh điều hướng dưới đáy. Khách hàng dùng khung riêng, gọn hơn khung nội bộ.
3. **Tuần 2–4: trang mới làm bằng giao diện mới ngay từ đầu.** Ưu tiên thiết kế cho điện thoại ở 2 nhóm: cổng khách hàng, và các màn thợ dùng ở công trường (nhiệm vụ, tải minh chứng, đề xuất vật tư).
4. **Tuần 5: chuyển trang cũ theo thứ tự.** Đăng nhập → Chi tiết dự án → Chi tiết nhiệm vụ (tách nhỏ file 754 dòng luôn) → Kanban → Dashboard. Báo cáo, Nhật ký, Người dùng để cuối, hết giờ thì giữ nguyên vì chúng đã dùng component mới.
5. **Chụp màn hình cho quyển sau khi redesign xong,** để không phải chụp lại hai lần.

Lưu ý: file `docs/ui_style_guide.md` đã cũ (ghi màu chính `#e1c299`, trong khi `index.css` đang dùng `#c89f59`). Khi chốt hệ thống thiết kế mới thì viết lại file này, vì nội dung của nó cũng dùng được cho mục thiết kế giao diện trong quyển.

## Rủi ro và việc cần làm ngay tuần này

Rủi ro lớn nhất là thầy không xác nhận cho bảo vệ trước 27/12 vì chưa thấy tiến độ. Vì vậy việc đầu tiên là báo thật hiện trạng cho thầy, kèm kế hoạch này.

| Rủi ro | Hậu quả | Cách xử lý |
| --- | --- | --- |
| Thầy không thấy tiến độ trước 27/12 | Không được bảo vệ đợt này | Mail thầy tuần này, báo cáo tiến độ mỗi tuần, demo bản chạy được trước 24/12. Hỏi thầy luôn phương án nếu không kịp |
| Làm ít hơn những gì phiếu ghi | Điểm khối lượng bị xếp mức Yếu | Giữ đủ 5 phân hệ, nhưng vật tư và bảo hành làm bản tối giản có luồng chạy trọn. Xin ý kiến thầy về mức độ này |
| Không có công ty thật để khảo sát và chạy thử | Phần khảo sát và đánh giá yếu, dễ bị hỏi | Tuần 1 hỏi người quen ở công ty nội thất. Nếu không có, dùng biểu mẫu công khai, cho 3–5 người đóng vai dùng thử, và ghi rõ hạn chế trong quyển |
| Server miễn phí ngủ hoặc bị tạm dừng | Demo hỏng trước thầy hoặc hội đồng | Kiểm tra Render/Supabase ngay. Trước mỗi buổi demo thì đánh thức server sớm, chuẩn bị sẵn video demo dự phòng |
| Redesign ngốn thời gian | Chậm các phân hệ chính | Giới hạn trong 5–6 ngày, trang cũ không kịp chuyển thì giữ nguyên |
| Viết quyển dồn vào cuối | Quyển sơ sài, sai quy cách | Viết song song từ tuần 1: thiết kế xong phần nào thì viết chương đó luôn |

Phần AI đã bàn trước đó không nằm trong kế hoạch này. Chỉ làm nếu tuần 4 đã xong đủ 5 phân hệ, còn không thì đưa vào mục hướng phát triển.

Việc tuần này (01–07/12):

- [ ] Mở dashboard Render và Supabase, khôi phục bản GR2 đang chạy
- [ ] Mail thầy hướng dẫn: báo thật hiện trạng, gửi kế hoạch, xin ý kiến về mức tối giản của vật tư và bảo hành, xin lịch gặp
- [ ] Hỏi ít nhất 2 người quen ở công ty nội thất, xin biểu mẫu dự toán, phiếu phát sinh, biên bản nghiệm thu
- [ ] Tạo repo mới cho ĐATN từ bản GR2, sửa `.gitignore`, dọn file trùng và script thừa
- [ ] Thiết kế CSDL cho các bảng mới và luồng trạng thái phát sinh, nghiệm thu, thanh toán
- [ ] Chốt token và component giao diện mới
