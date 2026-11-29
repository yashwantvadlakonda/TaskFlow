# TaskFlow

TaskFlow is a full-stack task management SaaS-style application. It uses React/Vite/Tailwind for the responsive client, Express for a REST API, JWT/bcrypt for authentication, and PostgreSQL for durable relational persistence.

## Features

- Secure registration and login with bcrypt password hashing and 7-day JWTs.
- Per-user task isolation with create, edit, delete, search, status filters, and priority/due-date sorting.
- Kanban dashboard with live aggregate totals for total, pending, completed, and overdue tasks.
- PostgreSQL constraints, foreign keys, indexes, parameterized queries, and seed script.
- Health check, centralized error handling, validation, rate limiting, CORS, and Helmet.

## Architecture

```mermaid
flowchart LR
  Browser[React + Vite + Tailwind] -->|JWT REST requests| API[Express API]
  API --> Auth[JWT + bcrypt]
  API --> Pool[node-postgres pool]
  Pool --> DB[(PostgreSQL)]
```

## Database ER diagram

```mermaid
erDiagram
  USERS ||--o{ TASKS : owns
  USERS { UUID id PK VARCHAR name VARCHAR email TEXT password_hash }
  TASKS { UUID id PK UUID user_id FK VARCHAR title TEXT description VARCHAR priority VARCHAR status DATE due_date }
```

The executable schema is in [`database/schema.sql`](./database/schema.sql). It defines primary keys, the `tasks.user_id` foreign key with cascade deletion, status/priority checks, and user-scoped indexes. The API's stats query uses `COUNT(*) FILTER (...)` aggregates; task retrieval uses `ILIKE` filtering and ordering.

## Local installation

Prerequisites: Node.js 20+, npm, and PostgreSQL 14+.

```powershell
cd "C:\Users\vdlko\Downloads\Task management"
npm install
npm run install:all
createdb taskflow
psql -d taskflow -f database/schema.sql
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
# Edit backend/.env with a strong JWT_SECRET and your DATABASE_URL.
npm run dev
```

Open http://localhost:5173. Register a user; task creation immediately inserts into PostgreSQL through `POST /api/tasks`.

To seed a demo task, register first, get the user's UUID with `psql -d taskflow -c "SELECT id,email FROM users;"`, replace the UUID in `database/seed.sql`, and run `psql -d taskflow -f database/seed.sql`.

## Environment variables

Backend: `PORT`, `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL`, and `NODE_ENV`. Frontend: `VITE_API_URL`. Never put backend secrets in frontend environment files.

## API

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| GET | `/api/health` | No | API/database health |
| POST | `/api/auth/register` | No | Create user and return JWT |
| POST | `/api/auth/login` | No | Authenticate and return JWT |
| GET | `/api/auth/me` | JWT | Current user |
| GET | `/api/tasks` | JWT | List/search/filter/sort own tasks |
| GET | `/api/tasks/stats` | JWT | Aggregate dashboard statistics |
| POST | `/api/tasks` | JWT | Create own task |
| PUT | `/api/tasks/:id` | JWT | Update own task |
| DELETE | `/api/tasks/:id` | JWT | Delete own task |

Send `Authorization: Bearer <token>` for protected routes. Request fields are validated by Zod. All SQL uses parameters and every task query includes the authenticated user's id.

## Deployment preparation

Deploy `frontend` to Vercel with `VITE_API_URL=https://your-render-api.example.com/api`. Deploy `backend` to Render with build command `npm install`, start command `npm start`, and a hosted PostgreSQL `DATABASE_URL`; set `CLIENT_URL` to the Vercel origin and provide a long random `JWT_SECRET`. Run `database/schema.sql` once against the hosted database. Replace these documentation placeholders when deployed: `https://your-taskflow.vercel.app`, `https://your-taskflow-api.onrender.com`, and `https://your-video-host.example/demo`.

## Verification commands

```powershell
npm run build
Invoke-RestMethod http://localhost:4000/api/health
# API smoke test (after starting the backend):
$body = @{name='Demo User';email="demo-$([DateTimeOffset]::Now.ToUnixTimeSeconds())@example.com";password='password123'} | ConvertTo-Json
$auth = Invoke-RestMethod http://localhost:4000/api/auth/register -Method Post -ContentType 'application/json' -Body $body
$headers = @{Authorization="Bearer $($auth.token)"}
$task = @{title='Verify PostgreSQL persistence';description='Created by the REST API';priority='High';status='Pending';dueDate='2027-01-15'} | ConvertTo-Json
Invoke-RestMethod http://localhost:4000/api/tasks -Method Post -Headers $headers -ContentType 'application/json' -Body $task
Invoke-RestMethod http://localhost:4000/api/tasks -Headers $headers
Invoke-RestMethod http://localhost:4000/api/tasks/stats -Headers $headers
```

## Screenshots and demo

- Screenshot placeholder: `docs/screenshots/dashboard.png`
- Screenshot placeholder: `docs/screenshots/mobile.png`
- Demo video placeholder showing PostgreSQL operations: `https://your-video-host.example/demo`
