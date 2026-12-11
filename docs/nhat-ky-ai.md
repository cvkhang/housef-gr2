# Nhật ký thay đổi do AI thực hiện

File này ghi lại mọi thay đổi mà AI (Claude Code, Codex, Cursor...) làm trong repo, để sinh viên đọc lại, hiểu và giải thích được khi bảo vệ. Quy tắc ghi nằm trong `AGENTS.md`, mục "Nhật ký".

Cách đọc: mục mới nhất ở trên cùng. Mỗi mục có: làm gì, vì sao, file chính, và "nên hiểu" (khái niệm cần nắm để trả lời hội đồng). Muốn xem chính xác code đã đổi: `git show <mã commit>`.

---

## 11/12/2026 · Sửa lỗi lint client (hook gọi có điều kiện, code thừa)

- **Làm gì:** 5 component modal/form (`ProjectForm`, `ProjectMembersModal`, `TaskForm`, `EvidenceUploadModal`, `UserForm`) trước đây `return null` khi đóng *trước* khi gọi hook. Tách mỗi cái thành vỏ ngoài (kiểm tra `isOpen`) và phần nội dung (`...Content`) chứa toàn bộ hook. Form khởi tạo state thẳng từ props thay vì dùng `useEffect` để chép props vào state. Bỏ `useMemo` vô tác dụng trong `ProjectMembersModal`. Xoá biến, import không dùng; bọc `case` có khai báo biến trong `{}`; sửa `__dirname` trong `vite.config.js` (ESM không có biến này).
- **Vì sao:** React yêu cầu hook được gọi đúng thứ tự ở mọi lần render. Gọi hook sau một `return` sớm làm React báo lỗi "Rendered more/fewer hooks than during the previous render" khi mở/đóng modal. Đây là lỗi kinh điển của code sinh tự động.
- **File chính:** `client/src/features/**/components/*Form.jsx`, `*Modal.jsx`, `vite.config.js`.
- **Nên hiểu:** Rules of Hooks; vì sao unmount phần nội dung khi đóng giúp state tự reset; `useMemo` chỉ có ích khi dependency ổn định giữa các lần render.
- **Kiểm tra:** `yarn lint` client từ 46 lỗi/cảnh báo xuống 0, `yarn build` đạt.
