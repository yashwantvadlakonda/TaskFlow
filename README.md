Markdown
# TaskFlow

TaskFlow is a full-stack task management SaaS-style application built with React, Vite, and Tailwind CSS for the responsive frontend, Express for a REST API, JWT and bcrypt for authentication, and PostgreSQL for relational persistence.

## Features

- Secure registration and login with bcrypt password hashing and 7-day JWTs.
- Per-user task isolation with create, edit, delete, search, status filters, and priority/due-date sorting, plus tags and subtasks support.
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
Database ER diagram
Code snippet
erDiagram
  USERS ||--o{ TASKS : owns
  USERS { UUID id PK VARCHAR name VARCHAR email TEXT password_hash }
  TASKS { UUID id PK UUID user_id FK VARCHAR title TEXT description VARCHAR priority VARCHAR status DATE due_date }
The executable schema is in database/schema.sql. It defines primary keys, the tasks.user_id foreign key with cascade deletion, status/priority checks, user-scoped indexes, and tags and subtasks fields/tables. The API's stats query uses COUNT(*) FILTER (...) aggregates; task retrieval uses ILIKE filtering and ordering.

Local installation
Prerequisites: Node.js 20+, npm, and PostgreSQL 14+.

PowerShell
cd "C:\Users\vdlko\Downloads\Task management"
npm install
npm run install:all
createdb taskflow
psql -d taskflow -f database/schema.sql
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
# Edit backend/.env with a strong JWT_SECRET and your DATABASE_URL.
npm run dev
Open http://localhost:5173. Register a user; task creation immediately inserts into PostgreSQL through POST /api/tasks.

To seed a demo task, register first, get the user's UUID with psql -d taskflow -c "SELECT id,email FROM users;", replace the UUID in database/seed.sql, and run psql -d taskflow -f database/seed.sql.

Environment variables
Backend: PORT, DATABASE_URL, JWT_SECRET, CLIENT_URL, and NODE_ENV. Frontend: VITE_API_URL. Never put DATABASE_URL or JWT_SECRET in frontend environment files or code.

API
Method	Endpoint	Auth	Purpose
GET	/api/health	No	API/database health
POST	/api/auth/register	No	Create user and return JWT
POST	/api/auth/login	No	Authenticate and return JWT
GET	/api/auth/me	JWT	Current user
GET	/api/tasks	JWT	List/search/filter/sort own tasks
GET	/api/tasks/stats	JWT	Aggregate dashboard statistics
POST	/api/tasks	JWT	Create own task
PUT	/api/tasks/:id	JWT	Update own task
DELETE	/api/tasks/:id	JWT	Delete own task
Send Authorization: Bearer <token> for protected routes. Request fields are validated by Zod. All SQL uses parameters and every task query includes the authenticated user's id.

Deployment on Render
TaskFlow is deployed on Render Dashboard from yashwantvadlakonda/TaskFlow (main branch) across three services:

PostgreSQL database (taskflow-db): Provisioned on Render (PostgreSQL 18, Oregon). Connect the backend via DATABASE_URL using the Internal Database URL, and run database/schema.sql once against the database to initialize users, tasks, indexes, constraints, tags, and subtasks.

Backend Web Service (TaskFlow):

Live URL: https://taskflow-ghkl.onrender.com (API base: https://taskflow-ghkl.onrender.com/api)

Root Directory: backend

Build Command: npm install

Start Command: npm start

Environment Variables: PORT=4000, NODE_ENV=production, DATABASE_URL=<taskflow-db Internal Database URL>, JWT_SECRET=<strong random secret>, CLIENT_URL=https://taskflow-1-66p7.onrender.com

Frontend Static Site (TaskFlow-1):

Live URL: https://taskflow-1-66p7.onrender.com/

Root Directory: frontend

Build Command: npm install && npm run build

Publish Directory: frontend/dist

Environment Variables: VITE_API_URL=https://taskflow-ghkl.onrender.com/api

Verification commands
PowerShell
npm run build
Invoke-RestMethod [https://taskflow-ghkl.onrender.com/api/health](https://taskflow-ghkl.onrender.com/api/health)
# API smoke test against the live backend:
$body = @{name='Demo User';email="demo-$([DateTimeOffset]::Now.ToUnixTimeSeconds())@example.com";password='password123'} | ConvertTo-Json
$auth = Invoke-RestMethod [https://taskflow-ghkl.onrender.com/api/auth/register](https://taskflow-ghkl.onrender.com/api/auth/register) -Method Post -ContentType 'application/json' -Body $body$headers = @{Authorization="Bearer $($auth.token)"}
$task = @{title='Verify PostgreSQL persistence';description='Created by the REST API';priority='High';status='Pending';dueDate='2027-01-15'} | ConvertTo-Json
Invoke-RestMethod [https://taskflow-ghkl.onrender.com/api/tasks](https://taskflow-ghkl.onrender.com/api/tasks) -Method Post -Headers $headers -ContentType 'application/json' -Body$task
Invoke-RestMethod [https://taskflow-ghkl.onrender.com/api/tasks](https://taskflow-ghkl.onrender.com/api/tasks) -Headers $headers
Invoke-RestMethod [https://taskflow-ghkl.onrender.com/api/tasks/stats](https://taskflow-ghkl.onrender.com/api/tasks/stats) -Headers $headers

---

### 2. Render Services & Environment Configuration

| Service | Name on Render | Live / Target URL | Key Settings & Env Vars |
|---|---|---|---|
| **Database** | [`taskflow-db`](https://dashboard.render.com/d/dpg-dc652t61egvs73e0ddf0-a) | Internal URL used in `DATABASE_URL` | PostgreSQL 18 (Oregon); initialize via `database/schema.sql` |
| **Backend API** | [`TaskFlow`](https://dashboard.render.com/web/srv-dc654cm1egvs73e0h9kg) | `https://taskflow-ghkl.onrender.com/api` | Root: `backend`, Build: `npm install`, Start: `npm start`; `PORT=4000`, `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL=https://taskflow-1-66p7.onrender.com` |
| **Frontend UI** | [`TaskFlow-1`](https://dashboard.render.com/static/srv-dc658s7f3r2c73906rg0) | [https://taskflow-1-66p7.onrender.com/](https://taskflow-1-66p7.onrender.com/) | Root: `frontend`, Build: `npm install && npm run build`, Publish: `frontend/dist`; `VITE_API_URL=[https://taskflow-ghkl.onrender.com/api](https://taskflow-ghkl.onrender.com/api)` |

> ⚠️ **Security Note:** Never put `DATABASE_URL` or `JWT_SECRET` in frontend environment variables or client code.

---

### 3. Run Schema & Verify Live App

Run `database/schema.sql` against `taskflow-db` and check the tables:

```bash
psql "postgresql://taskflow_db_207w_user:GaptKsMDS5WHuKbJno2QFaFK4OBcPE5y@dpg-dc652t61egvs73e0ddf0-a.oregon-postgres.render.com/taskflow_db_207w?sslmode=require" -f database/schema.sql
psql "postgresql://taskflow_db_207w_user:GaptKsMDS5WHuKbJno2QFaFK4OBcPE5y@dpg-dc652t61egvs73e0ddf0-a.oregon-postgres.render.com/taskflow_db_207w?sslmode=require" -c "\dt"
Then open TaskFlow and test registration, login, task creation/editing/deletion, tags, subtasks, and dashboard statistics.
