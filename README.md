# TaskFlow – Full-Stack Task Management System

TaskFlow is a full-stack, SaaS-style task management application that helps users create, organize, prioritize, and track their daily tasks through a responsive dashboard. It uses React for the frontend, Express.js for the REST API, JWT for authentication, and PostgreSQL for secure relational data storage.

## 🚀 Live Application

- **Frontend:** https://taskflow-1-66p7.onrender.com/
- **Backend API:** https://taskflow-ghkl.onrender.com/api
- **GitHub Repository:** https://github.com/yashwantvadlakonda/TaskFlow
- **Vercel Deployment:** Add your Vercel URL here after deployment.
- **Demo Video:** Add your demo video link here.

## ✨ Features

### Authentication
- Secure user registration and login.
- Password hashing using bcrypt.
- JWT-based authentication with 7-day tokens.
- Protected routes and user-specific access.

### Task Management
- Create, edit, update, and delete tasks.
- Set task priorities: Low, Medium, High.
- Manage statuses: Pending, In Progress, Completed.
- Add descriptions, tags, and subtasks.
- Search and filter tasks.
- Sort tasks by priority and due date.

### Dashboard
- Kanban-style task management dashboard.
- Total tasks overview.
- Pending task statistics.
- Completed task statistics.
- Overdue task statistics.
- Live statistics retrieved from PostgreSQL.

### PostgreSQL Integration
- Relational database architecture.
- Primary keys and foreign key constraints.
- Database indexes for efficient queries.
- Parameterized SQL queries.
- User-specific task isolation.
- Aggregate queries using COUNT and FILTER.
- Persistent storage for tasks, tags, and subtasks.

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Database Driver | node-postgres (pg) |
| Authentication | JWT, bcrypt |
| Validation | Zod |
| Deployment | Render / Vercel |
| Version Control | Git and GitHub |

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User Browser] --> B[React + Vite Frontend]
    B -->|HTTP REST Requests + JWT| C[Express.js Backend]
    C --> D[Authentication Middleware]
    D --> E[Node PostgreSQL Connection Pool]
    E --> F[(PostgreSQL Database)]
    F --> G[Users Table]
    F --> H[Tasks Table]
    F --> I[Tags and Subtasks]
```

## 🗄️ Database ER Diagram

```mermaid
erDiagram
    USERS ||--o{ TASKS : owns
    TASKS ||--o{ SUBTASKS : contains
    TASKS ||--o{ TASK_TAGS : has
    TAGS ||--o{ TASK_TAGS : assigned

    USERS {
        UUID id PK
        VARCHAR name
        VARCHAR email
        TEXT password_hash
    }

    TASKS {
        UUID id PK
        UUID user_id FK
        VARCHAR title
        TEXT description
        VARCHAR priority
        VARCHAR status
        DATE due_date
    }

    TAGS {
        UUID id PK
        VARCHAR name
    }

    TASK_TAGS {
        UUID task_id FK
        UUID tag_id FK
    }

    SUBTASKS {
        UUID id PK
        UUID task_id FK
        VARCHAR title
        BOOLEAN completed
    }
```

The database implementation is available in `database/schema.sql`. It defines the relational structure, constraints, indexes, and task-related tables.

## 📁 Project Structure

```text
TaskFlow/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env.example
│
├── backend/
│   ├── src/
│   ├── package.json
│   └── .env.example
│
├── database/
│   ├── schema.sql
│   └── seed.sql
│
├── README.md
├── .gitignore
└── package.json
```

## ⚙️ Local Installation

### Prerequisites

- Node.js 20 or later
- npm
- PostgreSQL 14 or later
- Git

### 1. Clone the repository

```bash
git clone https://github.com/yashwantvadlakonda/TaskFlow.git
cd TaskFlow
```

### 2. Install dependencies

```bash
npm install
npm run install:all
```

### 3. Create PostgreSQL database

```sql
CREATE DATABASE taskflow;
```

### 4. Initialize database schema

```bash
psql -d taskflow -f database/schema.sql
```

### 5. Configure environment variables

Copy the example files:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Configure the backend `.env`:

```env
PORT=4000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_strong_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Configure the frontend `.env`:

```env
VITE_API_URL=http://localhost:4000/api
```

**Security:** Never commit `.env` files, database credentials, or JWT secrets to GitHub.

### 6. Run the application

```bash
npm run dev
```

Open:

http://localhost:5173

Register an account and start creating tasks.

## 🔌 REST API Endpoints

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/api/health` | No | API health check |
| POST | `/api/auth/register` | No | Register user |
| POST | `/api/auth/login` | No | User login |
| GET | `/api/auth/me` | JWT | Get current user |
| GET | `/api/tasks` | JWT | Fetch user tasks |
| GET | `/api/tasks/stats` | JWT | Dashboard statistics |
| POST | `/api/tasks` | JWT | Create task |
| PUT | `/api/tasks/:id` | JWT | Update task |
| DELETE | `/api/tasks/:id` | JWT | Delete task |

Protected API requests require:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## ☁️ Deployment Configuration

The current application is deployed using Render services.

### PostgreSQL Database

- Provider: Render PostgreSQL
- Database name: `taskflow-db`
- PostgreSQL version: 18
- Region: Oregon
- Connection: Backend uses the private Internal Database URL through `DATABASE_URL`.

Run `database/schema.sql` against the hosted database to initialize the required tables.

### Backend – Render

- Service: TaskFlow
- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`
- API URL: https://taskflow-ghkl.onrender.com/api

Environment variables:

```env
PORT=4000
NODE_ENV=production
DATABASE_URL=your_render_internal_database_url
JWT_SECRET=your_secure_random_secret
CLIENT_URL=https://taskflow-1-66p7.onrender.com
```

### Frontend – Render

- Service: TaskFlow-1
- Root Directory: `frontend`
- Build Command: `npm install && npm run build`
- Publish Directory: `dist`
- Live URL: https://taskflow-1-66p7.onrender.com/

Environment variable:

```env
VITE_API_URL=https://taskflow-ghkl.onrender.com/api
```

### Vercel Deployment

For the PostgreSQL Challenge submission, the frontend should also be deployed on Vercel.

- Import the GitHub repository.
- Set Root Directory to `frontend`.
- Framework: Vite.
- Build Command: `npm run build`.
- Output Directory: `dist`.
- Set `VITE_API_URL` to the deployed backend API URL.
- Configure backend CORS to allow the Vercel frontend domain.

**Vercel Live URL:** Add the actual deployed URL after successful deployment.

## 🧪 Verification

Check backend health:

```powershell
Invoke-RestMethod "https://taskflow-ghkl.onrender.com/api/health"
```

Build the frontend locally:

```bash
cd frontend
npm install
npm run build
```

Check database tables:

```bash
psql "$env:DATABASE_URL" -c "\dt"
```

Verify that registering a user and creating a task through the application results in records being stored in PostgreSQL.

## 🎥 Project Demonstration

The demo video should demonstrate:

1. Opening the live TaskFlow application.
2. Registering a new user and logging in.
3. Creating a new task.
4. Updating task status and priority.
5. Editing and deleting tasks.
6. Viewing dashboard statistics.
7. Opening PostgreSQL using pgAdmin or psql.
8. Showing the corresponding records in the database.
9. Refreshing the application to demonstrate persistent data.

**Demo Video:** Add your YouTube or Google Drive video link here.

## 🔐 Security Practices

- Passwords are hashed using bcrypt.
- Authentication uses JWT.
- SQL queries use parameterized statements.
- Task access is restricted to authenticated users.
- Database credentials are stored in backend environment variables.
- CORS and Helmet are configured for application security.
- Never expose production database credentials in source code or documentation.

## 👨‍💻 Developer

**Vadlakonda Yashwanth**

GitHub: https://github.com/yashwantvadlakonda

Project: TaskFlow – PostgreSQL Challenge

---

**TaskFlow** – Organize Your Work. Manage Your Tasks. Improve Your Productivity.
