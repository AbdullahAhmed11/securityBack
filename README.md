# Backend (Next.js + local JSON storage)

All data is stored on your machine in `backend/data/` — no MongoDB or Docker.

## Setup

```bash
cd backend
npm install
cp .env.example .env.local
npm run dev
```

API: `http://localhost:4000`

Data files:
- `data/personnel.json`
- `data/users.json`

## Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/health` | No | Health check |
| POST | `/api/auth/register` | No | `{ name, email, password }` |
| POST | `/api/auth/login` | No | `{ email, password }` |
| GET | `/api/auth/me` | Bearer token | Current user |
| GET | `/api/personnel` | No | List personnel (`?q=` search) |
| POST | `/api/personnel` | No | Create person |
| GET | `/api/personnel/:id` | No | Get one person |
| PUT | `/api/personnel/:id` | No | Update person |
| DELETE | `/api/personnel/:id` | No | Delete person |
| POST | `/api/personnel/seed` | No | Seed sample data if empty |
| GET | `/api/leaves` | No | List leaves (`?personId=` `&status=`) |
| POST | `/api/leaves` | No | Create leave (sets person `on_leave`) |
| GET | `/api/leaves/:id` | No | Get one leave |
| PUT | `/api/leaves/:id` | No | Update leave |
| DELETE | `/api/leaves/:id` | No | Delete leave |
| POST | `/api/leaves/:id/return` | No | Register return |
| POST | `/api/leaves/seed` | No | Seed sample leaves if empty |
| GET | `/api/duties` | No | List duties (`?personId=` `&date=` `&dutyType=`) |
| POST | `/api/duties` | No | Create duty |
| GET | `/api/duties/:id` | No | Get one duty |
| PUT | `/api/duties/:id` | No | Update duty |
| DELETE | `/api/duties/:id` | No | Delete duty |
| POST | `/api/duties/seed` | No | Seed sample duties if empty |
| GET | `/api/excellence` | No | List excellence (`?personId=`) |
| POST | `/api/excellence` | No | Create excellence record |
| GET | `/api/excellence/:id` | No | Get one record |
| PUT | `/api/excellence/:id` | No | Update record |
| DELETE | `/api/excellence/:id` | No | Delete record |
| POST | `/api/excellence/seed` | No | Seed sample excellence if empty |
| GET | `/api/archive` | No | List docs (`?type=` `&q=` `&personId=`) |
| POST | `/api/archive` | No | Create doc (auto serial `ARC-YYYY-####`) |
| GET | `/api/archive/:id` | No | Get one document |
| PUT | `/api/archive/:id` | No | Update document |
| DELETE | `/api/archive/:id` | No | Delete document |
| POST | `/api/archive/seed` | No | Seed sample archive if empty |
| GET | `/api/archive/attachments` | No | List attachments (`?documentId=`) |
| POST | `/api/archive/attachments` | No | Upload attachment (multipart) |
| GET | `/api/archive/attachments/:id/file` | No | View/download attachment |
| DELETE | `/api/archive/attachments/:id` | No | Delete attachment |
| GET | `/api/reports` | No | Report data (`?type=` `&dateFrom=` `&dateTo=` `&personId=`) |
| GET | `/api/reports/files` | No | List uploaded report files (`?reportType=`) |
| POST | `/api/reports/files` | No | Upload image/document (multipart `file`) |
| GET | `/api/reports/files/:id` | No | File metadata |
| GET | `/api/reports/files/:id/file` | No | Download/view file |
| DELETE | `/api/reports/files/:id` | No | Delete uploaded file |

## Structure

```
backend/
├── data/                 # Local JSON database (auto-created)
├── src/
│   ├── app/api/          # Route handlers
│   └── lib/              # Local store + helpers
├── .env.local
└── package.json
```
# securityBack
