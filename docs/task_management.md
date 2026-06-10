# 📋 HOUSEF – TASK MANAGEMENT & TIẾN ĐỘ DỰ ÁN

> **Khởi tạo:** 2026-04-15  
> **Trạng thái:** 🟡 Đang triển khai  
> **Tham chiếu:** [system_docs.md](./system_docs.md) v2.0

---

## Phase 0: Khởi tạo dự án & Cấu trúc thư mục
> Mục tiêu: Scaffold project, cài dependencies, cấu hình môi trường.

- [x] **0.1** Khoi tao Frontend (Vite + React + JavaScript)
  - [x] `npx create-vite` voi template `react`
  - [x] Cai Tailwind CSS + cau hinh `tailwind.config.js`
  - [x] Cai dependencies: `zustand`, `@tanstack/react-query`, `react-router-dom`, `lucide-react`, `axios`
  - [x] Thiet lap cau truc thu muc feature-based:
    ```
    src/
    ├── app/            # App shell, routing, providers
    ├── features/       # Feature modules (auth, projects, tasks, users...)
    ├── components/     # Shared UI components
    ├── hooks/          # Custom hooks
    ├── lib/            # Utilities, API client, constants
    ├── stores/         # Zustand stores
    └── styles/         # Global CSS, design tokens
    ```

- [x] **0.2** Khoi tao Backend (Node.js + Express + JavaScript)
  - [x] `npm init` + cai Express, Sequelize, `pg`, `pg-hstore`
  - [x] Cai dev dependencies: `nodemon`, `eslint`
  - [x] Cai them: `cors`, `helmet`, `morgan`, `express-validator`, `dotenv`, `socket.io`, `@supabase/supabase-js`
  - [x] Thiet lap cau truc thu muc:
    ```
    server/
    ├── src/
    │   ├── config/         # DB, supabase, env config
    │   ├── middleware/     # Auth, error handler, validation
    │   ├── models/        # Sequelize models
    │   ├── routes/        # Express routers
    │   ├── controllers/   # Request handlers
    │   ├── services/      # Business logic
    │   ├── utils/         # Helpers
    │   └── app.js         # Express app setup
    └── migrations/        # Sequelize migrations
    ```

- [x] **0.3** Thiet lap Supabase
  - [x] Tao Supabase project
  - [x] Lay connection string PostgreSQL
  - [ ] Cau hinh Supabase Auth (Email/Password provider)
  - [ ] Tao Storage bucket `evidences` (public read, authenticated write)
  - [x] Luu keys vao `.env` (ca frontend & backend)

- [x] **0.4** Cau hinh chung
  - [x] Tao `.env.example` cho ca FE & BE
  - [x] Thiet lap `.gitignore`
  - [ ] Tao `README.md` huong dan chay local
  - [ ] (Optional) Docker Compose cho dev environment

---

## Phase 1: Database & Models
> Mục tiêu: Định nghĩa toàn bộ Sequelize models + migrations + seed data.

- [x] **1.1** Tạo Sequelize Models
  - [x] `Users` – role enum, department enum, status enum, soft delete
  - [x] `Projects` – status enum, FK manager_id, soft delete
  - [x] `Project_Members` – unique constraint (project_id, user_id)
  - [x] `Tasks` – status enum, priority enum, department enum, FKs, soft delete
  - [x] `Task_Evidences` – file metadata, FK task_id + uploaded_by
  - [x] `Task_Reviews` – verdict enum, score, unique constraint task_id
  - [x] `Task_Comments` – FK task_id + author_id
  - [x] `Notifications` – type enum, reference polymorphic, is_read
  - [x] `Activity_Logs` – action, entity polymorphic, details JSONB

- [x] **1.2** Tạo Migrations
  - [x] Chạy `sequelize-cli db:migrate` thành công (Bypassed via init.sql deployment)
  - [x] Verify schema trên Supabase Dashboard

- [x] **1.3** Seed data
  - [x] Tạo 1 ADMIN, 2 MANAGER, 5 STAFF, 1 BOD
  - [x] Tạo 2-3 Projects mẫu với Tasks và Evidences

---

## Phase 2: Backend Core – Auth & Middleware
> Mục tiêu: Xác thực, phân quyền, error handling.

- [x] **2.1** Auth Flow
  - [x] `POST /api/v1/auth/login` – Kiểm tra email/password với bcrypt, trả JWT (jsonwebtoken)
  - [x] `POST /api/v1/auth/logout` – Revoke session (Client-side clear hoặc Redis blacklist rỗng)
  - [x] `GET /api/v1/auth/me` – Trả user info từ bảng Users qua JWT payload

- [x] **2.2** Middleware
  - [x] `authMiddleware` – Verify JWT custom
  - [x] `roleMiddleware(roles[])` – Check role từ DB
  - [x] `errorHandler` – Centralized error response format
  - [x] `requestLogger` – Morgan + custom format
  - [x] `validateRequest` – express-validator wrapper

---

## Phase 3: Backend CRUD – Modules chính
> Mục tiêu: Implement đầy đủ API endpoints.

- [x] **3.1** Users Module (ADMIN only)
  - [x] `GET /api/v1/users` – List + pagination + search
  - [x] `POST /api/v1/users` – Create (sync Supabase Auth)
  - [x] `PATCH /api/v1/users/:id` – Update info
  - [x] `DELETE /api/v1/users/:id` – Soft delete + lock Supabase Auth

- [x] **3.2** Projects Module
  - [x] `GET /api/v1/projects` – List filtered by role + pagination
  - [x] `POST /api/v1/projects` – Create (MANAGER)
  - [x] `GET /api/v1/projects/:id` – Detail + members + task stats
  - [x] `PATCH /api/v1/projects/:id` – Update info
  - [x] `PATCH /api/v1/projects/:id/status` – **State Machine** validation
  - [x] `POST /api/v1/projects/:id/members` – Add member
  - [x] `DELETE /api/v1/projects/:id/members/:userId` – Remove member

- [x] **3.3** Tasks Module
  - [x] `GET /api/v1/projects/:projectId/tasks` – List + filter (status, assignee, priority)
  - [x] `POST /api/v1/projects/:projectId/tasks` – Create (MANAGER)
  - [x] `GET /api/v1/tasks/:id` – Detail (Eager Load: evidences, reviews, comments)
  - [x] `PATCH /api/v1/tasks/:id` – Update info
  - [x] `PATCH /api/v1/tasks/:id/status` – **State Machine** validation (core logic)

- [x] **3.4** Evidences Module
  - [x] `POST /api/v1/tasks/:taskId/evidences` – Upload to Supabase Storage + save record
  - [x] `DELETE /api/v1/evidences/:id` – Delete file + record (chỉ khi task chưa DONE)
  - [x] File validation middleware (MIME type, size ≤ 10MB)

- [x] **3.5** Reviews Module
  - [x] `POST /api/v1/tasks/:taskId/reviews` – Create review (MANAGER, kèm verdict + score)

- [x] **3.6** Comments Module
  - [x] `GET /api/v1/tasks/:taskId/comments` – List + pagination
  - [x] `POST /api/v1/tasks/:taskId/comments` – Add comment

- [x] **3.7** Notifications Module
  - [x] `GET /api/v1/notifications` – List cho user hiện tại
  - [x] `PATCH /api/v1/notifications/:id/read` – Mark read
  - [x] `PATCH /api/v1/notifications/read-all` – Mark all read
  - [x] Service tự động tạo notification khi: task assigned, status changed, evidence uploaded, review submitted, comment added

- [x] **3.8** Activity Logs Module
  - [x] `GET /api/v1/activity-logs` – List + filter (ADMIN)
  - [x] Service tự động log mọi write action

- [x] **3.9** Reports Module
  - [x] `GET /api/v1/reports/dashboard` – Metrics tổng hợp
  - [x] `GET /api/v1/reports/kpi` – KPI nhân viên/bộ phận
  - [x] `GET /api/v1/reports/projects` – Tiến độ dự án
  - [x] `GET /api/v1/reports/export` – Export PDF/Excel

---

## Phase 4: Real-time – Socket.io
> Mục tiêu: Push notification real-time.

- [x] **4.1** Setup Socket.io server
  - [x] Integrate với Express app
  - [x] Auth middleware cho WebSocket (verify JWT on connect)
  - [x] Room management: mỗi user join room = `user:{userId}`

- [x] **4.2** Emit events
  - [x] `notification:new` – Khi tạo notification mới
  - [x] `task:statusChanged` – Khi task chuyển trạng thái
  - [x] `project:updated` – Khi project có thay đổi

---

## Phase 5: Frontend – Design System & Layout
> Mục tiêu: Xây dựng App Shell và reusable components.

- [x] **5.1** Design System
  - [x] Cấu hình Tailwind: colors, fonts (Inter), spacing, border-radius
  - [x] Import Google Fonts
  - [x] Dark theme mặc định (High-end Architectural Studio - Stitch UI)

- [x] **5.2** App Shell
  - [x] Sidebar (collapsible, responsive – ẩn trên mobile)
  - [x] Topbar (search, notifications bell, user avatar dropdown)
  - [ ] Bottom Navigation Bar (mobile only, cho STAFF)
  - [x] Main Content area với scroll

- [x] **5.3** Shared Components
  - [x] Button (variants: primary/secondary/ghost/danger, sizes)
  - [x] Input, Select, Textarea (form controls)
  - [x] Modal / Dialog
  - [x] Card
  - [x] Badge (status, priority)
  - [x] Avatar
  - [x] Table (sortable, pagination)
  - [x] Empty State
  - [x] Loading Skeleton
  - [x] Toast / Notification popup
  - [x] File Upload (drag & drop + camera capture trên mobile)
  - [x] Score Display (progress bar hoặc gauge)

---

## Phase 6: Frontend – Feature Modules
> Mục tiêu: Implement toàn bộ màn hình.

- [x] **6.1** Auth
  - [x] Login page (email + password)
  - [x] Zustand store: auth state + Supabase session
  - [x] Protected route wrapper
  - [x] Auto redirect based on role

- [x] **6.2** Dashboard
  - [x] STAFF view: Task list hôm nay/tuần này, quick status update
  - [x] MANAGER view: Projects overview, pending reviews count, team workload
  - [x] BOD view: KPI charts, project progress bars, department comparison
  - [x] ADMIN view: System health, user count, recent activity

- [x] **6.3** Projects
  - [x] Project list (card view + table view toggle)
  - [x] Project detail page (info + members + kanban/table tasks)
  - [x] Create/Edit Project form
  - [x] Add/Remove members UI

- [x] **6.4** Tasks
  - [x] Task detail page (full info + evidence gallery + review + comments)
  - [x] Create/Edit Task form
  - [x] Kanban board (drag & drop status change, validate state machine)
  - [x] Quick status update (trên mobile cho STAFF)

- [x] **6.5** Evidence Upload
  - [x] Mobile-optimized: Camera capture button + file picker (Multi-file Support Added)
  - [x] Preview before submit (image thumbnails, PDF icon)
  - [x] Client-side image compression (browser-image-compression)
  - [x] Upload progress indicator

- [x] **6.6** Reviews & Comments
  - [x] Review form cho MANAGER (score slider + verdict + comment)
  - [x] Comments thread UI (chat-like, real-time via Socket.io)

- [x] **6.7** User Management (ADMIN)
  - [x] User list table (search, filter by role/department/status)
  - [x] Create/Edit user form
  - [x] Lock/Unlock toggle

- [x] **6.8** Notifications
  - [x] Notification dropdown (topbar bell icon)
  - [x] Notification list page (full view)
  - [x] Real-time update via Socket.io
  - [x] Click to navigate to resource

- [x] **6.9** Reports (BOD, MANAGER)
  - [x] KPI dashboard (charts: bar, line, pie)
  - [x] Project progress overview
  - [x] Filter: time range, department, project
  - [x] Export button (PDF/Excel)

- [x] **6.10** Activity Log (ADMIN)
  - [x] Timeline view
  - [x] Filter by user, entity type, date range

---

## Phase 7: Testing & QA
> Mục tiêu: Đảm bảo chất lượng trước khi deploy.

- [ ] **7.1** Backend Testing
  - [ ] Unit tests: State Machine logic (Task + Project)
  - [ ] Unit tests: Authorization middleware
  - [ ] Integration tests: API endpoints (Jest + Supertest)
  - [ ] Test file upload validation

- [ ] **7.2** Frontend Testing
  - [ ] Component tests (Vitest + React Testing Library)
  - [ ] E2E tests cho critical flows: Login → Create Project → Create Task → Upload Evidence → Review (Playwright)

- [ ] **7.3** Manual QA
  - [ ] Test toàn bộ flow trên Desktop (Chrome, Firefox)
  - [ ] Test toàn bộ flow trên Mobile (Android Chrome, iOS Safari)
  - [ ] Test phân quyền: đăng nhập từng role, verify access

---

## Phase 8: Deployment & Go-live
> Mục tiêu: Deploy production và monitoring.

- [ ] **8.1** Deployment
  - [ ] Deploy Frontend lên Vercel
  - [ ] Deploy Backend lên Railway/Render
  - [ ] Cấu hình environment variables production
  - [ ] Setup domain (nếu có)
  - [ ] SSL/HTTPS verify

- [ ] **8.2** CI/CD
  - [ ] GitHub Actions: lint + test on PR
  - [ ] Auto deploy `main` → production

- [ ] **8.3** Monitoring
  - [ ] Error tracking (Sentry hoặc tương đương)
  - [ ] Uptime monitoring
  - [ ] Database backup schedule

---

## 📊 Tổng quan tiến độ

| Phase | Mô tả | Tasks | Hoàn thành | Trạng thái |
|---|---|---|---|---|
| 0 | Khoi tao du an | 4 | 3 | [/] Dang lam |
| 1 | Database & Models | 3 | 3 | ✅ Hoàn thành |
| 2 | Auth & Middleware | 2 | 2 | ✅ Hoàn thành |
| 3 | Backend CRUD | 9 | 9 | ✅ Hoàn thành |
| 4 | Real-time Socket.io | 2 | 2 | ✅ Hoàn thành |
| 5 | FE Design System | 3 | 3 | ✅ Hoàn thành |
| 6 | FE Feature Modules | 10 | 10 | ✅ Hoàn thành |
| 7 | Testing & QA | 3 | 0 | ⬜ Chưa bắt đầu |
| 8 | Deployment | 3 | 0 | ⬜ Chưa bắt đầu |
| **Tổng** | | **39** | **32** | 🟡 **82%** |
