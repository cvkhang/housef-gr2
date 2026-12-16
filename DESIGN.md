# HouseF – Design System

Bản thiết kế giao diện của HouseF. Mọi màn hình mới và mọi thay đổi giao diện phải tuân theo file này. Gặp trường hợp file chưa quy định thì hỏi lại, không tự chọn.

## 1. Định hướng

- **Người dùng:** quản lý dự án và ban giám đốc (máy tính, cả ngày), thợ và giám sát công trường (điện thoại, ngoài trời, thao tác nhanh), khách hàng (điện thoại hoặc máy tính, thỉnh thoảng mới vào).
- **Tính cách:** trung tính, chuyên nghiệp. Xám là chủ đạo, một màu nhấn xanh rêu. Giao diện lùi lại phía sau để dữ liệu nổi lên.
- **Ba câu hỏi khi làm mỗi màn hình:**
  1. Màn hình này trả lời câu hỏi chính nào?
  2. Hành động chính là gì? Chỉ được một nút chính.
  3. Ai đang phải làm gì tiếp theo?
- **Mặc định giao diện sáng.** Có giao diện tối làm tuỳ chọn, đổi trong menu tài khoản.

## 2. Màu

Màu khai báo bằng biến CSS, dùng qua token Tailwind (mục 9). Trong JSX không viết mã hex hay tên màu Tailwind có sẵn (`gray-500`, `green-600`...).

### 2.1. Bảng màu

| Token | Sáng | Tối | Dùng cho |
| --- | --- | --- | --- |
| `bg` | `#f6f6f3` | `#131312` | Nền ứng dụng |
| `surface` | `#fcfcfa` | `#1a1a18` | Bảng, panel, khung nội dung, sidebar |
| `subtle` | `#efefeb` | `#222220` | Hover dòng, tiêu đề bảng, vùng phụ |
| `border` | `#e2e2dc` | `#2f2f2c` | Viền khung, đường kẻ bảng |
| `border-strong` | `#cfcfc7` | `#3d3d39` | Viền cần rõ hơn, phân cách nhóm |
| `border-input` | `#8e8e85` | `#6b6b64` | Viền ô nhập, checkbox (≥ 3:1) |
| `text` | `#1d1d1b` | `#ecece8` | Chữ chính |
| `text-secondary` | `#57574f` | `#a8a8a0` | Nhãn, chú thích, chữ phụ |
| `text-tertiary` | `#6e6e66` | `#85857d` | Placeholder, chữ mờ (≥ 4,5:1) |
| `brand` | `#4f6b2e` | `#8fac5e` | Nền nút chính, mục đang chọn |
| `brand-hover` | `#435a27` | `#9fbb6e` | Hover nút chính |
| `brand-soft` | `#eef2e4` | `#25301a` | Nền mục đang chọn trong menu, nền nhấn nhẹ |
| `brand-text` | `#3f5624` | `#a9c47a` | Link, chữ màu thương hiệu |
| `on-brand` | `#ffffff` | `#131312` | Chữ trên nền `brand` và nút `danger` |
| `success` / `success-soft` | `#0e7a62` / `#e3f3ee` | `#4cc3a1` / `#14302a` | Đã duyệt, đã thu đủ, hoàn thành |
| `warning` / `warning-soft` | `#9a5b00` / `#fbf0dc` | `#e0a44a` / `#33271a` | Chờ duyệt, sắp đến hạn |
| `danger` / `danger-soft` | `#b4281f` / `#fbe9e7` | `#f0776b` / `#3a1d1a` | Từ chối, quá hạn, lỗi, xóa |
| `info` / `info-soft` | `#1f5fa6` / `#e6eef8` | `#79aef0` / `#1a2738` | Đang thực hiện, thông tin |

Mọi cặp chữ/nền trong bảng đã được kiểm tra: chữ thường ≥ 4,5:1, viền ô nhập ≥ 3:1, ở cả hai chế độ.

### 2.2. Quy tắc dùng màu

- Khoảng 90% giao diện là xám. Màu `brand` chỉ dùng cho nút chính, link, mục đang chọn, ô checkbox/radio đang bật và vòng focus.
- Màu trạng thái chỉ dùng cho trạng thái, không dùng để trang trí.
- `brand` (xanh rêu) và `success` (xanh ngọc) gần nhau, nên trạng thái **luôn có chữ đi kèm**, không bao giờ chỉ là một chấm màu.
- Không dùng gradient, không dùng kính mờ (`backdrop-blur`), không dùng chữ màu gradient.
- Không dùng đen tuyệt đối `#000` hay trắng tuyệt đối `#fff` làm nền.

## 3. Chữ

- **Font:** Be Vietnam Pro (Google Fonts), trọng lượng 400, 500, 600. Dùng một font cho toàn bộ giao diện. Font dự phòng: `system-ui, sans-serif`.
- **Thang cỡ chữ:** chỉ dùng các class có sẵn của Tailwind dưới đây, cấm cỡ tuỳ ý như `text-[10px]`.

| Class | Cỡ / dòng | Dùng cho |
| --- | --- | --- |
| `text-xs` | 12 / 16 | Chú thích, nhãn phụ, badge. Không có chữ nào nhỏ hơn mức này |
| `text-sm` | 14 / 20 | Chữ thân mặc định, ô bảng, ô nhập trên máy tính, nút |
| `text-base` | 16 / 24 | Ô nhập trên điện thoại, đoạn văn dài, chữ thân ở cổng khách hàng |
| `text-lg` | 18 / 28 | Tiêu đề panel, tiêu đề nhóm |
| `text-xl` | 20 / 28 | Tiêu đề trang trên điện thoại |
| `text-2xl` | 24 / 32 | Tiêu đề trang trên máy tính, con số tổng quan |

- **Phân cấp** bằng độ đậm (400 thường, 500 nhãn và nút, 600 tiêu đề và số tổng) và bằng màu (`text` hoặc `text-secondary`).
- **Không viết hoa toàn bộ**, không giãn chữ (`tracking-*`). Nhãn, tiêu đề, menu, nút đều viết hoa chữ đầu câu: "Đợt thanh toán", không viết "ĐỢT THANH TOÁN".
- **Số:** cột số, số tiền, ngày trong bảng dùng `tabular-nums`.

## 4. Khoảng cách, bo góc, viền

- **Khoảng cách** theo bước 4 px, dùng thang mặc định của Tailwind (`1` = 4 px). Hay dùng: 4, 8, 12, 16, 24, 32.
- Khoảng cách trong một nhóm nhỏ hơn khoảng cách giữa các nhóm.
- Lề trang: 24 px trên máy tính, 16 px trên điện thoại.
- **Bo góc:** 6 px (`rounded-md`) cho nút, ô nhập, khung, panel, menu xổ. Riêng badge và checkbox dùng 4 px. Avatar dùng tròn. Không dùng `rounded-xl` hay lớn hơn.
- **Viền:** 1 px màu `border` để tách vùng. Khung nội dung không có bóng.
- **Bóng:** chỉ dùng cho lớp nổi (menu xổ, popover, panel trượt, toast), một token duy nhất `shadow-overlay`.
- Không lồng khung trong khung. Trong một khung, chia nhóm bằng khoảng trắng hoặc đường kẻ mảnh.

## 5. Bố cục

### 5.1. Nội bộ, máy tính (≥ 1024 px)

- **Sidebar trái** rộng 240 px, thu gọn còn 64 px (chỉ hiện icon, rê chuột hiện tên). Nền `surface`, viền phải `border`.
  - Mục đang chọn: nền `brand-soft`, chữ `brand-text`, đậm 500.
  - Mục khác: chữ `text-secondary`.
  - Nhóm menu theo nghiệp vụ: Tổng quan · Dự án · Công việc · Hợp đồng & tài chính · Bảo hành · Báo cáo · Quản trị.
- **Thanh trên** cao 56 px: tên trang hoặc breadcrumb bên trái; tìm kiếm, thông báo, tài khoản bên phải.
- **Vùng nội dung:** bảng và danh sách dùng toàn bộ chiều rộng; form và trang đọc giới hạn 960 px.
- **Đầu trang:** tiêu đề (`text-2xl`, 600) cùng một dòng mô tả ngắn nếu cần; nút chính ở bên phải cùng hàng.

### 5.2. Máy tính bảng (768–1023 px)

Sidebar mặc định thu gọn. Bảng được cuộn ngang, cột đầu cố định.

### 5.3. Điện thoại (< 768 px), người dùng nội bộ và thợ

- **Thanh điều hướng dưới đáy** gồm 4 mục: Việc của tôi · Dự án · Thông báo · Tài khoản. Cao 56 px cộng khoảng an toàn của máy.
- Hành động chính của màn hình là một nút rộng hết chiều ngang, dính ở cuối màn hình, phía trên thanh điều hướng.
- Bảng chuyển thành danh sách: mỗi mục là một khối gồm tên, trạng thái, 1–2 thông tin chính.
- Vùng bấm tối thiểu 44 × 44 px. Ô nhập cao 44 px, chữ 16 px để iPhone không tự phóng to.
- Tải ảnh minh chứng: mở thẳng camera (`capture`), hiện ảnh xem trước và tiến trình tải lên.

### 5.4. Cổng khách hàng

- Dùng chung màu, font, component với giao diện nội bộ, nhưng **không có sidebar**.
- Thanh trên gồm tên công ty, tên dự án (đổi được nếu khách có nhiều dự án) và tài khoản. Trên điện thoại dùng thanh dưới đáy: Tiến độ · Cần duyệt · Thanh toán · Bảo hành.
- Trang đầu trả lời ba câu: dự án đến đâu rồi, có gì đang chờ tôi duyệt, tôi đã trả và còn phải trả bao nhiêu.
- Ảnh công trình hiển thị lớn hơn giao diện nội bộ, dạng lưới 2 cột trên điện thoại, 3–4 cột trên máy tính, bấm vào thì phóng to.
- Không hiện số liệu nội bộ: KPI, chấm điểm nhân viên, chi phí thực tế, vật tư.
- Chữ thân `text-base`, câu chữ đời thường, không dùng thuật ngữ nội bộ.

## 6. Component

Mọi màn hình chỉ dùng component trong `client/src/components/ui`. Thiếu component nào thì thêm vào đó, không viết riêng trong trang. Trang `/dev/ui` hiển thị toàn bộ component ở mọi biến thể và trạng thái.

### 6.1. Nút (Button)

| Biến thể | Kiểu | Dùng khi |
| --- | --- | --- |
| `primary` | Nền `brand`, chữ `on-brand` | Hành động chính, tối đa 1 nút mỗi màn hình hoặc panel |
| `secondary` | Nền `surface`, viền `border-strong`, chữ `text` | Hành động phụ |
| `ghost` | Không nền, chữ `text-secondary`, hover nền `subtle` | Hành động trong bảng, thanh công cụ |
| `danger` | Nền `danger`, chữ `on-brand` (sáng `#ffffff`, tối `#131312`) | Chỉ dùng trong hộp xác nhận xóa hoặc từ chối |

- Cao 36 px trên máy tính, 44 px trên điện thoại. Chữ `text-sm`, đậm 500. Icon (nếu có) 16 px, nằm bên trái chữ.
- Khi đang xử lý: giữ nguyên chữ, thêm vòng xoay, khóa nút.
- Nhãn nút nói đúng việc sẽ xảy ra: "Gửi khách duyệt", "Duyệt phát sinh 12.500.000 ₫". Không dùng "OK", "Xác nhận", "Submit".

### 6.2. Ô nhập (Input, Select, Textarea, MoneyInput, DateInput)

- Nhãn luôn nằm phía trên ô (`text-sm`, 500). Đánh dấu bắt buộc bằng chữ "(bắt buộc)", không dùng dấu `*` đỏ.
- Ô cao 36 px trên máy tính, 44 px trên điện thoại; viền `border-input`; khi focus thì viền `brand` và có vòng focus.
- Placeholder chỉ là ví dụ, dùng màu `text-tertiary`, kết thúc bằng dấu `…`: "Ví dụ: Tủ bếp trên…".
- Lỗi: viền `danger` và dòng chữ lỗi `text-xs` `danger` ngay dưới ô, nói cách sửa ("Đơn giá phải lớn hơn 0").
- **MoneyInput:** tự thêm dấu chấm phân cách nghìn khi gõ, hiện "₫" ở bên phải, căn phải, `tabular-nums`, giá trị gửi lên server là số nguyên.

### 6.3. Bảng (Table)

Bảng là component quan trọng nhất (hạng mục dự toán, phiếu phát sinh, đợt thanh toán, vật tư).

- Dòng cao 40 px, ô đệm ngang 12 px, chữ `text-sm`.
- Tiêu đề cột: cao 36 px, nền `subtle`, chữ `text-xs`, đậm 500, màu `text-secondary`, viết hoa chữ đầu câu. Tiêu đề dính khi cuộn.
- Đường kẻ ngang giữa các dòng màu `border`, không kẻ dọc. Hover dòng thì nền `subtle`.
- Chữ căn trái, số và tiền căn phải, trạng thái căn trái.
- Dòng tổng cộng ở cuối bảng: viền trên `border-strong`, chữ đậm 600.
- Hành động trên từng dòng là nút `ghost` chỉ có icon, đặt ở cột cuối; hành động hàng loạt hiện ra khi chọn nhiều dòng.
- Bộ lọc, sắp xếp, trang hiện tại lưu trên URL.
- **Bốn trạng thái bắt buộc:**
  - Đang tải: skeleton đúng chiều cao dòng.
  - Rỗng: một câu giải thích và nút tạo mới.
  - Lỗi: nói lý do và có nút "Thử lại".
  - Nội dung dài: cắt bằng `…`, rê chuột hiện đầy đủ.

### 6.4. Trạng thái (StatusBadge)

Badge cao 22 px, bo 4 px, chữ `text-xs` đậm 500, có chấm tròn 6 px bên trái. Màu nền dùng `*-soft`, màu chữ và chấm dùng màu đậm tương ứng.

| Nhóm màu | Trạng thái dùng |
| --- | --- |
| Xám (`subtle` / `text-secondary`) | Nháp, Chưa bắt đầu, Chưa đến hạn, Đã hủy |
| `info` | Đang thực hiện, Đã gửi |
| `warning` | Chờ khách duyệt, Chờ duyệt, Chờ nghiệm thu, Sắp đến hạn, Thu một phần |
| `success` | Đã duyệt, Đã nghiệm thu, Đã thu đủ, Hoàn thành |
| `danger` | Từ chối, Quá hạn, Cần sửa lại |

Tên trạng thái hiển thị bằng tiếng Việt, định nghĩa một lần trong `client/src/lib/constants.js`.

### 6.5. Panel trượt (Drawer)

Drawer và ConfirmDialog dùng lớp phủ màu nền `bg` với độ đục 70% (`bg-bg/70`) ở cả hai chế độ.

- Dùng để xem và chỉnh sửa chi tiết một mục (hạng mục, phiếu phát sinh, nhiệm vụ, đợt thanh toán). Trượt vào từ bên phải, rộng 480 px (form đơn giản) hoặc 640 px (phiếu có bảng con). Trên điện thoại chiếm toàn màn hình.
- Cấu trúc gồm 3 phần:
  - Đầu panel: tiêu đề, badge trạng thái, nút đóng.
  - Thân panel: cuộn được.
  - Chân panel: dính ở dưới, chứa nút chính và nút phụ, nút chính nằm bên phải.
- Mở panel thì URL đổi theo (ví dụ `?changeOrder=12`), để copy link hay F5 vẫn mở lại đúng.
- Có thay đổi chưa lưu mà đóng panel thì hỏi xác nhận.

### 6.6. Hộp xác nhận (ConfirmDialog)

Modal chỉ dùng để xác nhận hành động không hoàn tác được hoặc liên quan tới tiền: duyệt, từ chối, xóa, xác nhận nghiệm thu. Nội dung nêu rõ việc gì sẽ xảy ra và số tiền nếu có. Từ chối thì bắt buộc nhập lý do.

### 6.7. Lịch sử duyệt (ApprovalTimeline)

Mọi phiếu có luồng duyệt (phát sinh, nghiệm thu, đợt thanh toán, đề xuất vật tư) đều hiện dòng thời gian theo chiều dọc: ai, làm gì, lúc nào, ghi chú. Mới nhất ở trên. Đây là bằng chứng khi xảy ra tranh chấp với khách.

### 6.8. Thành phần khác

- **Toast:** góc dưới bên phải trên máy tính, trên thanh điều hướng ở điện thoại; tự tắt sau 4 giây; lỗi thì không tự tắt.
- **EmptyState:** icon 24 px màu `text-tertiary` (không đặt trong vòng tròn màu), một câu tiêu đề, một câu giải thích, một nút.
- **Tabs:** gạch chân 2 px màu `brand` dưới tab đang chọn, chữ `text-sm` đậm 500.
- **Icon:** chỉ dùng Lucide, nét 1,75. Cỡ 16 px trong nút và bảng, 20 px trong menu. Icon đi kèm chữ, không đứng một mình trừ nút trong bảng (khi đó phải có `aria-label` và tooltip).

## 7. Số liệu và nội dung

- **Tiền:** `Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })` → `1.250.000 ₫`. Trong bảng nhiều cột tiền thì ghi "(₫)" ở tiêu đề cột và bỏ ký hiệu trong ô.
- **Ngày:** `dd/MM/yyyy`; ngày giờ: `dd/MM/yyyy HH:mm`. Thời gian tương đối ("2 giờ trước") chỉ dùng trong thông báo và lịch sử, rê chuột hiện thời gian đầy đủ.
- **Phần trăm và khối lượng:** dấu phẩy thập phân, có khoảng trắng giữa số và đơn vị: `12,5 m²`, `85 %`.
- **Lời văn:** tiếng Việt, câu ngắn, viết hoa chữ đầu câu. Thông báo lỗi nói cách khắc phục.
- **Dữ liệu mẫu** (seed, ảnh chụp màn hình cho quyển) phải nghe như thật: "Căn hộ 3PN Vinhomes Ocean Park – anh Tuấn", "Tủ bếp acrylic", "Trần thạch cao phòng khách". Không dùng "Test", "Dự án 1", "Lorem ipsum".

## 8. Chuyển động và khả năng truy cập

- **Chuyển động:** chỉ dùng cho hover và focus (150 ms), menu xổ (150 ms), panel trượt và toast (200 ms). Đường cong `ease-out`. Chỉ animate `transform` và `opacity`. Không có hiệu ứng khi tải trang, không nảy.
- Tôn trọng `prefers-reduced-motion`: khi người dùng bật thì tắt hết chuyển động.
- **Focus:** mọi phần tử tương tác có vòng focus rõ (`focus-visible`), 2 px màu `brand`, cách 2 px.
- Dùng được hoàn toàn bằng bàn phím. Panel và modal giữ focus bên trong, đóng thì trả focus về chỗ cũ.
- Mỗi ô nhập có `<label>` gắn với nó. Dùng `<a>` cho điều hướng, `<button>` cho hành động.

## 9. Triển khai với Tailwind v4

Thay toàn bộ token cũ trong `client/src/index.css`. Trong lúc chuyển đổi, giữ token cũ (`surface-container-*`, `on-surface`...) cho các trang chưa làm lại; xóa hẳn khi trang cuối cùng đã chuyển xong.

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

:root {
  --bg: #f6f6f3; --surface: #fcfcfa; --subtle: #efefeb;
  --border: #e2e2dc; --border-strong: #cfcfc7; --border-input: #8e8e85;
  --text: #1d1d1b; --text-secondary: #57574f; --text-tertiary: #6e6e66;
  --brand: #4f6b2e; --brand-hover: #435a27; --brand-soft: #eef2e4; --brand-text: #3f5624; --on-brand: #ffffff;
  --success: #0e7a62; --success-soft: #e3f3ee;
  --warning: #9a5b00; --warning-soft: #fbf0dc;
  --danger: #b4281f; --danger-soft: #fbe9e7;
  --info: #1f5fa6; --info-soft: #e6eef8;
  --elevation-overlay: 0 1px 2px rgb(29 29 27 / 0.06), 0 8px 24px rgb(29 29 27 / 0.12);
  color-scheme: light;
}

.dark {
  --bg: #131312; --surface: #1a1a18; --subtle: #222220;
  --border: #2f2f2c; --border-strong: #3d3d39; --border-input: #6b6b64;
  --text: #ecece8; --text-secondary: #a8a8a0; --text-tertiary: #85857d;
  --brand: #8fac5e; --brand-hover: #9fbb6e; --brand-soft: #25301a; --brand-text: #a9c47a; --on-brand: #131312;
  --success: #4cc3a1; --success-soft: #14302a;
  --warning: #e0a44a; --warning-soft: #33271a;
  --danger: #f0776b; --danger-soft: #3a1d1a;
  --info: #79aef0; --info-soft: #1a2738;
  --elevation-overlay: 0 1px 2px rgb(0 0 0 / 0.4), 0 8px 24px rgb(0 0 0 / 0.5);
  color-scheme: dark;
}

@theme inline {
  --font-sans: "Be Vietnam Pro", system-ui, sans-serif;
  --color-bg: var(--bg);
  --color-surface: var(--surface);
  --color-subtle: var(--subtle);
  --color-border: var(--border);
  --color-border-strong: var(--border-strong);
  --color-border-input: var(--border-input);
  --color-text: var(--text);
  --color-text-secondary: var(--text-secondary);
  --color-text-tertiary: var(--text-tertiary);
  --color-brand: var(--brand);
  --color-brand-hover: var(--brand-hover);
  --color-brand-soft: var(--brand-soft);
  --color-brand-text: var(--brand-text);
  --color-on-brand: var(--on-brand);
  --color-success: var(--success);
  --color-success-soft: var(--success-soft);
  --color-warning: var(--warning);
  --color-warning-soft: var(--warning-soft);
  --color-danger: var(--danger);
  --color-danger-soft: var(--danger-soft);
  --color-info: var(--info);
  --color-info-soft: var(--info-soft);
  --shadow-overlay: var(--elevation-overlay);
  --radius-sm: 4px;
  --radius-md: 6px;
}

body {
  @apply bg-bg text-text font-sans text-sm antialiased;
}
```

Nạp font trong `client/index.html`, thay cho Manrope và Inter:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&display=swap" rel="stylesheet">
```

Lưu lựa chọn sáng/tối trong `useThemeStore` hiện có. Đổi cách làm từ class `.light` sang class `.dark` trên `<html>`, mặc định là sáng.

## 10. Không được làm

- Chữ in hoa toàn bộ, giãn chữ, cỡ chữ dưới 12 px, cỡ chữ tuỳ ý `text-[..]`.
- Gradient, kính mờ, bóng đổ trên khung nội dung, khung lồng khung, `rounded-xl` trở lên.
- Lưới thẻ KPI giống hệt nhau có icon nằm trong vòng tròn màu. Số tổng quan đặt ngay cạnh bảng hoặc danh sách liên quan.
- Biểu đồ không trả lời câu hỏi cụ thể nào.
- Nhiều nút chính trên một màn hình. Dùng modal cho việc xem hay sửa chi tiết (dùng panel trượt).
- Màu hex, màu Tailwind mặc định hay cỡ chữ viết thẳng trong JSX.
- Emoji trong giao diện. Dữ liệu mẫu giả kiểu "Test", "Lorem ipsum".
- Ẩn chức năng trên điện thoại. Trên điện thoại được thu gọn, nhưng không được bỏ chức năng.

## 11. Kiểm tra trước khi coi một màn hình là xong

1. Nheo mắt nhìn (hoặc làm mờ ảnh chụp) vẫn thấy rõ đâu là nội dung chính và đâu là nút chính.
2. Đủ 4 trạng thái: đang tải, rỗng, lỗi, dữ liệu dài.
3. Đúng ở cả giao diện sáng và tối.
4. Thao tác được hết bằng bàn phím, vòng focus hiện rõ.
5. Mở thử trên điện thoại thật, ở chiều rộng 375 px.
6. Không vi phạm mục 10.
