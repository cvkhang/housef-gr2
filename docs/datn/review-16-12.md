# Rà soát code sau khi Codex làm xong phân hệ 2–5 (16/12/2026)

Phạm vi: 17 commit từ `f4802e1` tới `4f3e694` (khoảng 8.000 dòng thêm, 166 file), đọc trực tiếp code server, migration và quy ước giao diện. Không chạy lại lint, test, build theo yêu cầu của sinh viên; số liệu kiểm thử lấy từ `docs/nhat-ky-ai.md` (87 bài đạt, CI #61 xanh).

## Kết luận

Chất lượng code tốt, cao hơn mức thường gặp ở đồ án cử nhân. Các quy tắc đã chốt (14/12, 15/12) đều được làm ở server và có test. Vấn đề lớn nhất không nằm ở code mà ở hai chỗ: **một lỗ hổng phân quyền ở nhật ký hoạt động (QĐ-25)** và **khối lượng kỹ thuật nâng cao mà sinh viên phải tự giải thích được khi bảo vệ**.

## Điểm tốt

- Tiền: DECIMAL, cộng trừ bằng SQL, đọc ra dạng chuỗi và `BigInt`, không qua số thực JS. Duyệt phát sinh, ký hợp đồng, ghi thu đều trong transaction có khoá dòng (`FOR UPDATE`).
- Ghi thu có mã yêu cầu (`request_id`) chống ghi hai lần khi bấm lặp; nghiệm thu mang số vòng gửi để khách không xác nhận nhầm nội dung cũ.
- Quyền: `authMiddleware` chặn CUSTOMER khỏi mọi API nội bộ theo mặc định; khách xem dự án người khác nhận 404; `canViewFinance` dùng thống nhất; thợ không nhận trường tiền (có test).
- Tệp riêng tư làm đúng QĐ-06: bucket `housef-private`, CSDL lưu đường dẫn, URL ký 1 giờ, ký nhiều tệp một lần.
- Khoá dự toán sau ký, một hợp đồng mỗi dự án, không tách VAT: đúng quyết định.
- Giao diện mới bám DESIGN.md: không còn cỡ chữ tuỳ ý, mã hex, chữ in hoa, `rounded-xl`, kính mờ hay token cũ trong JSX.
- Mật khẩu tạm của khách sinh bằng `crypto.randomInt`; đổi mật khẩu trả token mới.

## Cần sửa

### 1. [Cao] Nhật ký hoạt động lộ dữ liệu chéo dự án (QĐ-25)

`server/src/services/activity.service.js`: với MANAGER (không phải ADMIN/BOD), điều kiện lọc là **danh sách loại trừ**: mọi loại bản ghi không nằm trong danh sách (`CONTRACT`, `CHANGE_ORDER`, `BOQ_ITEM`, `CUSTOMER`, `PROJECT`, `DESIGN`...) đều hiện cho mọi MANAGER, kể cả dự án họ không tham gia. Bản ghi `CHANGE_ORDER` chứa `totalAmount`, bản ghi `CONTRACT`/`VALUE_CHANGE` chứa giá trị hợp đồng trước và sau. Công việc thường (`TASK` không phải bảo hành) cũng hiện cho mọi MANAGER.

Cách sửa: đổi sang **danh sách cho phép, mặc định chặn**: mỗi loại bản ghi phải khai báo rõ ai được xem (thành viên dự án, hay chỉ người có `canViewFinance`); loại mới thêm sau này mặc định không ai ngoài ADMIN/BOD thấy. Thêm test: MANAGER ngoài dự án không thấy bản ghi hợp đồng, phát sinh, công việc của dự án đó; SUPERVISOR trong dự án không thấy bản ghi có số tiền.

### 2. [Cao, cho buổi bảo vệ] Sinh viên phải giải thích được code

Khoảng 8.000 dòng viết trong 1,5 ngày, dùng nhiều kỹ thuật hội đồng hay hỏi. Danh sách tối thiểu sinh viên phải tự giải thích được, kèm file:

| Kỹ thuật | Ở đâu |
| --- | --- |
| Transaction và khoá dòng `FOR UPDATE`, vì sao cần | `change-order.service.js` (`withOrder`), `contract.service.js` (`signContract`, `editDraftItems`) |
| Cộng giá trị hợp đồng bằng một câu `UPDATE ... RETURNING` | `change-order.service.js` (`applyApproval`) |
| Mã yêu cầu chống ghi thu hai lần (idempotency) | `payment.service.js` (`recordPayment`) |
| Tính tiền từng đợt và đợt quyết toán bằng CTE và window function | `payment.service.js` (`getMilestones`) |
| Số vòng gửi nghiệm thu, lịch sử lưu JSONB | `acceptance.service.js`, migration 013 |
| Bucket riêng tư và URL ký | `storage.service.js` |
| Ba middleware xác thực, vì sao khách nhận 404 thay vì 403 | `middleware/auth.js`, `utils/project-auth.js` |
| Chi phí dự án lấy từ view `project_material_costs` | migration 014, `project.service.js` |

Cách làm: mỗi tối đọc một dòng của bảng, tự giải thích thành lời vào sổ tay, chỗ nào chưa hiểu thì hỏi agent. Mục "Nên hiểu" trong `docs/nhat-ky-ai.md` là điểm bắt đầu tốt.

### 3. [Trung bình] Kiểm thử phân hệ 3–5 còn mỏng

Số ca test theo file: nghiệm thu và thanh toán 3, vật tư 3, bảo hành 4, trong khi hợp đồng 10, phát sinh 7. Mỗi ca có nhiều phép kiểm tra nên không sai, nhưng chương kiểm thử của quyển cần bảng ca kiểm thử rõ ràng. Đã có sẵn: các ca trả 404 trong test nghiệm thu – thanh toán và bảo hành, BOD trong test vật tư, thợ không thấy tiền ở vật tư. Nên thêm, mỗi ý một ca:

- BOD chỉ xem, không ghi thu, không lập lịch thanh toán, không gửi nghiệm thu.
- SUPERVISOR, DESIGNER trong dự án không thấy số tiền ở nghiệm thu và thanh toán.
- Không thay được lịch thanh toán sau lần ghi thu đầu tiên.

### 4. [Thấp] Phiếu phát sinh chưa dọn tệp khi thao tác thất bại

Ở phân hệ 4–5, Codex đã làm đúng: tải ảnh lên trước transaction (để không giữ khoá lâu), nếu transaction lỗi thì xoá tệp, và ghi nhật ký **trong** transaction. Phiếu phát sinh (phân hệ 1, `change-order.service.js`: `approveChangeOrder`, `rejectChangeOrder`) chưa theo mẫu này: transaction lỗi thì ảnh bằng chứng nằm lại trong bucket, và `logActivity` chạy sau khi commit nên có thể có quyết định mà thiếu nhật ký. Sửa cho giống `material-request.service.js` (`createRequest`).

### 5. [Thấp] Dọn repo

- `DESIGN.local-backup.md` ở gốc repo (chưa commit), khác `DESIGN.md`: xoá nếu không còn cần.
- `.claude/skills/` (2,4 MB, gồm script của bên thứ ba) đang được commit lên GitHub. Nên cài lại theo hướng dẫn thay vì để trong repo.

## Repo đang công khai: cần sinh viên quyết

Từ 15/12, `docs/datn/`, `AGENTS.md`, `CLAUDE.md`, `.claude/` và `docs/nhat-ky-ai.md` (mỗi mục ghi "Agent thực hiện: Codex") đều nằm trên repo công khai `cvkhang/housef-gr2`. Thầy và hội đồng mở repo sẽ thấy code do agent viết và kế hoạch, tiến độ chi tiết. Đây là lựa chọn của sinh viên; hai hướng đều được, miễn nhất quán:

- **Giữ công khai:** khi bảo vệ trình bày rõ cách dùng agent (sinh viên quyết nghiệp vụ, thiết kế, duyệt và kiểm thử; agent viết code) và chứng minh làm chủ code (mục 2).
- **Chuyển repo sang riêng tư** và mời thầy, hội đồng vào xem khi cần.

Trường hợp nào cũng nên tự đọc quy định của trường về việc dùng công cụ AI trong đồ án.
