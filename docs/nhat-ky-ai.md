# Nhật ký thay đổi do AI thực hiện

File này ghi lại mọi thay đổi mà AI (Claude Code, Codex, Cursor...) làm trong repo, để sinh viên đọc lại, hiểu và giải thích được khi bảo vệ. Quy tắc ghi nằm trong `AGENTS.md`, mục "Nhật ký".

Cách đọc: mục mới nhất ở trên cùng. Mỗi mục có: làm gì, vì sao, file chính, và "nên hiểu" (khái niệm cần nắm để trả lời hội đồng). Muốn xem chính xác code đã đổi: `git show <mã commit>`.

---

## 11/12/2026 · Server: chặn gán hàng loạt, kiểm tra quyền theo dự án, bỏ truy vấn N+1

- **Làm gì:**
  - Thêm `validatedBody(req)` (`server/src/middleware/validate.js`): controller chỉ chuyển xuống service các trường đã khai báo trong validator của route, thay cho `req.body`. Áp dụng cho tạo/sửa dự án, công việc, người dùng, đánh giá. Bổ sung vào validator các trường client vẫn gửi (`status` khi tạo thẻ nhanh, `actualCost`, `phone`, `position`...) để hành vi không đổi.
  - Thêm `assertCanViewProject(projectId, user)` trong `utils/project-auth.js`: ADMIN, BOD xem mọi dự án; vai trò khác phải là thành viên. Gọi ở chi tiết dự án, danh sách công việc của dự án, chi tiết công việc, bình luận, đính kèm, minh chứng, burndown. Báo cáo toàn công ty (`/reports/kpi`, `/projects`, `/export`, `/kpi/trend`) chỉ cho ADMIN, MANAGER, BOD.
  - Chuyển logic trang Tổng quan từ controller sang `report.service.js`; đếm task của 5 dự án bằng một truy vấn `GROUP BY` thay vì 2 truy vấn cho mỗi dự án; các phép đếm độc lập chạy song song bằng `Promise.all`. Chi tiết dự án lấy thống kê từ danh sách task đã tải, không đếm lại. Bỏ các khối `try/catch` lặp lại trong `report.controller.js`, để lỗi đi qua `errorHandler` chung.
  - Client: form tạo công việc không gửi `dueDate` rỗng (trước đây server trả 400 khi bỏ trống ngày).
  - Thêm 6 test trong `server/tests/api/project-access.test.js`.
- **Vì sao:** Trước đây `Task.create({ ...req.body })` nhận mọi trường, ví dụ quản lý gửi `projectId` để chuyển công việc sang dự án mình không quản lý, hoặc tự đặt `rejectionCount`. STAFF đổi id trên URL là xem được công việc, bình luận của dự án khác (lỗi IDOR). Trang Tổng quan chạy 10 truy vấn đếm cho 5 dự án.
- **File chính:** `server/src/middleware/validate.js`, `server/src/utils/project-auth.js`, `server/src/services/{task,project,comment,attachment,evidence,report}.service.js`, `server/src/controllers/*.controller.js`, `server/src/routes/{report,user,project,project-tasks,task}.routes.js`.
- **Nên hiểu:** mass assignment và cách chặn bằng danh sách trắng (whitelist); IDOR (Insecure Direct Object Reference) và vì sao phải kiểm tra quyền theo *dữ liệu*, không chỉ theo vai trò; truy vấn N+1 và cách gộp bằng `GROUP BY`. Khi thêm vai trò CUSTOMER, quyền của khách sẽ đặt cùng chỗ trong `project-auth.js`.
- **Kiểm tra:** 12/12 test server đạt (4 test mới thất bại trên code cũ, đạt sau khi sửa), lint server và client đạt.

---

## 11/12/2026 · Vá lỗ hổng thư viện, bỏ thư viện không dùng

- **Làm gì:** Chạy `yarn upgrade` để nâng các thư viện lên bản vá mới nhất *trong cùng khoảng phiên bản* đã khai báo ở `package.json` (không đổi phiên bản chính). Giữ nguyên `html2canvas-pro` vì bản mới đòi Node 24. Bỏ `uuid` và `strip-comments` ở server (thay `uuid` bằng `crypto.randomUUID()` có sẵn của Node), bỏ `@supabase/supabase-js` và file `src/lib/supabase.js` ở client (không nơi nào import). Bản `eslint-plugin-react-hooks` mới bắt thêm lỗi `setState` trong `useEffect` ở `TaskDetail`: chuyển sang nạp form khi bấm "Chỉnh sửa".
- **Vì sao:** `yarn audit` báo client 113 và server 279 cảnh báo (axios, react-router, express, multer, socket.io...). Sau khi nâng: client 0, server còn 1 high và một số moderate, đều nằm trong công cụ test (jest) hoặc phần đọc file zip của `exceljs` mà server không dùng (server chỉ *ghi* file Excel), nên chấp nhận.
- **File chính:** `client/yarn.lock`, `server/yarn.lock`, hai `package.json`, `server/src/services/{attachment,evidence}.service.js`, `client/src/features/tasks/pages/TaskDetail.jsx`.
- **Nên hiểu:** khác nhau giữa `^1.15.0` (nhận bản vá và tính năng phụ) và nâng phiên bản chính; lock file giữ đúng phiên bản cho mọi máy; vì sao ít thư viện hơn thì ít bề mặt tấn công hơn.
- **Kiểm tra:** lint client và server đạt, build client đạt, 6/6 test server đạt.

---

## 11/12/2026 · Sửa lỗi lint client (hook gọi có điều kiện, code thừa)

- **Làm gì:** 5 component modal/form (`ProjectForm`, `ProjectMembersModal`, `TaskForm`, `EvidenceUploadModal`, `UserForm`) trước đây `return null` khi đóng *trước* khi gọi hook. Tách mỗi cái thành vỏ ngoài (kiểm tra `isOpen`) và phần nội dung (`...Content`) chứa toàn bộ hook. Form khởi tạo state thẳng từ props thay vì dùng `useEffect` để chép props vào state. Bỏ `useMemo` vô tác dụng trong `ProjectMembersModal`. Xoá biến, import không dùng; bọc `case` có khai báo biến trong `{}`; sửa `__dirname` trong `vite.config.js` (ESM không có biến này).
- **Vì sao:** React yêu cầu hook được gọi đúng thứ tự ở mọi lần render. Gọi hook sau một `return` sớm làm React báo lỗi "Rendered more/fewer hooks than during the previous render" khi mở/đóng modal. Đây là lỗi kinh điển của code sinh tự động.
- **File chính:** `client/src/features/**/components/*Form.jsx`, `*Modal.jsx`, `vite.config.js`.
- **Nên hiểu:** Rules of Hooks; vì sao unmount phần nội dung khi đóng giúp state tự reset; `useMemo` chỉ có ích khi dependency ổn định giữa các lần render.
- **Kiểm tra:** `yarn lint` client từ 46 lỗi/cảnh báo xuống 0, `yarn build` đạt.
