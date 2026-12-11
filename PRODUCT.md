# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

HouseF được làm như một phần mềm doanh nghiệp thật, dùng cho công ty thiết kế - thi công nội thất vừa và nhỏ ở Việt Nam.

- **Nội bộ, chủ yếu trên máy tính:** ADMIN, MANAGER, STAFF, BOD (ban giám đốc). Trong từng dự án có vai trò LEAD, DEPUTY (quản lý dự án) và SUPERVISOR, DESIGNER, WORKER (thực thi). Việc chính: lập hợp đồng và dự toán, phân công, duyệt minh chứng và vật tư, theo dõi tiến độ, dòng tiền, công nợ.
- **Thợ và giám sát ngoài công trường, trên điện thoại:** nhận nhiệm vụ, tải ảnh minh chứng, đề xuất vật tư.
- **Khách hàng (CUSTOMER), chủ yếu trên điện thoại, qua cổng `/portal`:** xem tiến độ và ảnh công trình đã duyệt, duyệt bản thiết kế theo phiên bản, duyệt phát sinh, xác nhận nghiệm thu, gửi yêu cầu bảo hành. Chỉ thấy dự án của mình.

**Người đánh giá quan trọng nhất là hội đồng chấm đồ án tốt nghiệp HUST** (đã xác nhận). Họ gặp sản phẩm qua buổi demo, ảnh chụp màn hình trong quyển đồ án và có thể tự mở bản triển khai. Vì vậy mọi màn hình phải trông và hoạt động như phần mềm doanh nghiệp đang được dùng thật, không giống bài tập hay bản mẫu.

## Product Purpose

Đưa trọn vòng đời dự án nội thất, từ hợp đồng, thiết kế, dự toán, thi công, phát sinh, nghiệm thu, thanh toán tới bảo hành, lên một hệ thống. Hiện các công ty này trao đổi với khách qua Zalo, giấy tờ và Excel, nên dễ tranh chấp về phát sinh, khó theo dõi công nợ và chi phí thực tế so với dự toán.

Thành công nghĩa là: khách duyệt và xác nhận trực tiếp trên hệ thống, mọi thay đổi về tiền đều có lưu vết, doanh nghiệp nhìn được tiến độ, dòng tiền và chi phí của từng dự án; và hội đồng đánh giá đây là sản phẩm hoàn chỉnh, đúng khối lượng trong phiếu giao nhiệm vụ.

## Positioning

_Suy ra từ phiếu giao nhiệm vụ, chưa được sinh viên viết lại bằng lời của mình:_ khác với phần mềm quản lý chung (MISA AMIS, Base) và phần mềm xây dựng nước ngoài (Procore, Buildertrend), HouseF làm riêng cho quy trình nội thất Việt Nam và đưa khách hàng vào cùng hệ thống. Phát sinh được khách duyệt thì giá trị hợp đồng tự cập nhật và có lưu vết; nghiệm thu và đợt thanh toán gắn với xác nhận của khách; công nợ và chi phí thực tế (từ vật tư đã duyệt) so được với dự toán theo từng dự án.

## Operating Context

- Bàn làm việc văn phòng: bảng hạng mục dự toán, phiếu phát sinh, đợt thanh toán, báo cáo. Cần mật độ dữ liệu cao.
- Công trường: điện thoại, một tay, ánh sáng ngoài trời, mạng chập chờn; chụp và tải ảnh minh chứng.
- Khách hàng: mở link trên điện thoại để xem và duyệt, không quen phần mềm quản lý.
- Tài liệu đi kèm: biên bản nghiệm thu và phiếu phát sinh xuất PDF phía server (pdfmake).
- Thông báo thời gian thực qua Socket.IO khi có việc cần duyệt.

## Capabilities and Constraints

- Đã có từ GR2: dự án, thành viên, Gantt, nhiệm vụ (Kanban TODO → IN_PROGRESS → PENDING_REVIEW → DONE), minh chứng và chấm điểm, KPI, báo cáo, thông báo, nhật ký hoạt động.
- Phạm vi ĐATN (theo thứ tự làm): 1) hợp đồng, hạng mục, dự toán, phát sinh; 2) cổng khách hàng, duyệt thiết kế theo phiên bản; 3) nghiệm thu, thanh toán theo đợt, công nợ, biên bản PDF; 4) vật tư tối giản; 5) bảo hành tối giản.
- Không làm: app di động riêng, học máy, AI (hoãn, chỉ làm nếu xong 5 phân hệ trước 27/12).
- Điều hướng nội bộ và cổng khách hàng là hai khung riêng.
- Tiền: `Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })`, ví dụ `1.250.000 ₫`; ngày `dd/MM/yyyy`; cột số dùng `tabular-nums`.
- Màn hình của thợ và khách phải dùng tốt trên điện thoại.
- Thuật ngữ: hợp đồng, hạng mục, dự toán, phát sinh, nghiệm thu, đợt thanh toán, công nợ, vật tư, bảo hành, minh chứng.
- Mốc: demo 24/12/2026, thầy xác nhận 27/12/2026, nộp quyển 12/01/2027, bảo vệ 25–31/01/2027.

## Brand Commitments

- Tên sản phẩm: **HouseF** (giữ nguyên).
- Giọng văn: như một phần mềm doanh nghiệp thật, toàn bộ bằng tiếng Việt. Nhãn nút ghi đúng việc sẽ xảy ra (ví dụ "Duyệt phát sinh 12.500.000 ₫").
- Giao diện (màu, font, layout) do sinh viên tự thiết kế và ghi vào `DESIGN.md`. Claude không tự chọn hay đổi các giá trị này. Nguyên tắc tham khảo: `docs/datn/ui-guidelines.md`.

## Evidence on Hand

- Không có dữ liệu, khách hàng hay công ty thật. Không bịa lời chứng thực, số liệu hay tên khách hàng thật.
- Dữ liệu mẫu phải nghe như thật trong bối cảnh Việt Nam (ví dụ "Căn hộ Vinhomes Ocean Park – anh Tuấn", "Tủ bếp acrylic"), không dùng "John Doe", "Acme", "Dự án 1".
- Biểu mẫu thực tế (dự toán, phiếu phát sinh, biên bản nghiệm thu): chưa thu thập; dự kiến dùng biểu mẫu công khai.

## Product Principles

1. Trông và hoạt động như phần mềm doanh nghiệp đang chạy thật, vì hội đồng chấm qua demo và ảnh chụp màn hình.
2. Tiền phải rõ ràng và có lưu vết: mọi thay đổi giá trị đều thấy được ai đổi, lúc nào, vì sao.
3. Mỗi phiếu duyệt cho thấy đang ở bước nào, ai phải làm gì tiếp, và lịch sử duyệt.
4. Dữ liệu đọc rõ hơn trang trí: mật độ cao cho văn phòng, gọn và dễ bấm cho điện thoại.
5. Chỉ làm đúng phạm vi trong phiếu giao nhiệm vụ, không thêm tính năng "bánh vẽ".

## Accessibility & Inclusion

- Tương phản chữ thường tối thiểu 4,5:1; chữ nhỏ nhất 12 px.
- Trên điện thoại: vùng bấm tối thiểu 44 px, chữ trong ô nhập 16 px.
- Trạng thái luôn có chữ đi kèm, không chỉ dựa vào màu.
- Dấu tiếng Việt hiển thị đầy đủ.
