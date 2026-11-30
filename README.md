# TaskFlow – Full-Stack Task Management System

TaskFlow is a full-stack, SaaS-style task management application designed to help users create, organize, prioritize, and track their daily tasks through a responsive dashboard.

The application provides secure user authentication, task management, priority tracking, subtasks, tags, and real-time dashboard statistics.

TaskFlow uses **React and Vite** for the frontend, **Node.js and Express.js** for the backend REST API, **JWT** for authentication, and **PostgreSQL** for persistent relational data storage.

The project demonstrates how a full-stack application can use PostgreSQL to manage structured data, maintain relationships between tables, execute SQL queries, and securely handle user-specific records.

## 🚀 Live Application

- **Frontend:** https://taskflow-1-66p7.onrender.com/
- **Backend API:** https://taskflow-ghkl.onrender.com/api
- **GitHub Repository:** https://github.com/yashwantvadlakonda/TaskFlow
- **Demo Video:**https://youtu.be/i9tUO52dp4w
- **PostgreSQL & pgAdmin Demonstration:**https://youtu.be/AG1xvGTxz3w

## 📌 Problem Statement

Managing daily tasks without a structured system can become difficult, especially when users need to track deadlines, organize priorities, monitor progress, and manage multiple activities.

Basic task lists often lack important features such as:

- Organized task categorization.
- Priority-based task management.
- Progress tracking.
- Deadline monitoring.
- Subtask management.
- Centralized productivity statistics.

TaskFlow aims to solve these problems by providing a centralized platform where users can manage their tasks efficiently and monitor their productivity through a dashboard.

## 💡 Solution

TaskFlow combines a responsive user interface, secure authentication, REST APIs, and PostgreSQL database integration.

Users can:

1. Create an account and securely log in.
2. Create and manage personal tasks.
3. Assign priorities and task statuses.
4. Organize tasks using tags and subtasks.
5. Search, filter, and sort tasks.
6. Monitor task progress through dashboard statistics.
7. Access their saved tasks across sessions.

The application maintains user-specific records using relational database relationships and authenticated backend operations.

## ✨ Features

### 1. User Authentication

- Secure user registration and login.
- Password hashing using bcrypt.
- JWT-based authentication with 7-day tokens.
- Protected API routes.
- User-specific data access.

### 2. Task Management

Users can manage their daily activities through:

- Create, edit, update, and delete tasks.
- Task priorities: Low, Medium, and High.
- Task statuses: Pending, In Progress, and Completed.
- Task descriptions and due dates.
- Tags for task categorization.
- Subtask creation and completion tracking.
- Search and filtering functionality.
- Sorting by priority and due date.

### 3. Dashboard

The dashboard provides an overview of task activity.

It includes:

- Total tasks.
- Pending tasks.
- Completed tasks.
- Overdue tasks.
- Kanban-style task management.
- Statistics retrieved from PostgreSQL.

### 4. PostgreSQL Database Integration

PostgreSQL is used as the primary relational database.

The application demonstrates:

- Relational database architecture.
- Primary and foreign key constraints.
- One-to-many and many-to-many relationships.
- Database indexes for efficient queries.
- Parameterized SQL queries.
- User-specific task isolation.
- Aggregate queries using COUNT and FILTER.
- Persistent storage for users, tasks, tags, and subtasks.

## 🏗️ System Architecture

The application follows a client-server architecture.

```mermaid
flowchart TD
    A[User Browser] --> B[React + Vite Frontend]
    B -->|HTTP REST Requests + JWT| C[Express.js Backend]
    C --> D[Authentication Middleware]
    D --> E[Node PostgreSQL Connection Pool]
    E --> F[(PostgreSQL Database)]

    F --> G[Users Table]
    F --> H[Tasks Table]
    F --> I[Tags Table]
    F --> J[Task Tags Table]
    F --> K[Subtasks Table]

    G --> H
    H --> J
    I --> J
    H --> K
```

### Architecture Workflow

1. The user interacts with the React frontend.
2. The frontend sends HTTP requests to the Express.js backend.
3. Authentication middleware validates JWT tokens for protected routes.
4. The backend processes requests using Node.js and the PostgreSQL driver.
5. PostgreSQL executes the required SQL operations.
6. The backend returns the results to the frontend.
7. The dashboard displays updated task information and statistics.

## 🗄️ PostgreSQL Database Design

PostgreSQL acts as the persistent relational database for TaskFlow.

The database schema is maintained in:

`database/schema.sql`

### Database Tables

**1. users**

Stores registered user information.

Important fields:

- `id` – Primary key.
- `name` – User name.
- `email` – User email address.
- `password_hash` – Hashed password.

**2. tasks**

Stores tasks created by users.

Important fields:

- `id` – Primary key.
- `user_id` – Foreign key referencing users.
- `title` – Task title.
- `description` – Task description.
- `priority` – Task priority.
- `status` – Current task status.
- `due_date` – Task deadline.

**3. tags**

Stores available task categories.

Important fields:

- `id` – Primary key.
- `name` – Tag name.

**4. task_tags**

Connects tasks with their assigned tags.

Important fields:

- `task_id` – Foreign key referencing tasks.
- `tag_id` – Foreign key referencing tags.

This table implements a many-to-many relationship between tasks and tags.

**5. subtasks**

Stores smaller activities associated with a parent task.

Important fields:

- `id` – Primary key.
- `task_id` – Foreign key referencing tasks.
- `title` – Subtask title.
- `completed` – Completion status.

### Database Relationships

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

### Important Database Concepts Implemented

- **Primary Keys:** Uniquely identify records in database tables.
- **Foreign Keys:** Maintain relationships between users, tasks, tags, and subtasks.
- **One-to-Many Relationships:** One user can own multiple tasks, and one task can contain multiple subtasks.
- **Many-to-Many Relationships:** Multiple tags can be assigned to multiple tasks through the `task_tags` junction table.
- **Indexes:** Improve query performance.
- **Aggregate Functions:** Calculate dashboard statistics using SQL aggregation.

## 🔄 How the PostgreSQL Workflow Works

When a user creates a task, the following process takes place:

```text
User Creates a Task
        |
        v
React Frontend
        |
        v
Express.js REST API
        |
        v
JWT Authentication
        |
        v
Backend SQL Query
        |
        v
PostgreSQL Database
        |
        v
Task Record Stored
        |
        v
API Response
        |
        v
Dashboard Updated
```

The database also supports other operations:

- Registration and login through the users table.
- Task creation and updates through the tasks table.
- Tag assignments through the task_tags table.
- Subtask management through the subtasks table.
- Dashboard statistics through SQL aggregate queries.

This approach ensures that application data remains persistent instead of existing only in browser state.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend user interface |
| Vite | Frontend development and build tool |
| Tailwind CSS | Responsive styling |
| Node.js | Backend runtime |
| Express.js | REST API development |
| TypeScript / JavaScript | Application development |
| PostgreSQL | Relational database |
| node-postgres (pg) | PostgreSQL connectivity |
| JWT | Authentication |
| bcrypt | Password hashing |
| Zod | Data validation |
| Render | Application and database deployment |
| Vercel | Additional frontend deployment |
| Git & GitHub | Version control and source code hosting |

## 📂 Project Structure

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

## 🔌 REST API Endpoints

The application uses Express.js REST APIs to communicate between the frontend and PostgreSQL database.

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/api/health` | No | API health check |
| POST | `/api/auth/register` | No | Register a new user |
| POST | `/api/auth/login` | No | Authenticate user |
| GET | `/api/auth/me` | JWT | Get current user |
| GET | `/api/tasks` | JWT | Retrieve user tasks |
| GET | `/api/tasks/stats` | JWT | Retrieve dashboard statistics |
| POST | `/api/tasks` | JWT | Create a task |
| PUT | `/api/tasks/:id` | JWT | Update a task |
| DELETE | `/api/tasks/:id` | JWT | Delete a task |

### Authentication Header

Protected API requests require a JWT token.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## 💻 Getting Started

### Prerequisites

Make sure the following tools are installed:

- Node.js 20 or later.
- npm.
- PostgreSQL 14 or later.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/yashwantvadlakonda/TaskFlow.git
```

Navigate into the project directory:

```bash
cd TaskFlow
```

### 2. Install Dependencies

```bash
npm install
npm run install:all
```

### 3. Create PostgreSQL Database

Open PostgreSQL or pgAdmin and execute:

```sql
CREATE DATABASE taskflow;
```

### 4. Initialize Database Schema

Execute the schema file:

```bash
psql -d taskflow -f database/schema.sql
```

### 5. Configure Environment Variables

Create environment files using the example configurations.

For PowerShell:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

**Backend `.env`**

```env
PORT=4000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_strong_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

**Frontend `.env`**

```env
VITE_API_URL=http://localhost:4000/api
```

**Important:** Never upload `.env` files, database passwords, or JWT secrets to GitHub.

### 6. Run the Application

Start the frontend and backend using:

```bash
npm run dev
```

Open the application:

http://localhost:5173

Register an account and start managing your tasks.

## ☁️ Deployment

TaskFlow is currently deployed using Render.

### PostgreSQL Database – Render

- Database name: `taskflow-db`.
- Provider: Render PostgreSQL.
- PostgreSQL version: 18.
- Region: Oregon.
- Connection: Backend connects through the private Internal Database URL.

The database schema is initialized using:

`database/schema.sql`

### Backend – Render

- Service: TaskFlow.
- Root Directory: `backend`.
- Build Command: `npm install`.
- Start Command: `npm start`.
- Backend URL: https://taskflow-ghkl.onrender.com/api

Environment variables:

```env
PORT=4000
NODE_ENV=production
DATABASE_URL=your_render_internal_database_url
JWT_SECRET=your_secure_random_secret
CLIENT_URL=https://taskflow-1-66p7.onrender.com
```

### Frontend – Render

- Service: TaskFlow-1.
- Root Directory: `frontend`.
- Build Command: `npm install && npm run build`.
- Publish Directory: `dist`.

Frontend URL:

https://taskflow-1-66p7.onrender.com/

Environment variable:

```env
VITE_API_URL=https://taskflow-ghkl.onrender.com/api
```

### Vercel Deployment

The frontend can also be deployed on Vercel.

Deployment configuration:

1. Import the GitHub repository.
2. Set the Root Directory to `frontend`.
3. Select Vite as the framework.
4. Set the Build Command to `npm run build`.
5. Set the Output Directory to `dist`.
6. Configure `VITE_API_URL` with the deployed backend API URL.
7. Configure backend CORS to allow the Vercel frontend domain.


## 🧪 Application Verification

### 1. Backend Health Check

Check whether the backend API is responding:

```powershell
Invoke-RestMethod "https://taskflow-ghkl.onrender.com/api/health"
```

### 2. Frontend Build Verification

```bash
cd frontend
npm install
npm run build
```

### 3. Database Verification

Check the PostgreSQL tables:

```bash
psql "$env:DATABASE_URL" -c "\dt"
```

### 4. Functional Verification

Test the following application workflows:

- Register a new user.
- Log in using registered credentials.
- Create a new task.
- Update task details and status.
- Assign priorities and tags.
- Create and complete subtasks.
- Delete a task.
- Verify that dashboard statistics reflect database records.
- Refresh the application and verify that saved tasks remain available.

## 🔐 Security Practices

TaskFlow follows several application security practices:

- Passwords are hashed using bcrypt.
- JWT-based authentication protects private API routes.
- Parameterized SQL queries help prevent SQL injection.
- User-specific task access is enforced by backend queries.
- Database credentials are stored in backend environment variables.
- CORS is configured for frontend-backend communication.
- Helmet is used for additional HTTP security headers.
- Sensitive credentials are excluded from source control.

## 📚 What I Learned

Building TaskFlow helped me understand how a full-stack application works from frontend interaction to backend processing and relational database storage.

Key learning outcomes include:

**1. PostgreSQL Database Design**

Learned how to create relational tables, define primary and foreign keys, and establish one-to-many and many-to-many relationships.

**2. SQL Queries and Database Operations**

Practiced inserting, retrieving, updating, and deleting records using SQL queries.

**3. Database Relationships**

Understood how users, tasks, tags, and subtasks are connected through relational database constraints.

**4. Backend Development**

Learned how to develop REST APIs using Node.js and Express.js and connect them to PostgreSQL using the `pg` library.

**5. Authentication and Security**

Implemented password hashing, JWT authentication, protected routes, and parameterized SQL queries.

**6. Database Aggregation**

Used SQL aggregate functions to calculate task statistics for the dashboard.

**7. Full-Stack Integration**

Understood how React communicates with backend APIs and how backend operations interact with PostgreSQL.

**8. Deployment**

Gained practical experience deploying a full-stack application and configuring environment variables for production.

## 🔮 Future Improvements

Possible improvements for future versions include:

- Task reminders and deadline notifications.
- Calendar-based task scheduling.
- Drag-and-drop Kanban task management.
- Advanced productivity analytics.
- Recurring tasks.
- File attachments.
- Team collaboration and shared projects.
- User profile management.
- Improved mobile experience.

## 🔗 Project Links

- **Live Application:** https://taskflow-1-66p7.onrender.com/
- **Backend API:** https://taskflow-ghkl.onrender.com/api
- **GitHub Repository:** https://github.com/yashwantvadlakonda/TaskFlow
- **Demo Video:** To be added.

## 👨‍💻 Developer

**Vadlakonda Yashwanth**

B.Tech Student | AI & Machine Learning

GitHub: https://github.com/yashwantvadlakonda

Project: TaskFlow – PostgreSQL Challenge

---

**TaskFlow – Organize Your Work. Manage Your Tasks. Improve Your Productivity.**
