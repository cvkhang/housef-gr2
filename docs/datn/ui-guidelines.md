# HouseF – Skill và nguyên tắc thiết kế UI doanh nghiệp

Soạn ngày 11/12/2026. Bản gốc trên claude.ai, chép vào repo cùng ngày.

## Tóm tắt

Không skill nào tự làm ra giao diện đẹp. Cách hiệu quả nhất là bạn tự viết luật thiết kế của HouseF vào một file `DESIGN.md` để Claude Code bám theo, rồi dùng 2 skill để soát lỗi sau mỗi màn hình.

- **Luật riêng của dự án (quan trọng nhất):** màu, chữ, khoảng cách, quy tắc bảng và số tiền. Bạn quyết định các giá trị này, Claude Code chỉ làm theo.
- **Impeccable:** soát và đánh bóng giao diện, có sẵn bộ phát hiện các mẫu "AI slop".
- **Web Interface Guidelines (Vercel):** soát khả năng truy cập, form, bàn phím, trạng thái rỗng và lỗi.
- **Frontend-design của Anthropic:** chỉ nên tham khảo. Skill này được viết để đẩy giao diện theo hướng nổi bật, phá cách, hợp với landing page hơn là phần mềm quản lý.

Với phần mềm doanh nghiệp, "không AI slop" không có nghĩa là phá cách. Nó có nghĩa là bỏ đồ trang trí thừa, ưu tiên dữ liệu đọc rõ, và mỗi màn hình chỉ có một việc chính.

Giao diện HouseF hiện tại đang mắc vài lỗi điển hình: 234 chỗ chữ in hoa, 210 chỗ giãn chữ rộng, 238 chỗ cỡ chữ chỉ 9–11 px. Đọc trên điện thoại ngoài công trường sẽ rất khó.

## Skill nên cài cho Claude Code

Chỉ nên cài 2 skill soát lỗi. Cài nhiều skill thiết kế cùng lúc thì chúng sẽ ra chỉ dẫn chồng chéo, Claude Code không biết nghe theo cái nào.

| Skill | Dùng để | Lệnh cài (chạy trong folder repo) | Nên dùng? |
| --- | --- | --- | --- |
| [Impeccable](https://github.com/pbakaus/impeccable) (Paul Bakaus) | 1 skill, 23 lệnh: `/impeccable critique`, `audit`, `polish`… có bộ phát hiện mẫu AI slop; `/impeccable init` hỏi vài câu rồi tạo `PRODUCT.md`, `DESIGN.md` | `npx skills add pbakaus/impeccable --skill impeccable --agent claude-code` | Có, dùng sau mỗi màn hình |
| [Web Interface Guidelines](https://vercel.com/design/guidelines) (Vercel) | Soát code UI theo bộ quy tắc của Vercel (bàn phím, focus, form, trạng thái, số), báo lỗi theo từng dòng | `npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines` | Có, dùng khi xong mỗi phân hệ |
| [frontend-design](https://claude.com/resources/articles/improving-frontend-design-through-skills) (Anthropic) | Tạo giao diện mới theo hướng khác biệt, tránh mặc định nhàm chán | Trong Claude Code: `/plugin marketplace add anthropics/claude-code`, rồi `/plugin install frontend-design@claude-code-plugins` | Không bắt buộc. Nó khuyên nền gradient nhiều lớp, độ đậm chữ cực đoan, đổi qua lại sáng/tối, không hợp phần mềm quản lý |
| refactoring-ui (cộng đồng) | Nguyên tắc từ sách Refactoring UI: thiết kế bằng thang xám trước, thêm màu sau | `npx skills add https://github.com/s0xDk/refactoring-ui-skill --skill refactoring-ui` | Không cần. Các nguyên tắc chính đã gộp vào mục dưới |

Lưu ý:

- Skill là file hướng dẫn do người khác viết. Trước khi cài, mở `SKILL.md` ra đọc lướt xem nó bảo Claude Code làm gì.
- Cách gọi các lệnh trên có thể đã khác so với lúc mình tra cứu. Nếu lệnh lỗi, xem README trong repo của skill đó.
- Cài ở mức project (nằm trong `.claude/skills/` của repo) để skill chỉ áp dụng cho HouseF.

## Nhận diện AI slop

AI slop là giao diện "đúng nhưng vô hồn". Mô hình AI cho ra mức trung bình của hàng triệu trang Tailwind nó đã thấy: gradient tím, font Inter, card bo tròn có bóng, lưới 3–4 ô giống hệt nhau. Bảng dưới đây đã lọc lại những mẫu liên quan đến phần mềm quản lý. Cột cuối là kết quả mình đếm trực tiếp trong `client/src` của HouseF.

| Tránh | Thay bằng | HouseF hiện tại |
| --- | --- | --- |
| Nhãn chữ in hoa, giãn chữ rộng (`uppercase tracking-[0.2em]`) ở khắp nơi | Viết hoa chữ đầu câu, không giãn chữ. Phân cấp bằng độ đậm và màu xám | 234 chỗ `uppercase`, 210 chỗ giãn chữ rộng |
| Chữ quá nhỏ (9–11 px) cho nhãn, số liệu | Tối thiểu 12 px; chữ thân 14 px; ô nhập trên điện thoại 16 px | 238 chỗ `text-[9px]`, `[10px]`, `[11px]`, `[0.625rem]`, `[0.6875rem]` |
| Nền đen tuyệt đối `#000` hoặc trắng tuyệt đối `#fff` | Xám pha nhẹ sắc (ấm hoặc lạnh) | `surface-container-lowest: #000000` |
| Giao diện tối mặc định, màu nhấn phát sáng | Giao diện sáng là mặc định cho dân văn phòng, tối là tuỳ chọn | Nền tối `#0e0e0e` + vàng đồng là bản chính |
| Font Inter/Roboto cho tất cả | Một font có cá tính nhẹ và hỗ trợ đầy đủ tiếng Việt | Dùng Manrope + Inter |
| Kính mờ (`backdrop-blur`) trên nhiều lớp | Nền đặc; tối đa một chỗ mờ nếu thật sự cần | 11 chỗ `backdrop-blur` |
| Card bao quanh mọi thứ, card lồng card | Để nội dung nằm trực tiếp trên nền, chia nhóm bằng khoảng trắng và đường kẻ mảnh | Cần tự rà khi redesign |
| Lưới 4 ô KPI giống hệt nhau, số to + nhãn nhỏ + icon trong vòng tròn màu | Một dòng số liệu gọn, hoặc đưa số vào ngay bảng/danh sách liên quan | Dashboard có `StatCard`, cần xem lại |
| Biểu đồ trang trí (sparkline không mang ý nghĩa) | Chỉ vẽ khi biểu đồ trả lời một câu hỏi cụ thể | Trang Báo cáo có nhiều biểu đồ, cần lọc |
| Nút nào cũng là nút chính | Mỗi màn hình một nút chính; còn lại là nút phụ, nút chữ | — |
| Modal cho mọi thao tác | Panel trượt bên phải, hoặc mở rộng ngay trên dòng | — |
| Dữ liệu mẫu chung chung ("John Doe", "Acme", "Dự án 1") | Dữ liệu nghe như thật: "Căn hộ Vinhomes Ocean Park – anh Tuấn", "Tủ bếp acrylic" | Quan trọng khi chụp màn hình cho quyển |
| Hiệu ứng nảy, animate width/height | Chuyển động 150–200 ms, chỉ đổi `transform` và `opacity` | — |

Các mẫu này tổng hợp từ danh sách cấm của [Impeccable](https://www.mintlify.com/pbakaus/impeccable/concepts/anti-patterns) và [ux-skill](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list). Riêng cột "HouseF hiện tại" là do mình đếm trên code của bạn.

## Nguyên tắc UI cho HouseF

Những nguyên tắc dưới đây là khung để bạn ra quyết định, không phải bản thiết kế. Giá trị cụ thể (mã màu, font, bán kính bo góc) do bạn chọn rồi ghi vào `DESIGN.md`.

### Màu

- Thiết kế bằng thang xám trước, thêm màu sau. Nếu ở thang xám mà chưa nhìn ra đâu là chính, đâu là phụ thì lỗi nằm ở bố cục, không phải ở màu.
- Bảng màu gồm 3 nhóm: xám pha nhẹ sắc (đảm nhận 90% giao diện), một màu thương hiệu, và các màu trạng thái (xanh lá, vàng, đỏ, xanh dương).
- Màu thương hiệu chỉ dùng cho nút chính, link và mục đang chọn. Màu trạng thái chỉ dùng cho trạng thái.
- Trạng thái luôn có chữ đi kèm ("Chờ khách duyệt"), không chỉ mỗi chấm màu.
- Độ tương phản chữ thường tối thiểu 4,5:1. Chữ xám nhạt trên nền trắng là lỗi hay gặp nhất.

### Chữ

- Chọn một họ font, hỗ trợ đầy đủ dấu tiếng Việt. Kiểm tra bằng chữ thật như "Nguyễn", "trường", "ĐÀ NẴNG", đừng kiểm tra bằng câu mẫu tiếng Anh.
- Một ứng viên đáng thử là [Be Vietnam Pro](https://fonts.google.com/specimen/Be+Vietnam+Pro): font sans do người Việt thiết kế riêng cho tiếng Việt, miễn phí, có trên Google Fonts.
- Thang cỡ chữ ít bậc: 12 (phụ), 14 (thân), 16, 20, 24 (tiêu đề trang). Phân cấp bằng độ đậm (400/500/600) và màu, không dùng in hoa.
- Cột số và số tiền dùng `tabular-nums` (Tailwind: `tabular-nums`) để các chữ số thẳng hàng.

### Bố cục và mật độ

- Khoảng cách theo bước 4/8 px. Khoảng cách trong nhóm nhỏ hơn khoảng cách giữa các nhóm.
- Phần mềm quản lý cần hiển thị nhiều dữ liệu. Đừng bắt chước độ thoáng của landing page; một màn hình danh sách nên thấy được 10–15 dòng.
- Mỗi màn hình trả lời một câu hỏi chính. Ví dụ trang hợp đồng: "Giá trị hiện tại bao nhiêu, khách đã trả bao nhiêu, còn việc gì đang chờ?"
- Chỉnh sửa chi tiết trong panel trượt bên phải, để người dùng vẫn thấy danh sách phía sau. Chỉ dùng modal để xác nhận hành động.
- Điều hướng nội bộ và cổng khách hàng là hai khung riêng. Khách không cần sidebar 7 mục.

### Bảng và số tiền

- Bảng là thành phần quan trọng nhất của HouseF: hạng mục dự toán, phiếu phát sinh, đợt thanh toán. Nên làm thật kỹ component này trước.
- Chữ căn trái, số căn phải. Tiêu đề cột dính khi cuộn; dòng tổng cộng tách biệt rõ ở cuối bảng.
- Tiền hiển thị theo kiểu Việt Nam: `1.250.000 ₫`, dùng `Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })`. Ngày dạng `dd/MM/yyyy`.
- Bộ lọc, sắp xếp, trang hiện tại lưu trên URL, để F5 hay bấm Back vẫn giữ nguyên.
- Mỗi bảng có đủ 4 trạng thái: đang tải (skeleton đúng kích thước), rỗng (kèm nút tạo mới), lỗi (kèm cách khắc phục), dữ liệu dài.

### Luồng duyệt và trạng thái

- Phát sinh, nghiệm thu, đợt thanh toán đều là luồng duyệt. Mỗi phiếu cần cho thấy rõ ba điều: đang ở bước nào, ai đang phải làm gì, và lịch sử ai đã duyệt lúc nào.
- Nút hành động ghi đúng việc sẽ xảy ra ("Duyệt phát sinh 12.500.000 ₫"), không ghi chung chung "Xác nhận".
- Hành động không hoàn tác được (duyệt tiền, xóa) thì phải có bước xác nhận.

### Form

- Nhãn luôn hiển thị phía trên ô nhập. Placeholder chỉ là ví dụ, không thay cho nhãn.
- Báo lỗi ngay cạnh ô bị lỗi; khi bấm gửi thì đưa con trỏ tới lỗi đầu tiên.
- Nút gửi luôn bấm được, chỉ khóa lại trong lúc đang gửi và hiện vòng xoay.
- Ô nhập tiền tự thêm dấu chấm nghìn khi gõ.

### Điện thoại (thợ và khách)

- Vùng bấm tối thiểu 44 px; chữ trong ô nhập 16 px để iPhone không tự phóng to.
- Nút hành động chính đặt ở cuối màn hình, trong tầm ngón cái.
- Tải ảnh minh chứng mở thẳng camera và hiện tiến trình tải lên.
- Trên điện thoại được thu gọn giao diện, nhưng không được bỏ bớt chức năng.

## Quy trình áp dụng trong Claude Code

Làm theo thứ tự: luật trước, component sau, màn hình cuối cùng. Mỗi màn hình xong thì soát lỗi một lần.

1. **Cài 2 skill soát lỗi** (Impeccable và Web Interface Guidelines) trong folder `DATN\housef`, bằng lệnh ở mục trên.
2. **Viết `DESIGN.md` ở gốc repo.** Cách nhanh là chạy `/impeccable init`: skill sẽ hỏi vài câu rồi tạo `PRODUCT.md` và `DESIGN.md`. Bạn tự trả lời các câu hỏi đó, rồi chép các nguyên tắc ở mục trên mà bạn đồng ý vào. Sau đó thêm một dòng vào `CLAUDE.md`: *"Mọi thay đổi giao diện phải tuân theo DESIGN.md."*
3. **Đưa token vào `client/src/index.css`.** Ghi màu, font, cỡ chữ, khoảng cách vào `@theme` của Tailwind v4. Code chỉ được dùng token, không viết số tuỳ ý kiểu `text-[10px]`.
4. **Làm lại component trước, kèm một trang xem thử `/dev/ui`.** Trang này hiển thị tất cả component ở mọi trạng thái. Câu lệnh mẫu:

   > *"Đọc DESIGN.md. Làm lại các component trong client/src/components/ui theo token mới: Button (chính, phụ, chữ, nguy hiểm, đang tải), Input, Select, MoneyInput, Table (có dòng tổng, trạng thái rỗng/đang tải/lỗi), Badge trạng thái, Drawer. Tạo trang /dev/ui hiển thị tất cả. Chưa sửa trang nào khác."*
5. **Làm từng màn hình bằng dữ liệu mẫu nghe như thật.** Câu lệnh mẫu:

   > *"Làm màn hình chi tiết hợp đồng theo DESIGN.md, chỉ dùng component trong components/ui. Câu hỏi chính của màn hình: giá trị hiện tại, đã thu, còn nợ, việc đang chờ duyệt. Một nút chính duy nhất."*
6. **Soát lỗi sau mỗi màn hình:** `/impeccable critique <trang>` để xem về thẩm mỹ và các mẫu slop; `web-design-guidelines` để xem về bàn phím, form, trạng thái. Bạn đọc kết quả rồi quyết định sửa gì, đừng để Claude Code tự sửa hết.
7. **Tự mở trên điện thoại thật** với các màn hình của thợ và cổng khách hàng. Đây là việc skill không làm thay được.

Mẹo kiểm tra nhanh: nheo mắt nhìn màn hình (hoặc làm mờ ảnh chụp). Nếu vẫn nhận ra được đâu là nội dung chính và đâu là nút cần bấm thì phân cấp đã ổn.

## Sản phẩm tham khảo và nguồn

Nên xem các phần mềm doanh nghiệp đang được dùng thật, đừng lấy cảm hứng từ Dribbble. Giao diện trên Dribbble làm ra để chụp ảnh khoe, không phải để người ta dùng cả ngày.

| Sản phẩm | Học được gì |
| --- | --- |
| [Linear](https://linear.app/now/behind-the-latest-design-refresh) | Bản làm mới tháng 3/2026 giữ nguyên mật độ thông tin nhưng làm giao diện dịu hơn: ít đường kẻ, chữ ở menu không chọn được làm mờ đi, xám bớt lạnh. Nguyên tắc của họ: "Don't compete for attention you haven't earned" (đừng tranh sự chú ý khi chưa đáng). |
| Stripe Dashboard | Cách trình bày bảng tiền, trạng thái thanh toán, trang chi tiết giao dịch có dòng thời gian sự kiện |
| [Atlassian Design System](https://atlassian.design/foundations/spacing) (Jira) | Khoảng cách theo bước 8 px, token, cách đặt tên trạng thái trong luồng công việc |
| [GitLab](https://about.gitlab.com/blog/making-room-for-whats-next-in-the-gitlab-ui/) | Bản giao diện 2026 giảm bớt màu, đưa nút và ô nhập về màu trung tính, xám pha nhẹ sắc |
| Phần mềm trong nước (MISA AMIS, Base) | Cách gọi tên nghiệp vụ bằng tiếng Việt, định dạng tiền, ngày quen thuộc với người dùng Việt. Phiếu giao nhiệm vụ cũng ghi khảo sát các phần mềm này |

### Nguồn

- [Anthropic – Improving frontend design through Skills](https://claude.com/resources/articles/improving-frontend-design-through-skills)
- [Impeccable – Anti-patterns](https://www.mintlify.com/pbakaus/impeccable/concepts/anti-patterns) và [repo pbakaus/impeccable](https://github.com/pbakaus/impeccable)
- [Vercel – Web Interface Guidelines](https://vercel.com/design/guidelines)
- [vercel-labs/agent-skills – web-design-guidelines](https://skills.sh/vercel-labs/agent-skills/web-design-guidelines)
- [ux-skill – Anti AI slop ban list](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list)
- [Refactoring UI skill (wondelai)](https://www.skills.sh/wondelai/skills/refactoring-ui)
- [How white space killed an enterprise app (UX Collective)](https://uxdesign.cc/how-white-space-killed-an-enterprise-app-and-why-data-density-matters-b3afad6a5f2a)
- [Linear – A calmer interface for a product in motion](https://linear.app/now/behind-the-latest-design-refresh)
- [Be Vietnam Pro trên Fontsource](https://fontsource.org/fonts/be-vietnam-pro/about)
