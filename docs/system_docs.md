# HOUSEF FULL-STACK SYSTEM SPECIFICATION v3.0

## 1. Project Overview
* **Project Name:** Housef - Interior Design Project Management Web App.
* **Core Goal:** Digitize operations workflow, bridge the information gap between office (architects/managers) and field (construction workers).
* **Value:** Optimize operational costs, ensure project timelines, systematic data storage, enhance brand credibility.
* **Primary Users:**
    * Office (ADMIN, MANAGER, BOD): Desktop/Laptop.
    * Field (STAFF): **Mobile** - for photo capture and evidence upload at construction sites.

---

## 2. Tech Stack & Architecture
System follows a modern **Client-Server** architecture using **Supabase-hosted PostgreSQL** as the central database.

### 2.1. Frontend
* **Core:** React.js (Vite).
* **Styling:** Tailwind CSS.
* **Icons:** Lucide React.
* **State Management:** Zustand for Global State (logged-in user info, theme, sidebar state).
* **Data Fetching/Caching:** TanStack Query (React Query) for API calls, loading/error states, and caching.
* **Routing:** React Router DOM (feature-based structure).
* **Responsive:** Mobile-first design - STAFF UI optimized for viewport <= 768px.

### 2.2. Backend
* **Core:** Node.js + Express (ESM).
* **Database:** Sequelize ORM for Model definition, Migration, and query execution.
* **API Design:** RESTful with versioning `/api/v1/`.
* **Validation:** express-validator for input validation.

### 2.3. Database & Cloud Services
* **Database:** PostgreSQL (Supabase-hosted). Sequelize connects via connection string.
* **Authentication:** Custom JSON Web Token (JWT) implemented on the backend. Frontend sends email/password, backend verifies using bcrypt and issues a token.
* **File Storage:** Supabase Storage for construction evidence files. Client compresses images to <= 10MB before upload, Backend validates before pushing to Storage.
* **Real-time:** Socket.io for push notifications (task status change, new evidence, new comment).

### 2.4. Deployment & DevOps
* **Frontend:** Vercel - auto deploy from `main` branch.
* **Backend:** Render.
* **CI/CD:** GitHub Actions - lint + test before merge to `main`.
* **Environments:** `development` -> `staging` -> `production`.

---

## 3. Actors & Permissions

### 3.1. ADMIN - System Administrator
* Full system access, user account management and permission settings.
* User management: Create, edit, soft delete, lock accounts, assign roles.
* Maintenance: Reset passwords, view Activity Logs, backup/export data.

### 3.2. MANAGER - Project Manager
* Create projects, assign tasks, view evidence, score and approve tasks.
* Project management: Create, edit info, set timelines, add/remove project members.
* Coordination: Create detailed tasks, assign assignees, set priority and deadline.
* Monitoring: Track workflow between departments (Design -> Technical -> Construction).
* Acceptance: View evidence, comment, score performance (0-100), approve/reject tasks.

### 3.3. STAFF - Employee / Construction Worker
* Update assigned task status, upload evidence files, respond to comments.
* Work management: View assigned task list (filter by day/week/project).
* Progress reporting: Change task status (`TODO` -> `IN_PROGRESS` -> `PENDING_REVIEW`).
* Evidence submission: Upload photos/documents from construction site (capture from camera or pick from library).
* Interaction: View Manager's review, respond to comments.

### 3.4. BOD - Board of Directors
* **Read-only** high-level access, view system-wide reports.
* Overview dashboard: Active projects, completion rate, overdue projects.
* Data filtering: By time period, project, department.
* Performance reports: Average KPI scores by employee/department/project.
* Export: PDF/Excel reports.

---

## 4. Database Schema (Sequelize Models)
All tables must have `created_at`, `updated_at` and `deleted_at` fields (Soft Delete support).

### 4.1. Core Tables

* **`Users`**: `id` (INTEGER, Auto-increment, PK), `password` (String, required), `full_name` (String), `email` (String, Unique), `avatar_url` (String, nullable), `role` (Enum: `ADMIN`, `MANAGER`, `STAFF`, `BOD`), `department` (Enum: `DESIGN`, `TECHNICAL`, `CONSTRUCTION`, nullable), `status` (Enum: `ACTIVE`, `LOCKED`). Soft delete.

* **`Projects`**: `id` (INTEGER, Auto-increment, PK), `name` (String), `description` (Text), `manager_id` (FK -> Users.id), `start_date` (Date), `end_date` (Date), `status` (Enum: `PLANNING`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`). Soft delete.

* **`Project_Members`**: `id` (INTEGER, Auto-increment, PK), `project_id` (FK -> Projects.id), `user_id` (FK -> Users.id), `role_in_project` (Enum: `MANAGER`, `MEMBER`), `joined_at` (Timestamptz). Unique constraint (`project_id`, `user_id`). Soft delete.

* **`Tasks`**: `id` (INTEGER, Auto-increment, PK), `project_id` (FK -> Projects.id), `title` (String), `description` (Text), `assignee_id` (FK -> Users.id, **nullable** - unassigned task), `department` (Enum: `DESIGN`, `TECHNICAL`, `CONSTRUCTION`), `due_date` (Date), `priority` (Enum: `LOW`, `MEDIUM`, `HIGH`, `URGENT`), `status` (Enum: `TODO`, `IN_PROGRESS`, `PENDING_REVIEW`, `DONE`, `CANCELLED`), `rejection_count` (Integer, default 0 - denormalized counter), `submitted_at` (Timestamptz - when moved to PENDING_REVIEW), `completed_at` (Timestamptz - when moved to DONE). Soft delete.

### 4.2. Supporting Tables

* **`Task_Evidences`**: `id` (INTEGER, Auto-increment, PK), `task_id` (FK -> Tasks.id), `file_url` (String), `file_type` (String), `file_name` (String), `file_size` (Integer - bytes), `uploaded_by` (FK -> Users.id). Soft delete.

* **`Task_Reviews`**: `id` (INTEGER, Auto-increment, PK), `task_id` (FK -> Tasks.id - **NOT Unique**, allows multiple reviews), `reviewer_id` (FK -> Users.id), `verdict` (Enum: `APPROVED`, `REJECTED`), `quality_score` (Smallint 1-5, required on APPROVED), `evidence_score` (Smallint 1-5, required on APPROVED), `comment` (Text, required on REJECTED). **Immutable** - no `updated_at`, `deleted_at`.

* **`Task_Comments`**: `id` (INTEGER, Auto-increment, PK), `task_id` (FK -> Tasks.id), `author_id` (FK -> Users.id), `content` (Text). Soft delete.

* **`Notifications`**: `id` (INTEGER, Auto-increment, PK), `user_id` (FK -> Users.id), `type` (Enum: `TASK_ASSIGNED`, `TASK_STATUS_CHANGED`, `EVIDENCE_UPLOADED`, `REVIEW_SUBMITTED`, `COMMENT_ADDED`), `title` (String), `message` (Text), `reference_type` (Enum: `TASK`, `PROJECT`), `reference_id` (INTEGER), `is_read` (Boolean, default: false). **Only `created_at`** - no edit, no delete.

* **`Activity_Logs`**: `id` (INTEGER, Auto-increment, PK), `user_id` (FK -> Users.id), `action` (String), `entity_type` (String), `entity_id` (INTEGER), `details` (JSONB). **Append-only, immutable** - only `created_at`.

### 4.3. KPI View (Computed, not stored)

* **`task_scores_view`**: Computed realtime from source data for each DONE task. Computed columns:
    * `timeliness_score` (0-100): From `submitted_at - due_date`
    * `first_time_pass_score` (0-100): From `rejection_count`
    * `final_score` (0-100): Weighted = Quality 30% + Timeliness 30% + Pass Rate 20% + Evidence 20%

> **Why View instead of stored data?** Changing KPI formula = change View, no migration needed. Never stale data.

### 4.4. Relationship Diagram

```
Users --1:N--> Projects (manager_id)
Users --M:N--> Projects (via Project_Members)
Users --1:N--> Tasks (assignee_id)
Projects --1:N--> Tasks
Tasks --1:N--> Task_Evidences
Tasks --1:N--> Task_Reviews (history, last review = official)
Tasks --1:N--> Task_Comments
Users --1:N--> Notifications (append, mark-read only)
Users --1:N--> Activity_Logs (append-only, immutable)
           +----------------------------+
           |  task_scores_view (VIEW)   |
           |  Computed KPI per task     |
           +----------------------------+
```

### 4.5. SQL Schema

> Full file: [`database/init.sql`](../database/init.sql)
> Includes: 9 tables, 1 view, 19 indexes, 6 auto-update triggers.

---

## 5. Core Business Logic

### 5.1. Task State Machine

```
                    +----------------------+
                    |                      v
TODO --> IN_PROGRESS --> PENDING_REVIEW --> DONE
                                |
                                v
                            (REJECTED -> back to IN_PROGRESS)

Any status (except DONE) --> CANCELLED (MANAGER only)
```

**Transition Conditions:**

| Transition | Actor | Required Condition |
|---|---|---|
| `TODO` -> `IN_PROGRESS` | STAFF or MANAGER | None |
| `IN_PROGRESS` -> `PENDING_REVIEW` | STAFF | Must have >= 1 record in `Task_Evidences` |
| `PENDING_REVIEW` -> `DONE` | MANAGER | Must create `Task_Reviews` with `verdict = APPROVED`, `quality_score` (1-5) and `evidence_score` (1-5). System auto-calculates `timeliness_score`, `first_time_pass` and `final_score`. |
| `PENDING_REVIEW` -> `IN_PROGRESS` | MANAGER | Must create `Task_Reviews` with `verdict = REJECTED` and rejection `comment` |
| Any (except DONE) -> `CANCELLED` | MANAGER | None |

### 5.2. Project State Machine

```
PLANNING --> IN_PROGRESS --> COMPLETED
     |              |
     +--> CANCELLED <--+
```

| Transition | Actor | Required Condition |
|---|---|---|
| `PLANNING` -> `IN_PROGRESS` | MANAGER | Must have >= 1 member in `Project_Members` |
| `IN_PROGRESS` -> `COMPLETED` | MANAGER | All Tasks must be `DONE` or `CANCELLED` |
| `PLANNING` / `IN_PROGRESS` -> `CANCELLED` | MANAGER or ADMIN | All non-DONE Tasks auto-move to `CANCELLED` |

### 5.3. Multi-Criteria Weighted KPI Scoring

> References: Procore, Autodesk (Construction PM), Jira, Monday.com, ClickUp (Task PM), Studio Designer (Interior Design PM).
> KPI computed via `task_scores_view` (DB View) - not stored directly in tables.

#### 5.3.1. Four per-task evaluation criteria

| # | Criterion | Weight | Type | Description |
|---|---|---|---|---|
| 1 | **Work Quality** | 30% | Manual | Manager scores 1-5 stars on review |
| 2 | **Timeliness** | 30% | Auto | `submitted_at - due_date` |
| 3 | **First-time Pass Rate** | 20% | Auto | Based on `rejection_count` in Tasks |
| 4 | **Evidence Quality** | 20% | Manual | Manager scores 1-5 stars (clear photos, sufficient angles, complete docs) |

> **Completion Rate** is not per-task but calculated at user-level KPI aggregate, since it depends on total tasks assigned in the period.

#### 5.3.2. Auto-calculation formulas

**Timeliness Score:**
```
days_late = submitted_at::date - due_date
if days_late <= 0  -> 100 points  (on time or early)
if days_late == 1  ->  85 points
if days_late in [2,3] ->  65 points
if days_late in [4,7] ->  40 points
if days_late > 7   ->  15 points
```

**First-time Pass Rate:**
```
rejection_count = 0 -> 100 points
rejection_count = 1 ->  50 points
rejection_count >= 2 ->  20 points
```

**Manual Scores (convert 1-5 stars -> 0-100):**
```
quality_normalized = quality_score * 20    // 1=20, 2=40, 3=60, 4=80, 5=100
evidence_normalized = evidence_score * 20
```

**Final Score (per task, auto-calculated in `task_scores_view`):**
```
final_score = (quality_normalized * 0.30)
            + (timeliness_score * 0.30)
            + (first_time_pass_score * 0.20)
            + (evidence_normalized * 0.20)
```

#### 5.3.3. Performance Labels

| Range | Label | Color |
|---|---|---|
| 90-100 | Excellent | Gold |
| 75-89 | Good | Green |
| 60-74 | Satisfactory | Yellow |
| 40-59 | Needs Improvement | Orange |
| 0-39 | Below Standard | Red |

#### 5.3.4. Aggregate KPI (BOD Reports)

**Employee KPI** - weighted by priority:
```
weighted_kpi = SUM(final_score * priority_weight) / SUM(priority_weight)

Priority Weights: URGENT = 2.0, HIGH = 1.5, MEDIUM = 1.0, LOW = 0.7
```

**Department KPI:** Average KPI of all employees in the `department`.

**BOD Dashboard Metrics:**
| Metric | Formula |
|---|---|
| Employee KPI (weighted) | Avg(final_score * priority_weight) |
| Department KPI | Avg(employee KPI in same department) |
| On-time Rate | % tasks with days_late <= 0 |
| First-time Pass Rate | % approved tasks with no prior rejections |
| Completion Rate | % DONE tasks / total tasks created in period |

#### 5.3.5. Display Rules

* **Manager review screen:** Only scores **2 scales 1-5 stars** (quality, evidence). Rest is auto-calculated.
* **Staff results view:** Shows final_score + breakdown of 5 criteria as radar chart.
* **BOD reports view:** Aggregate dashboard by department/project/month/quarter, trend charts.

### 5.4. Security & Data Constraints

* **File Upload:**
    * Accepted: `.jpg`, `.jpeg`, `.png`, `.pdf`.
    * Limit: **10MB/file** (after client-side compression).
    * Client-side: Compress images before upload (using `browser-image-compression`).
    * Backend: Validate MIME type + file size before pushing to Supabase Storage. Reject if invalid.

* **Authorization (API Access Control):**
    * Middleware verifies JWT Token from Supabase Auth.
    * **STAFF:** Can only access/edit Tasks with `assignee_id` = self, in Projects they are a member of.
    * **MANAGER:** Manages all Tasks/Members in Projects where `manager_id` = self.
    * **ADMIN:** Full access to all resources.
    * **BOD:** Read-only on all resources (GET requests only).

* **Data Fetching:**
    * Use Eager Loading (Sequelize `include`) when querying Task Detail: return with Evidences, Reviews, Comments.
    * Use pagination for lists (default: 20 items/page).
    * Index FK columns and frequently queried columns: `assignee_id`, `project_id`, `manager_id`, `status`.

---

## 6. UI/UX Guidelines

### 6.1. Design System

* **Theme:** "Blueprint Aesthetic" - editorial structuralist, minimalistic, relying on negative space and tonal layering instead of strict 1px borders.
* **Color Palette:**
    * Base Layer (`surface`): `#f7f9fb`
    * Sub-Sections (`surface-container-low`): `#f0f4f7`
    * Primary Cards (`surface-container-lowest`): `#ffffff`
    * Accent Primary (`primary`): `#545f74`
    * Accent Secondary (`primary_dim`): `#485367`
    * Text Primary (`on_surface`): `#2c3437`
    * Text Secondary (`on_surface_variant`): `#596064`
* **Typography:** 
    * **Manrope** for Display/Headlines (Geometric, modern architectural structure).
    * **Inter** for Title/Body (Maximum legibility for complex data).
* **Styling Rules:**
    * **The "No-Line" Rule:** 1px borders are generally prohibited; section boundaries use background shifts or negative space.
    * **Tonal Layering:** Depth is stacked (Ambient shadow `0 20px 40px rgba(44, 52, 55, 0.06)`).
    * **Glass & Gradient:** Minor floating elements leverage 80% opacity with `20px` backdrop blur. Main CTAs use a linear gradient (`primary` to `primary_dim` at 135deg).

### 6.2. Layout

* **Desktop (>= 1024px):** Fixed App Shell - Left Sidebar (collapsible, 240px/64px) + Topbar (64px) + Main Content area.
* **Tablet (768px - 1023px):** Sidebar collapsed to icon-only (64px), Topbar unchanged.
* **Mobile (< 768px):** Sidebar hidden completely, replaced by Bottom Navigation Bar (4-5 main items). Simplified Topbar. **This is STAFF's primary viewport.**

### 6.3. Main Screens

| Screen | Description | Actors |
|---|---|---|
| **Login** | Email/password login via Supabase Auth | All |
| **Dashboard** | Overview: today's tasks, active projects, progress charts. BOD sees aggregate KPI. STAFF sees personal task list. | All |
| **Projects List** | Project list as card/table, filter by status, search by name | ADMIN, MANAGER, BOD |
| **Project Detail** | Project info + Kanban/Table view of tasks + Members list | MANAGER, STAFF (project member) |
| **Task Detail** | Task info + Evidence gallery + Review section + Comments thread | MANAGER, STAFF (assignee) |
| **Evidence Upload** | Camera capture / file picker (mobile-optimized) + preview before submit | STAFF |
| **User Management** | CRUD users, lock/unlock, role assignment | ADMIN |
| **Reports** | KPI charts, project progress, PDF/Excel export | MANAGER, BOD |
| **Notifications** | Notification list, mark as read, click to navigate to resource | All |
| **Activity Log** | System action timeline, filter by user/entity/action | ADMIN |

---

## 7. API Endpoints Reference

### Auth
* `POST /api/v1/auth/login` - Login (proxy Supabase Auth)
* `POST /api/v1/auth/logout` - Logout
* `GET /api/v1/auth/me` - Get current user info

### Users
* `GET /api/v1/users` - List users (ADMIN)
* `POST /api/v1/users` - Create user (ADMIN)
* `PATCH /api/v1/users/:id` - Update user (ADMIN)
* `DELETE /api/v1/users/:id` - Soft delete user (ADMIN)

### Projects
* `GET /api/v1/projects` - List projects (filtered by role)
* `POST /api/v1/projects` - Create project (MANAGER)
* `GET /api/v1/projects/:id` - Project detail
* `PATCH /api/v1/projects/:id` - Update project (MANAGER)
* `PATCH /api/v1/projects/:id/status` - Change project status (MANAGER)
* `POST /api/v1/projects/:id/members` - Add member (MANAGER)
* `DELETE /api/v1/projects/:id/members/:userId` - Remove member (MANAGER)

### Tasks
* `GET /api/v1/projects/:projectId/tasks` - List tasks in project
* `POST /api/v1/projects/:projectId/tasks` - Create task (MANAGER)
* `GET /api/v1/tasks/:id` - Task detail (Eager Loading: evidences, reviews, comments)
* `PATCH /api/v1/tasks/:id` - Update task
* `PATCH /api/v1/tasks/:id/status` - Change task status (validated by State Machine)

### Evidences
* `POST /api/v1/tasks/:taskId/evidences` - Upload evidence (STAFF assignee)
* `DELETE /api/v1/evidences/:id` - Delete evidence (STAFF owner, only when task is not DONE)

### Reviews
* `POST /api/v1/tasks/:taskId/reviews` - Create review (MANAGER, with verdict + score)

### Comments
* `GET /api/v1/tasks/:taskId/comments` - List comments
* `POST /api/v1/tasks/:taskId/comments` - Add comment (MANAGER, STAFF assignee)

### Notifications
* `GET /api/v1/notifications` - List notifications for current user
* `PATCH /api/v1/notifications/:id/read` - Mark as read
* `PATCH /api/v1/notifications/read-all` - Mark all as read

### Reports (BOD, MANAGER)
* `GET /api/v1/reports/dashboard` - Dashboard metrics
* `GET /api/v1/reports/kpi` - KPI by employee/department (query params: `period`, `department`, `user_id`)
* `GET /api/v1/reports/projects` - Project progress summary
* `GET /api/v1/reports/export` - Export PDF/Excel (query params: `type`, `format`)

### Activity Logs (ADMIN)
* `GET /api/v1/activity-logs` - List logs with filters