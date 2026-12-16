# Housef

Hệ thống quản lý dự án thiết kế và thi công nội thất. Hỗ trợ theo dõi tiến độ, phân công công việc, lưu trữ bằng chứng thi công và đánh giá KPI nhân sự.

## Công nghệ

| Layer | Stack |
|-------|-------|
| Frontend | React 19, Vite, Tailwind CSS v4, Zustand, React Query, Recharts |
| Backend | Node.js, Express, Sequelize, PostgreSQL |
| Realtime | Socket.IO |
| Storage | Supabase Storage |
| Auth | JWT, bcryptjs |

## Cài đặt

### Server

```bash
cd server
cp .env.example .env   # rồi điền giá trị thật
yarn install
yarn dev
```

### Cơ sở dữ liệu

Schema nằm trong `database/migrations/`, dữ liệu mẫu trong `database/seeds/` (mật khẩu mọi tài khoản mẫu: `password123`). Các lệnh chạy trong `server/`, dùng `DATABASE_URL` trong `server/.env`:

```bash
yarn db:status              # migration nào đã chạy
yarn db:migrate             # chạy migration mới
yarn db:seed                # nạp dữ liệu mẫu vào CSDL trống
yarn db:reset --yes      # xóa sạch, migrate và seed lại
yarn db:baseline 002_add_branch.sql   # CSDL cũ đã có bảng: đánh dấu migration đã chạy
```

Đặt `PROTECTED_DB_REFS` (ref project Supabase dùng để demo) trong `.env` để chặn seed/reset nhầm vào CSDL đó.

### Kiểm thử

```bash
cd server
yarn test
```

Test API dùng Jest + Supertest. Nếu có biến `TEST_DATABASE_URL` thì test chạy trên CSDL đó (bị xóa sạch mỗi lần chạy, không được là Supabase); nếu không, test tự bật một Postgres nhúng trong thư mục tạm.

### Client

```bash
cd client
yarn install
yarn dev
```

Mặc định client chạy tại `http://localhost:5173`, server tại `http://localhost:3000`.

## Triển khai

Dùng Node.js 22.x và Yarn 1 cho cả hai thư mục. Cấu hình dịch vụ hiện có theo [render.yaml](render.yaml). Khi tạo mới bằng Blueprint, điền các biến đánh dấu `sync: false` trên Render.

1. Supabase dùng PostgreSQL qua `DATABASE_URL` và bucket riêng tư `housef-private`. Đặt `PROTECTED_DB_REFS` theo mã dự án demo. Trước khi đổi schema, sao lưu, kiểm tra đúng môi trường trong `server/.env` rồi chạy thủ công trong `server/` lần lượt `yarn db:status`, `yarn db:migrate`, `yarn db:status`. Chỉ chạy migration sau khi đã xem các file còn thiếu.
2. Render dùng nhánh `master`, thư mục `server`. Đặt `CLIENT_URL` bằng origin của Vercel, `JWT_SECRET` bằng chuỗi ngẫu nhiên riêng, điền kết nối cơ sở dữ liệu, `SUPABASE_URL` và `SUPABASE_SERVICE_ROLE_KEY` theo [mẫu môi trường](server/.env.example). Kiểm tra `GET /api/v1/health` trả 200.
3. Vercel dùng thư mục `client`, preset Vite, lệnh `yarn build`, đầu ra `dist`. Đặt `VITE_API_URL=https://housef.onrender.com/api/v1` cho bản demo. Kiểm tra đăng nhập và tải lại đường dẫn dự án sau deploy.
4. Chủ dự án cấu hình chờ CI thành công trên dashboard của hai dịch vụ theo QĐ-08.

## Quy tắc code và nhật ký AI

- `AGENTS.md`: quy tắc chung cho mọi AI agent (Claude Code, Codex, Cursor...) và người viết code: kiến trúc, bảo mật, hiệu năng, lỗi cần tránh, định nghĩa xong việc. `CLAUDE.md` nạp lại file này.
- `docs/README.md`: mục lục tài liệu trong `docs/` (nhật ký AI, việc chờ quyết định, tài liệu GR2 lưu trữ).

## Cấu trúc

```
housef/
├── client/src/
│   ├── components/     # UI dùng chung
│   ├── features/       # Modules: projects, tasks, dashboard, reports, ...
│   ├── stores/         # Zustand (auth, theme)
│   └── lib/            # API client, constants
├── server/src/
│   ├── controllers/
│   ├── services/
│   ├── models/
│   ├── routes/
│   ├── middlewares/
│   └── config/
└── README.md
```
