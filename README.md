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
npm install
npm run dev
```

### Client

```bash
cd client
npm install
npm run dev
```

Mặc định client chạy tại `http://localhost:5173`, server tại `http://localhost:3000`.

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
