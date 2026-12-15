# NHẬN XÉT BẢN ĐẶC TẢ BAN ĐẦU - HOUSEF
> Ngày review: 2026-04-15
> Phiên bản review: system_docs.md v1.0

---

## 🟢 Điểm mạnh

1.  **Bài toán rõ ràng, thực tế:** Giải quyết đúng pain point – đứt gãy thông tin giữa văn phòng và hiện trường. Đây là nhu cầu rất cụ thể và có giá trị.

2.  **Tech Stack hợp lý & hiện đại:** React + Vite, Zustand, TanStack Query, Express, Sequelize, PostgreSQL – đây là một stack chuẩn production, các thư viện bổ trợ nhau tốt (Zustand cho global state nhẹ, TanStack Query cho server state).

3.  **Task State Machine được định nghĩa chặt chẽ:** Luồng trạng thái `TODO → IN_PROGRESS → PENDING_REVIEW → DONE` với điều kiện chuyển trạng thái rõ ràng (phải có evidence mới được review, phải có score mới được done). Đây là phần **tốt nhất** của bản đặc tả.

4.  **Phân quyền 4 vai trò rõ ràng:** ADMIN, MANAGER, STAFF, BOD – mỗi vai trò có scope hành động cụ thể, không chồng chéo.

5.  **Soft Delete** toàn bộ – đúng quyết định cho hệ thống quản lý dự án cần audit trail.

---

## 🟡 Điểm cần bổ sung / Cải thiện

### Về Database Schema

| Thiếu | Lý do cần bổ sung |
|---|---|
| **Bảng `Notifications`** | Đã nói dùng Socket.io bắn thông báo nhưng không có bảng lưu trữ. Cần persist notification để user xem lại khi offline. |
| **Bảng `Activity_Logs`** | Admin cần xem system logs (đã ghi ở phần Actor), nhưng không có bảng nào track "ai làm gì, lúc nào". |
| **Bảng `Comments` riêng** | `Task_Reviews` đang gộp chung review + comment. Nên tách ra: `Task_Comments` (trao đổi qua lại) vs `Task_Reviews` (đánh giá chính thức của Manager). Hiện tại khi Manager reject và "bắt buộc có comment lý do" – comment đó lưu ở đâu? |
| **Quan hệ `Project_Members`** | Không có bảng mapping User ↔ Project. Hiện tại chỉ có `manager_id` trên Project và `assignee_id` trên Task. Vậy BOD xem báo cáo project nào? Staff thuộc project nào? |

### Về Business Logic

-   **Không có luồng trạng thái cho Project:** Project có 4 status (`PLANNING, IN_PROGRESS, COMPLETED, CANCELLED`) nhưng không định nghĩa state machine như Task. Ai được chuyển? Điều kiện gì?
-   **Thiếu rule xóa/hủy:** Khi cancel Project thì Task bên trong xử lý thế nào? Task đang `IN_PROGRESS` có bị cancel theo không?
-   **Chấm điểm 0-100 nhưng thiếu ngữ cảnh:** Điểm này dùng để làm gì? Tính KPI nhân viên? Xuất báo cáo? Nếu vậy cần bảng/view tổng hợp.
-   **`department` trên User nhưng không dùng:** Schema có `department` (DESIGN, TECHNICAL, CONSTRUCTION) nhưng không có business rule nào liên quan. Task không có trường `department`. Vậy "giám sát luồng công việc giữa các bộ phận" implement thế nào?

### Về Tech Stack

-   **Supabase Auth + Custom Express Backend = phức tạp:** Đang dùng Supabase Auth để lấy JWT, nhưng lại tự build Express backend với Sequelize. Điều này có nghĩa phải sync user giữa Supabase Auth và bảng `Users` trong PostgreSQL. Cần clarify: dùng Supabase-hosted PostgreSQL hay self-hosted? Nếu Supabase-hosted thì sao không dùng luôn Supabase client SDK thay vì Express?
-   **Thiếu chiến lược Deployment:** Không đề cập deploy ở đâu (Vercel, VPS, Docker?), CI/CD pipeline, environment management.

### Về UI/UX

-   **Quá sơ sài:** Chỉ có 3 bullet points về theme/color. Thiếu hoàn toàn:
    - Wireframe hoặc mô tả các màn hình chính (Dashboard, Project Detail, Task Board, Evidence Upload...)
    - Responsive strategy (mobile-first cho thợ thi công ở công trường?)
    - Typography, spacing system, component library

---

## 🔴 Rủi ro chính

1.  **Mobile UX cho STAFF:** Thợ thi công sẽ dùng điện thoại ở công trường để chụp ảnh và upload minh chứng. Bản đặc tả chưa đề cập gì đến trải nghiệm mobile – đây là actor quan trọng nhất của hệ thống.

2.  **File upload giới hạn 5MB có thể quá nhỏ:** Ảnh chụp từ điện thoại hiện đại thường > 5MB. Cần xem xét nâng lên 10-15MB hoặc implement compression phía client.

3.  **Thiếu tính năng "báo cáo":** BOD được mô tả cần "xem báo cáo tổng quan" và "phân tích chiến lược", nhưng không có đặc tả nào về report: những metric nào, biểu đồ gì, export format nào?

---

## Tóm tắt đánh giá

Đây là một **bản đặc tả ở mức độ khá tốt cho giai đoạn khởi đầu** – đủ để bắt đầu code phần core (Auth, CRUD Project/Task, State Machine). Tuy nhiên, trước khi build cần bổ sung:

1.  **Schema cho Notifications, Activity Logs, Project Members, Comments**
2.  **Clarify kiến trúc Supabase** (dùng hosted DB hay tách?)
3.  **Định nghĩa cụ thể các màn hình UI** và chiến lược responsive/mobile
4.  **Business rules cho Project state + Department workflow**

---

> Trạng thái: ✅ Đã hoàn thành review → Chuyển sang refine `system_docs.md` v2.0
