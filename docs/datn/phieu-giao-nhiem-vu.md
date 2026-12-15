# Phiếu giao nhiệm vụ ĐATN (bản đã nộp)

Chép nguyên văn từ file Excel "Phụ lục 01. Phiếu Giao nhiệm vụ DATN" (sheet "Cử nhân"; đã bỏ thông tin cá nhân), nộp cho thầy khoảng 08/10/2026. Hạn cập nhật phiếu trên QLĐT (01/11/2026) đã qua, nên đây là phạm vi chính thức. **Điểm "khối lượng công việc" được chấm bằng cách so với phiếu này.**

- Sinh viên, GVHD: xem `CLAUDE.local.md` (chỉ có trên máy sinh viên). Hệ Cử nhân, kỳ 2026.1
- Thời gian làm ĐATN: 07/09/2026 – 12/01/2027

## 1. Tên đề tài

Xây dựng hệ thống quản lý dự án thiết kế - thi công nội thất

## 2. Lĩnh vực

Phần mềm doanh nghiệp (chỉ chọn một lĩnh vực)

## 3. Mục tiêu

### 3.1. Kiến thức

- Quy trình nghiệp vụ trọn vòng đời dự án thiết kế - thi công nội thất: hợp đồng, thiết kế, dự toán, thi công, phát sinh, nghiệm thu, thanh toán, bàn giao và bảo hành;
- Quy trình phát triển phần mềm doanh nghiệp: khảo sát, phân tích, thiết kế, cài đặt, kiểm thử và triển khai;
- Thiết kế hệ thống có nhiều nhóm người dùng (nội bộ doanh nghiệp và khách hàng), phân quyền theo vai trò và theo dự án;
- Thiết kế cơ sở dữ liệu quan hệ cho dữ liệu tài chính: đảm bảo toàn vẹn và lưu vết thay đổi.

### 3.2. Công nghệ

- Frontend: ReactJS, Tailwind CSS;
- Backend: Node.js, Express, Sequelize ORM, PostgreSQL; Socket.IO; JWT;
- Supabase Storage lưu trữ bản thiết kế, ảnh công trình; sinh tài liệu PDF (biên bản nghiệm thu, phiếu phát sinh);
- Kiểm thử tự động với Jest, Supertest;
- CI/CD với GitHub Actions; triển khai trên Vercel, Render.

### 3.3. Kỹ năng

- Khảo sát, phỏng vấn người dùng và phân tích nghiệp vụ;
- Tìm kiếm, tổng hợp thông tin từ nhiều nguồn; xác định yếu tố trọng tâm, thứ tự ưu tiên;
- Thiết kế và phát triển ứng dụng full-stack, quản lý mã nguồn với Git;
- Viết báo cáo kỹ thuật, trình bày và thuyết trình; tự lập kế hoạch và quản lý thời gian.

### 3.4. Sản phẩm kỳ vọng

- Hệ thống web quản lý dự án thiết kế - thi công nội thất, phát triển tiếp từ hệ thống HouseF của học phần GR2, bổ sung vai trò Khách hàng;
- Cổng khách hàng: theo dõi tiến độ và ảnh công trình, duyệt bản thiết kế theo phiên bản, duyệt phát sinh, xác nhận nghiệm thu, gửi yêu cầu bảo hành;
- Quản lý hợp đồng, hạng mục, dự toán và phát sinh (giá trị hợp đồng tự động cập nhật khi phát sinh được duyệt);
- Quản lý nghiệm thu và thanh toán theo đợt, theo dõi công nợ, xuất biên bản nghiệm thu PDF;
- Quản lý đề xuất vật tư, chi phí thực tế so với dự toán; quản lý bảo hành sau bàn giao;
- Hệ thống được triển khai trên Internet; quyển đồ án, mã nguồn và tài liệu hướng dẫn sử dụng.

### 3.5. Vấn đề thực tiễn

- Tại các doanh nghiệp thiết kế - thi công nội thất vừa và nhỏ, việc trao đổi với khách hàng (duyệt thiết kế, phát sinh, nghiệm thu, thanh toán) chủ yếu qua Zalo, giấy tờ và Excel, dễ dẫn tới tranh chấp về phát sinh, khó theo dõi công nợ và chi phí thực tế so với dự toán;
- Đồ án đưa toàn bộ vòng đời dự án, từ hợp đồng tới bảo hành, lên một hệ thống: khách hàng duyệt và xác nhận trực tiếp, mọi thay đổi đều được lưu vết, doanh nghiệp nắm được tiến độ, dòng tiền và chi phí của từng dự án.

## 4. Nội dung và kế hoạch (17 tuần, tuần 1 bắt đầu 07/09/2026)

| Nội dung | Tuần | Chi tiết |
| --- | --- | --- |
| 1. Tìm hiểu tổng quan bài toán | 1–3 | Khảo sát quy trình thực tế (hợp đồng, dự toán, phát sinh, nghiệm thu, thanh toán, vật tư, bảo hành), thu thập biểu mẫu thực tế (bảng dự toán, phiếu phát sinh, biên bản nghiệm thu); khảo sát phần mềm hiện có (MISA AMIS, Base, Procore, Buildertrend...); rà soát HouseF (GR2), xác định phạm vi mở rộng |
| 2. Tìm hiểu công nghệ | 2–4 | Mô hình phân quyền nhiều bên, kiểm soát truy cập dữ liệu theo dự án cho khách hàng; thư viện sinh PDF phía server; Jest, Supertest; GitHub Actions; củng cố React, Node/Express, Sequelize, Supabase, Socket.IO |
| 3. Phân tích thiết kế | 3–7 | Use case cho vai trò Khách hàng và các phân hệ mới; CSDL: hợp đồng, hạng mục, phát sinh, đợt thanh toán, nghiệm thu, vật tư, bảo hành, phiên bản thiết kế; luồng trạng thái phiếu phát sinh, nghiệm thu, đợt thanh toán, đề xuất vật tư, yêu cầu bảo hành; API và giao diện cổng khách hàng |
| 4. Xây dựng chương trình | 6–14 | Phân hệ hợp đồng, hạng mục, dự toán, phát sinh; cổng khách hàng (tiến độ, ảnh, duyệt thiết kế theo phiên bản, duyệt phát sinh); nghiệm thu và thanh toán theo đợt, công nợ, biên bản PDF; vật tư (đề xuất, duyệt, chi phí thực tế so với dự toán) và bảo hành; triển khai trên Vercel, Render, Supabase |
| 5. Thử nghiệm và đánh giá | 12–17 | Kiểm thử tự động API; kiểm thử phân quyền khách hàng; kiểm thử luồng hoàn chỉnh từ hợp đồng, phát sinh, nghiệm thu, thanh toán tới bảo hành; chạy thử với dữ liệu dự án thực tế, lấy phản hồi người dùng; hoàn thiện quyển và slide |
