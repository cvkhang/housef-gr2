# Manual Test Plan - Housef Website

## 1. Mục tiêu

Manual test plan này bao phủ toàn bộ website Housef hiện tại: xác thực, dashboard, dự án, công việc, upload minh chứng, nghiệm thu, KPI/report, người dùng, thông báo, nhật ký hoạt động, phân quyền, responsive, bảo mật và các luồng lỗi thường gặp.

Phạm vi kiểm thử dựa trên code hiện có:

- Frontend React/Vite: `/login`, `/dashboard`, `/projects`, `/projects/:projectId`, `/tasks`, `/tasks/:taskId`, `/users`, `/reports`, `/activity-log`, `/settings`.
- Backend REST API: `/api/v1/auth`, `/users`, `/projects`, `/tasks`, `/evidences`, `/notifications`, `/activity-logs`, `/reports`.
- Vai trò: `ADMIN`, `MANAGER`, `STAFF`, `BOD`.
- Chi nhánh: `NORTH`, `CENTRAL`, `SOUTH`.
- Task status: `TODO`, `IN_PROGRESS`, `PENDING_REVIEW`, `DONE`, `CANCELLED`.
- Project status: `PLANNING`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`.

## 2. Tiêu chí pass/fail

Một test case được xem là pass khi:

- UI hiển thị đúng dữ liệu, đúng trạng thái loading/empty/error.
- API trả đúng status, payload và không để lộ dữ liệu ngoài quyền.
- Dữ liệu sau thao tác được cập nhật đúng trên danh sách, chi tiết, dashboard, report, notification và activity log liên quan.
- Không có lỗi console nghiêm trọng, không reload trắng trang, không mất dữ liệu không mong muốn.
- Responsive không vỡ layout ở desktop, tablet, mobile.
- Tiếng Việt hiển thị đúng encoding, không bị mojibake.

Một test case fail khi có bất kỳ lỗi nào:

- Sai phân quyền hoặc người dùng có thể thao tác ngoài quyền.
- Sai state machine của project/task.
- Upload nhận file sai loại/kích thước hoặc không lưu được link xem lại.
- Report/KPI sai công thức hoặc không đồng bộ sau nghiệm thu.
- UI không thể hoàn tất luồng nghiệp vụ chính.

## 3. Môi trường test

### 3.1. Local

- Backend: chạy trong `server`, script `npm run dev` hoặc `npm start`.
- Frontend: chạy trong `client`, script `npm run dev`.
- API base URL frontend: `VITE_API_URL`, mặc định `http://localhost:3000/api/v1`.
- Database: Supabase PostgreSQL hoặc DB test đã chạy schema/seed.
- Storage: Supabase Storage test bucket có quyền upload/read phù hợp.

### 3.2. Browser và thiết bị

Test tối thiểu:

- Desktop: Chrome latest, Edge latest, Firefox latest, viewport `1440x900`.
- Tablet: viewport `768x1024` và `1024x768`.
- Mobile: Chrome Android hoặc Safari iOS, viewport `390x844` và `360x800`.
- Upload camera: test trên thiết bị thật nếu có thể, vì `capture="environment"` không phản ánh đầy đủ trên desktop.

## 4. Test data cần chuẩn bị

### 4.1. Tài khoản

| Role | Điều kiện dữ liệu | Mục đích |
|---|---|---|
| ADMIN | Active, có quyền quản trị | CRUD user, xem toàn hệ thống, kiểm phân quyền |
| MANAGER | Active, quản lý ít nhất 2 project | CRUD project/task, nghiệm thu, report |
| STAFF A | Active, là member/assignee của project A | Cập nhật task, upload evidence, comment |
| STAFF B | Active, không thuộc project A | Kiểm data isolation |
| BOD | Active | Read-only dashboard/report/project/task |
| LOCKED USER | Status `LOCKED` | Kiểm không login được |

### 4.2. Project

Tạo tối thiểu:

- 1 project `PLANNING`, chưa có member.
- 1 project `PLANNING`, đã có member.
- 1 project `IN_PROGRESS`, có task đủ các trạng thái.
- 1 project `COMPLETED`.
- 1 project `CANCELLED`.
- Mỗi branch `NORTH`, `CENTRAL`, `SOUTH` có ít nhất 1 project.
- Project có đủ dữ liệu khách hàng, địa chỉ, budget, actual cost, notes.
- Project thiếu dữ liệu optional để kiểm empty/fallback.

### 4.3. Task

Tạo tối thiểu:

- Task ở đủ status: `TODO`, `IN_PROGRESS`, `PENDING_REVIEW`, `DONE`, `CANCELLED`.
- Task ở đủ priority: `LOW`, `MEDIUM`, `HIGH`, `URGENT`.
- Task quá hạn, task đúng hạn, task chưa có due date.
- Task có assignee, task chưa có assignee.
- Task có attachment, evidence, comment, review history.
- Task bị reject 1 lần và task bị reject từ 2 lần trở lên để kiểm KPI.

### 4.4. File upload

Chuẩn bị:

- `jpg`, `jpeg`, `png`, `pdf` hợp lệ dưới 10MB.
- Ảnh lớn hơn 2MB để kiểm nén client.
- File hợp lệ gần 10MB.
- File lớn hơn 10MB.
- File sai loại: `exe`, `mp4`, `heic`, `txt`.
- Bộ 11 file để kiểm giới hạn upload 10 file/lần.

## 5. Ma trận phân quyền route

| Route | ADMIN | MANAGER | STAFF | BOD |
|---|---:|---:|---:|---:|
| `/login` | Public | Public | Public | Public |
| `/dashboard` | Xem | Xem | Xem cá nhân | Xem tổng quan |
| `/projects` | Xem/tạo/sửa/xóa | Xem/tạo/sửa project được quyền | Xem project là member | Xem read-only |
| `/projects/:id` | Full | Quản lý project được quyền | Xem project là member | Xem read-only |
| `/tasks` | Full | Quản lý task được quyền | Xem/cập nhật task được giao | Xem read-only |
| `/tasks/:id` | Full | Edit/review task được quyền | Upload/comment task được giao | Xem read-only |
| `/users` | Full | Không được truy cập | Không được truy cập | Không được truy cập |
| `/reports` | Xem/export | Xem/export theo quyền | Không được truy cập | Xem/export |
| `/activity-log` | Xem | Xem theo quyền | Không được truy cập | Xem |
| `/settings` | Placeholder | Placeholder | Placeholder | Placeholder |

Ghi chú kiểm thử quan trọng: BOD theo đặc tả là read-only. Bất kỳ nút sửa/xóa/tạo/duyệt nào hoạt động được với BOD đều là lỗi phân quyền.

## 6. Smoke test bắt buộc sau mỗi build

| ID | Luồng | Bước kiểm thử | Kết quả mong đợi |
|---|---|---|---|
| SMK-01 | Health/API | Mở frontend, server health check hoạt động | Không trắng trang, không lỗi CORS |
| SMK-02 | Login/logout | Login bằng ADMIN, logout | Vào dashboard thành công, logout về `/login` |
| SMK-03 | Route guard | Mở `/dashboard` khi chưa login | Redirect về `/login` |
| SMK-04 | Dashboard | Vào `/dashboard` | KPI cards, project list, activity feed load đúng |
| SMK-05 | Project list | Vào `/projects`, filter status/branch | Danh sách đổi đúng, không lỗi |
| SMK-06 | Project detail | Mở 1 project, chuyển Kanban/Timeline | Chi tiết, task, Gantt/Burndown hiển thị |
| SMK-07 | Task matrix | Vào `/tasks`, filter project/priority | Kanban load đúng lane và task |
| SMK-08 | Task lifecycle | STAFF chuyển `TODO -> IN_PROGRESS`, upload evidence | Task sang `PENDING_REVIEW` |
| SMK-09 | Review | MANAGER approve task pending review | Task sang `DONE`, review xuất hiện |
| SMK-10 | Notifications | Mở chuông, mark read/all | Unread count cập nhật |
| SMK-11 | Reports | Mở `/reports`, đổi tab, export | Chart/table load, tải CSV |
| SMK-12 | Users | ADMIN mở `/users`, search/filter | List user hoạt động |

## 7. Test cases chi tiết

### 7.1. Authentication

| ID | Test case | Bước kiểm thử | Kết quả mong đợi |
|---|---|---|---|
| AUTH-01 | Login thành công | Nhập email/password đúng của từng role | Lưu token/user, chuyển vào dashboard |
| AUTH-02 | Sai mật khẩu | Nhập đúng email, sai password | Hiển thị lỗi, không tạo session |
| AUTH-03 | Email sai format | Nhập email không hợp lệ | Form/API báo lỗi, không login |
| AUTH-04 | User bị khóa | Login bằng `LOCKED USER` | Bị từ chối, thông báo rõ ràng |
| AUTH-05 | Logout | Bấm logout trên Topbar | Xóa session, về `/login`, back không vào lại protected page |
| AUTH-06 | Refresh session | Login xong refresh browser | Vẫn giữ trạng thái đăng nhập nếu token còn hạn |
| AUTH-07 | Token invalid/expired | Sửa/xóa token trong storage rồi gọi API | Bị logout hoặc báo 401, không crash |
| AUTH-08 | Direct protected URL | Chưa login mở `/projects/1` | Redirect `/login`, sau login quay về đúng nơi nếu app hỗ trợ |

### 7.2. App shell, navigation, global UI

| ID | Test case | Bước kiểm thử | Kết quả mong đợi |
|---|---|---|---|
| NAV-01 | Sidebar desktop | Mở/thu sidebar | Layout ổn định, active menu đúng route |
| NAV-02 | Topbar user info | Login từng role | Tên, role, avatar fallback đúng |
| NAV-03 | Unknown route | Mở `/abc-not-found` | Redirect về `/` rồi `/dashboard` |
| NAV-04 | Search global | Nhập ô search topbar | Không gây lỗi; nếu chưa implement thì không tạo kết quả giả |
| NAV-05 | Encoding tiếng Việt | Rà toàn bộ label/menu/toast | Không xuất hiện chữ lỗi kiểu `Tá»•ng Quan`, `Dá»± Ãn` |
| NAV-06 | Toast/loading | Thực hiện mutation thành công/thất bại | Toast đúng trạng thái, button disabled khi pending |
| NAV-07 | Server wakeup | Mở app khi server lạnh/chậm | App hiển thị trạng thái hợp lý, tự retry hoặc không crash |

### 7.3. Dashboard

| ID | Test case | Bước kiểm thử | Kết quả mong đợi |
|---|---|---|---|
| DASH-01 | KPI cards | So sánh số active projects, pending reviews, overdue, completed với DB/API | Số liệu đúng theo role |
| DASH-02 | Empty state project | Dùng account không có project | Hiển thị empty state đúng |
| DASH-03 | Project link | Click project trong dashboard | Điều hướng tới `/projects/:id` |
| DASH-04 | Activity preview | Tạo/sửa task rồi quay dashboard | Activity mới xuất hiện trong top 3 hoặc sau refetch |
| DASH-05 | Role greeting | Login ADMIN/MANAGER/STAFF/BOD | Nội dung mô tả đúng role |
| DASH-06 | Loading skeleton | Làm chậm API | Skeleton hiển thị, sau đó thay bằng data |
| DASH-07 | Error handling | Ngắt API dashboard | UI báo lỗi/empty hợp lý, không trắng trang |

### 7.4. Projects list

| ID | Test case | Bước kiểm thử | Kết quả mong đợi |
|---|---|---|---|
| PRJ-01 | Load list | Mở `/projects` | Table/card hiển thị tên, client, branch, lead, timeline, status |
| PRJ-02 | Filter status | Chọn từng status | List chỉ còn project đúng status, page reset về 1 |
| PRJ-03 | Filter branch | Chọn `NORTH/CENTRAL/SOUTH` | List đúng branch |
| PRJ-04 | Sort | Click sort theo name/manager/time/status | Sort asc/desc đúng, ổn định với dữ liệu trùng |
| PRJ-05 | Pagination | Tạo trên 10 project, chuyển page | Page count, prev/next và số hiển thị đúng |
| PRJ-06 | Empty filter | Chọn filter không có kết quả | Empty state đúng, không giữ dữ liệu cũ |
| PRJ-07 | Create project valid | ADMIN/MANAGER tạo project có name, branch, client email hợp lệ | Project mới xuất hiện, activity log có CREATE |
| PRJ-08 | Missing name/branch | Submit form thiếu name hoặc branch | Bị chặn bởi form/API, thông báo rõ |
| PRJ-09 | Invalid client email | Nhập email khách hàng sai format | Bị chặn |
| PRJ-10 | Invalid budget | Nhập budget không phải số hoặc âm nếu business không cho phép | Bị chặn hoặc xử lý rõ |
| PRJ-11 | Role create restriction | STAFF/BOD mở trực tiếp hoặc bấm tạo nếu thấy nút | Không tạo được project |
| PRJ-12 | Open row | Click project row | Điều hướng đúng project detail |

### 7.5. Project detail, members, status

| ID | Test case | Bước kiểm thử | Kết quả mong đợi |
|---|---|---|---|
| PRJD-01 | Detail info | Mở project đủ dữ liệu | Header, branch, client, construction info, budget, actual cost, notes đúng |
| PRJD-02 | Optional empty | Mở project thiếu optional | Hiển thị fallback, không `undefined/null` |
| PRJD-03 | Edit project | Sửa name, client, dates, actual cost, notes | Lưu thành công, detail/list/report cập nhật |
| PRJD-04 | Delete project | Bấm xóa, cancel confirm | Không xóa |
| PRJD-05 | Delete confirm | Bấm xóa, confirm | Project không còn trong list, redirect `/projects`, activity có DELETE |
| PRJD-06 | Status PLANNING -> IN_PROGRESS no member | Project chưa có member, đổi status | Bị chặn theo state machine |
| PRJD-07 | Status PLANNING -> IN_PROGRESS with member | Project có member, đổi status | Thành công |
| PRJD-08 | Status IN_PROGRESS -> COMPLETED còn task active | Project còn `TODO/IN_PROGRESS/PENDING_REVIEW` | Bị chặn |
| PRJD-09 | Status IN_PROGRESS -> COMPLETED all done/cancelled | Tất cả task `DONE/CANCELLED` | Thành công |
| PRJD-10 | Cancel project | Đổi status `CANCELLED` | Project cancelled, task chưa DONE chuyển `CANCELLED` nếu backend yêu cầu |
| PRJD-11 | Members modal load | Mở members | Danh sách member sort theo role, available users không gồm member hiện tại |
| PRJD-12 | Add member | Chọn role và thêm user | Member xuất hiện, không duplicate |
| PRJD-13 | Change member role | Đổi `WORKER -> LEAD` | Role cập nhật ở modal và project lead card |
| PRJD-14 | Remove member | Xóa member | Member biến khỏi danh sách, available users có lại user |
| PRJD-15 | Members permission | STAFF/BOD thao tác add/remove/change role | Không được phép |
| PRJD-16 | Kanban tab | Mở tab Kanban | Task group đúng lane |
| PRJD-17 | Timeline tab | Mở tab Timeline | Gantt + Burndown hiển thị, không overflow vỡ layout |
| PRJD-18 | Invalid id | Mở `/projects/999999` | Hiển thị not found, có link quay lại |

### 7.6. Tasks matrix

| ID | Test case | Bước kiểm thử | Kết quả mong đợi |
|---|---|---|---|
| TASK-01 | Load Kanban | Mở `/tasks` | Các lane task hiển thị đúng status |
| TASK-02 | Filter project multi-select | Chọn 1 hoặc nhiều project | Chỉ hiện task thuộc project đã chọn |
| TASK-03 | Filter priority multi-select | Chọn priority | Chỉ hiện task đúng priority |
| TASK-04 | Combine filters | Chọn project + priority | Kết quả là giao của các filter |
| TASK-05 | Create task with one selected project | Chọn đúng 1 project, bấm thêm | Tạo được task |
| TASK-06 | Create task without project | Không chọn project, bấm thêm/inline add | Bị yêu cầu chọn project |
| TASK-07 | Inline add with multiple projects | Chọn nhiều project, inline add | Bị chặn vì không xác định project |
| TASK-08 | Drag/drop valid transition | Kéo task `TODO -> IN_PROGRESS` | Status cập nhật, lane đổi, activity/notification tạo |
| TASK-09 | Drag/drop invalid transition | Kéo `IN_PROGRESS -> PENDING_REVIEW` khi chưa evidence | Bị chặn |
| TASK-10 | STAFF visibility | STAFF chỉ thấy task được giao/được quyền | Không thấy task của STAFF khác hoặc project ngoài quyền |
| TASK-11 | Loading/error | Làm chậm/ngắt API | Skeleton hoặc empty/error đúng |

### 7.7. Task create/edit/delete

| ID | Test case | Bước kiểm thử | Kết quả mong đợi |
|---|---|---|---|
| TFORM-01 | Create valid | Nhập title, description, priority, due date | Task tạo thành công |
| TFORM-02 | Missing title | Submit thiếu title | Form/API chặn |
| TFORM-03 | Optional evidence on create | Tạo task kèm nhiều file | Task tạo, evidence upload và hiển thị ở detail |
| TFORM-04 | Edit title/description | MANAGER sửa task detail | Lưu thành công, toast success |
| TFORM-05 | Edit due date/priority | Sửa ngày hạn, priority | UI và API cập nhật |
| TFORM-06 | Edit assignee | Sửa assignee trong project members | Assignee mới nhận notification nếu backend hỗ trợ |
| TFORM-07 | Cancel edit | Sửa nhưng bấm hủy | Dữ liệu quay về ban đầu |
| TFORM-08 | Delete task cancel | Bấm xóa nhưng cancel confirm | Không xóa |
| TFORM-09 | Delete task confirm | Confirm xóa | Task biến khỏi list/project detail, activity có DELETE |
| TFORM-10 | Permission edit/delete | STAFF/BOD thử edit/delete | Không được phép |

### 7.8. Task detail lifecycle

| ID | Test case | Bước kiểm thử | Kết quả mong đợi |
|---|---|---|---|
| LIFE-01 | Open task modal/page | Click task card hoặc mở `/tasks/:id` | Detail overlay/page load đúng, back/close quay lại đúng |
| LIFE-02 | TODO state | Task `TODO` | Hiển thị nút bắt đầu |
| LIFE-03 | TODO -> IN_PROGRESS | STAFF/assignee bấm bắt đầu | Status sang `IN_PROGRESS` |
| LIFE-04 | IN_PROGRESS state | Task `IN_PROGRESS` | Hiển thị nút nộp báo cáo nghiệm thu |
| LIFE-05 | Submit evidence | Upload ít nhất 1 file | Evidence lưu, status tự sang `PENDING_REVIEW` |
| LIFE-06 | Pending review staff view | STAFF mở task `PENDING_REVIEW` | Không thấy nút approve/reject, thấy trạng thái chờ |
| LIFE-07 | Pending review manager approve | MANAGER chọn approve, chấm quality/evidence | Task sang `DONE`, review hiển thị |
| LIFE-08 | Pending review manager reject | MANAGER reject có comment | Task về `IN_PROGRESS`, rejection count tăng |
| LIFE-09 | Reject without comment | Bỏ trống lý do reject | Bị chặn |
| LIFE-10 | DONE state | Task `DONE` | Không cho upload/review lại nếu business không cho phép |
| LIFE-11 | CANCELLED state | Task `CANCELLED` | Không có action lifecycle không hợp lệ |
| LIFE-12 | Submission batches | Evidence trước/sau review | Timeline chia batch đúng thứ tự thời gian |
| LIFE-13 | Comment | Gửi comment có nội dung | Comment xuất hiện, notification/activity tạo |
| LIFE-14 | Empty comment | Gửi comment rỗng | Bị chặn |
| LIFE-15 | Attachment upload | MANAGER upload attachment | File xuất hiện, tải/xem được |
| LIFE-16 | Attachment no file | Submit upload không chọn file | Không gọi API, không crash |

### 7.9. Evidence upload

| ID | Test case | Bước kiểm thử | Kết quả mong đợi |
|---|---|---|---|
| UP-01 | Upload jpg/png/pdf valid | Chọn file hợp lệ dưới 10MB | Preview/list đúng, upload thành công |
| UP-02 | Camera capture mobile | Bấm "Mở máy ảnh" trên mobile | Mở camera sau hoặc file picker phù hợp |
| UP-03 | Image compression | Chọn ảnh lớn hơn 2MB | File được nén, vẫn xem được, không vượt giới hạn backend |
| UP-04 | Remove preview | Chọn nhiều file rồi xóa 1 preview | File bị loại khỏi payload |
| UP-05 | Upload progress | Upload file lớn | Progress bar tăng tới 100% |
| UP-06 | Invalid file type | Upload `exe/mp4/txt/heic` | Backend từ chối, UI báo lỗi |
| UP-07 | Over 10MB | Upload file >10MB | Backend từ chối, không đổi status |
| UP-08 | More than 10 files | Chọn 11 file | Chỉ nhận tối đa 10 hoặc báo lỗi rõ |
| UP-09 | Upload during pending | Đang upload thì bấm đóng/submit lại | Không gửi duplicate, không mất trạng thái |
| UP-10 | Storage URL | Mở file evidence trong detail/review | Link mở được hoặc bị chặn có thông báo phù hợp |

### 7.10. Review và KPI

| ID | Test case | Bước kiểm thử | Kết quả mong đợi |
|---|---|---|---|
| KPI-01 | Approve scores 1-5 | Chọn từng mức sao quality/evidence | Payload 1-5 đúng, UI highlight đúng |
| KPI-02 | Approve creates review | Approve task pending | Tạo `APPROVED`, task `DONE`, completed_at có giá trị |
| KPI-03 | Reject creates review | Reject task pending | Tạo `REJECTED`, task `IN_PROGRESS`, comment bắt buộc |
| KPI-04 | Timeliness on time | Task submitted <= due date | Timeliness score 100 |
| KPI-05 | Timeliness 1 day late | Submitted trễ 1 ngày | Score 85 |
| KPI-06 | Timeliness 2-3 days late | Submitted trễ 2 hoặc 3 ngày | Score 65 |
| KPI-07 | Timeliness 4-7 days late | Submitted trễ 4 đến 7 ngày | Score 40 |
| KPI-08 | Timeliness >7 days late | Submitted trễ trên 7 ngày | Score 15 |
| KPI-09 | First pass 0 reject | rejection_count = 0 | First-time pass score 100 |
| KPI-10 | First pass 1 reject | rejection_count = 1 | First-time pass score 50 |
| KPI-11 | First pass >=2 reject | rejection_count >= 2 | First-time pass score 20 |
| KPI-12 | Final score formula | So sánh công thức weighted | `quality*20*0.3 + timeliness*0.3 + pass*0.2 + evidence*20*0.2` |
| KPI-13 | Report sync | Approve xong mở Reports | KPI/table/chart cập nhật sau refresh |

### 7.11. User management

| ID | Test case | Bước kiểm thử | Kết quả mong đợi |
|---|---|---|---|
| USER-01 | ADMIN access | ADMIN mở `/users` | List hiển thị |
| USER-02 | Non-admin access | MANAGER/STAFF/BOD mở `/users` trực tiếp | Bị chặn/403/redirect |
| USER-03 | Search | Search tên/email/chức vụ | List lọc đúng |
| USER-04 | Filter role/status/branch | Chọn từng filter | List đúng, page reset |
| USER-05 | Sort columns | Sort name/role/branch/department/status | Kết quả đúng |
| USER-06 | Pagination | Có hơn 12 user | Prev/next/page hoạt động |
| USER-07 | Create valid user | Nhập fullName, email, password >=6, role, branch | User tạo thành công |
| USER-08 | Invalid email | Nhập email sai | Bị chặn |
| USER-09 | Weak password | Password <6 ký tự | Bị chặn |
| USER-10 | Duplicate email | Tạo email đã tồn tại | API báo lỗi rõ, không duplicate |
| USER-11 | Edit without password | Edit user, để password trống | Không đổi password |
| USER-12 | Edit role/department/branch/status | Sửa từng trường | Data cập nhật đúng |
| USER-13 | Lock user | Bấm lock | Status `LOCKED`, user không login được |
| USER-14 | Unlock user | Bấm unlock | Status `ACTIVE`, user login lại được |
| USER-15 | Delete user | Confirm delete | User soft deleted/không còn trong list theo logic hiện tại |

### 7.12. Reports

| ID | Test case | Bước kiểm thử | Kết quả mong đợi |
|---|---|---|---|
| RPT-01 | Access allowed roles | ADMIN/MANAGER/BOD mở `/reports` | Load được report |
| RPT-02 | STAFF denied | STAFF mở `/reports` trực tiếp | Bị chặn nếu theo đặc tả |
| RPT-03 | KPI tab | Mở tab Nhân sự KPI | KPI cards/charts/table hiển thị đúng |
| RPT-04 | Staff radar | Click 1 nhân sự trong table | Radar hiển thị đúng nhân sự, đổi người cập nhật đúng |
| RPT-05 | Trend tab | Mở tab Xu hướng | Chart load, empty/error hợp lý |
| RPT-06 | Projects tab | Mở tab Tài chính & Tiến độ | Status chart, priority chart, waterfall, financial table đúng |
| RPT-07 | Refresh | Bấm refresh sau khi thay đổi dữ liệu | Data mới được fetch lại |
| RPT-08 | Export KPI | Bấm export ở KPI/trend | Tải file CSV đúng tên và nội dung |
| RPT-09 | Export projects | Bấm export ở Projects tab | Tải file CSV đúng loại |
| RPT-10 | Empty report | DB không có DONE task/project | Chart/table empty state rõ, không NaN |
| RPT-11 | Permission scope | MANAGER chỉ thấy project/task thuộc quyền nếu business yêu cầu | Không thấy dữ liệu ngoài quyền |

### 7.13. Notifications

| ID | Test case | Bước kiểm thử | Kết quả mong đợi |
|---|---|---|---|
| NOTI-01 | Empty state | Account không có notification | Dropdown empty đúng |
| NOTI-02 | Task assigned | MANAGER gán task cho STAFF | STAFF nhận notification `TASK_ASSIGNED` |
| NOTI-03 | Status changed | STAFF/MANAGER đổi status task | Người liên quan nhận `TASK_STATUS_CHANGED` |
| NOTI-04 | Evidence uploaded | STAFF upload evidence | MANAGER nhận `EVIDENCE_UPLOADED` |
| NOTI-05 | Review submitted | MANAGER approve/reject | STAFF nhận `REVIEW_SUBMITTED` |
| NOTI-06 | Comment added | User comment task | Người liên quan nhận `COMMENT_ADDED` |
| NOTI-07 | Unread badge | Có notification mới | Badge hiện đúng số, trên 9 hiện `9+` |
| NOTI-08 | Mark one read | Click notification unread | Mark read và navigate đúng task/project |
| NOTI-09 | Mark all read | Bấm đánh dấu tất cả | Badge về 0, list chuyển read |
| NOTI-10 | Outside click | Mở dropdown rồi click ngoài | Dropdown đóng |

### 7.14. Activity log

| ID | Test case | Bước kiểm thử | Kết quả mong đợi |
|---|---|---|---|
| ACT-01 | Access roles | ADMIN/MANAGER/BOD mở `/activity-log` | Load được |
| ACT-02 | STAFF denied | STAFF mở trực tiếp | Bị chặn/403 |
| ACT-03 | Group by date | Có activity nhiều ngày | Group Hôm nay/Hôm qua/ngày cụ thể đúng |
| ACT-04 | Filter entity type | Lọc `PROJECT`, `TASK`, `USER` | Chỉ hiện entity type tương ứng |
| ACT-05 | Pagination | Có hơn 30 records | Page/prev/next hoạt động |
| ACT-06 | Click entity | Click activity task/project | Navigate đúng detail |
| ACT-07 | Empty state | Filter không có data | Empty state đúng |
| ACT-08 | Immutable log | Thực hiện create/update/delete/review/comment/upload | Log append-only, không bị mất record cũ |

### 7.15. Settings placeholder

| ID | Test case | Bước kiểm thử | Kết quả mong đợi |
|---|---|---|---|
| SET-01 | Open settings | Mở `/settings` | Hiển thị `Settings (In Development)` hoặc thông báo tương đương |
| SET-02 | Role access | Mở bằng từng role | Không crash; nếu chưa triển khai, không có action giả |

## 8. Responsive và UI/UX

| ID | Test case | Viewport | Kết quả mong đợi |
|---|---|---|---|
| RESP-01 | Desktop shell | `1440x900` | Sidebar/topbar/main content không overlap |
| RESP-02 | Tablet shell | `768x1024` | Sidebar collapsed hoặc layout phù hợp, content đọc được |
| RESP-03 | Mobile shell | `390x844` | Không vỡ layout; navigation chính dùng được |
| RESP-04 | Kanban mobile | `390x844` | Kanban scroll ngang có kiểm soát, không làm mất header/action |
| RESP-05 | Table mobile | `390x844` | Table scroll ngang hoặc chuyển layout, không cắt nút quan trọng |
| RESP-06 | Modal mobile | `390x844` | Project/task/user/evidence/review modal vừa màn hình, scroll được |
| RESP-07 | Upload mobile | Thiết bị thật | Camera/file picker hoạt động, preview không tràn |
| RESP-08 | Long text | Tên project/task/user rất dài | Text truncate/wrap hợp lý, không tràn card/table |
| RESP-09 | Empty/loading/error | Mọi màn hình | Skeleton/empty/error không làm nhảy layout quá mức |

## 9. Accessibility checklist

| ID | Test case | Kết quả mong đợi |
|---|---|---|
| A11Y-01 | Keyboard navigation | Tab tới được input, button, select, modal actions |
| A11Y-02 | Focus visible | Focus state nhìn rõ |
| A11Y-03 | Modal focus | Khi mở modal, focus không bị lạc ra nền; đóng modal trả focus hợp lý |
| A11Y-04 | Button labels | Icon-only button có `title`/`aria-label` phù hợp |
| A11Y-05 | Form labels | Input/select có label rõ |
| A11Y-06 | Color contrast | Text chính, badge status, error/success đủ tương phản |
| A11Y-07 | Screen reader basics | Notification bell, upload, close modal có tên đọc được |

## 10. Security và negative tests

| ID | Test case | Bước kiểm thử | Kết quả mong đợi |
|---|---|---|---|
| SEC-01 | API without token | Gọi protected API không token | 401 |
| SEC-02 | Invalid token | Gọi API với token sai | 401 |
| SEC-03 | Role bypass route | Non-admin mở `/users` và gọi `/api/v1/users` | 403 hoặc không có dữ liệu |
| SEC-04 | STAFF cross-task access | STAFF B mở task của STAFF A bằng URL/API | 403/404, không lộ dữ liệu |
| SEC-05 | MANAGER cross-project mutation | Manager không quản project gọi update/delete | 403 |
| SEC-06 | BOD read-only | BOD gọi POST/PATCH/DELETE project/task/review/user | 403 |
| SEC-07 | Stored XSS | Nhập `<script>alert(1)</script>` vào name/comment/notes | Render text an toàn, script không chạy |
| SEC-08 | HTML injection | Nhập HTML vào description/comment | Không render HTML nguy hiểm |
| SEC-09 | File spoofing | Đổi đuôi `.exe` thành `.jpg` | Backend kiểm MIME và từ chối nếu không hợp lệ |
| SEC-10 | Oversized payload | Upload file >10MB hoặc JSON quá lớn | Bị từ chối, server không crash |
| SEC-11 | CORS | Gọi API từ origin không nằm trong `CLIENT_URL` | Bị chặn |
| SEC-12 | Sensitive data | Response user list/detail | Không trả password/hash/token |

## 11. Data integrity checklist

| ID | Test case | Kết quả mong đợi |
|---|---|---|
| DATA-01 | Soft delete project/user/task | Không xuất hiện trong list mặc định, dữ liệu liên quan xử lý đúng |
| DATA-02 | Pagination counts | `total`, `totalPages`, số row hiển thị đúng với filter |
| DATA-03 | Date formatting | Ngày hiển thị `vi-VN`, không lệch timezone ngoài mong đợi |
| DATA-04 | Currency formatting | Budget/actual cost hiển thị VND đúng |
| DATA-05 | Branch labels | `NORTH/CENTRAL/SOUTH` mapping đúng trên mọi màn hình |
| DATA-06 | Cache invalidation | Sau mutation, list/detail/dashboard/report liên quan cập nhật |
| DATA-07 | Duplicate submit | Double click submit không tạo duplicate record |
| DATA-08 | Back/forward browser | Điều hướng overlay/detail không mất context hoặc crash |
| DATA-09 | Network retry | Mất mạng giữa mutation | Không cập nhật UI giả thành công; có thể thử lại |

## 12. Regression suite đề xuất

### 12.1. Quick regression - 45 đến 60 phút

Chạy trước mỗi demo hoặc deploy nhỏ:

- `SMK-01` đến `SMK-12`.
- `AUTH-01`, `AUTH-02`, `AUTH-05`, `AUTH-08`.
- `PRJ-02`, `PRJ-07`, `PRJD-11`, `TASK-01`, `LIFE-03`, `LIFE-05`, `LIFE-07`.
- `USER-01`, `USER-07`, `RPT-03`, `NOTI-08`, `ACT-04`.
- `RESP-01`, `RESP-03`, `NAV-05`.

### 12.2. Full regression - 1 đến 2 ngày

Chạy trước release lớn:

- Toàn bộ test cases trong section 7 đến 11.
- Test trên ít nhất Chrome desktop và 1 mobile thật.
- Kiểm trực tiếp API bằng DevTools/Postman cho các case phân quyền và negative tests.
- So sánh KPI/report với query DB hoặc dữ liệu seed đã biết.

### 12.3. UAT theo vai trò

- ADMIN: user management, full audit, data correction, project/task management.
- MANAGER: project setup, assign member/task, monitor, review, report.
- STAFF: nhận việc, cập nhật tiến độ, upload ảnh hiện trường, đọc phản hồi, comment.
- BOD: xem dashboard/report/project/task ở chế độ read-only, export report.

## 13. Exit criteria

Có thể sign-off khi:

- 100% smoke test pass.
- Không còn lỗi P0/P1.
- P2 còn lại đã có workaround và được product owner chấp nhận.
- Các lỗi phân quyền, mất dữ liệu, sai KPI, sai upload đều đã được xử lý hoặc chặn release.
- Manual test evidence đã lưu: browser, role, timestamp, screenshot/video cho lỗi quan trọng.

## 14. Bug report template

```md
## Summary
[Mô tả ngắn lỗi]

## Environment
- URL:
- Browser/device:
- Role/account:
- Build/commit:

## Preconditions
[Dữ liệu cần có trước khi reproduce]

## Steps
1.
2.
3.

## Actual result
[Kết quả thực tế]

## Expected result
[Kết quả mong đợi]

## Evidence
[Screenshot/video/API response/console log]

## Severity
P0/P1/P2/P3

## Notes
[Ảnh hưởng, workaround nếu có]
```
