# CodeAlpha_ProjectManagement

A full-stack collaborative project management tool (like Trello/Asana) built for the CodeAlpha internship.

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18 + React Router + Vite      |
| Backend  | Node.js + Express.js + Socket.io    |
| Database | PostgreSQL                          |
| Auth     | JWT + bcrypt                        |
| Realtime | WebSockets (Socket.io)              |

## Features

- Create and manage multiple projects
- Kanban board with 4 columns: To Do, In Progress, In Review, Done
- Quick-add tasks by typing in any column
- Task detail modal with full editing
- Assign tasks to team members
- Priority levels (Low, Medium, High)
- Due dates
- Comments on tasks (with delete)
- Add members to projects
- Real-time notifications (WebSocket)
- Notification bell with unread count
- Dashboard with project stats

## Project Structure

```
CodeAlpha_ProjectManagement/
├── client/                   ← React frontend
│   ├── src/
│   │   ├── context/AuthContext.jsx
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── TaskModal.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ProjectBoard.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── server/
    ├── routes/
    │   ├── auth.js
    │   ├── projects.js
    │   ├── tasks.js
    │   ├── comments.js
    │   └── notifications.js
    ├── middleware/auth.js
    ├── db/
    │   ├── pool.js
    │   └── schema.sql
    ├── index.js
    └── package.json
```

## Setup Instructions

### 1. Database setup (pgAdmin)
Create database `projectmgmt_db`, then run `server/db/schema.sql` in Query Tool.

### 2. Backend
```bash
cd server
# Create .env from .env.example, set DATABASE_URL and JWT_SECRET
npm install
node index.js     # runs on port 5001
```

### 3. Frontend
```bash
cd client
npm install
npm run dev       # runs on port 5174
```

Open http://localhost:5174

## API Endpoints

| Method | Endpoint                        | Auth | Description           |
|--------|---------------------------------|------|-----------------------|
| POST   | /api/auth/register              | —    | Register              |
| POST   | /api/auth/login                 | —    | Login                 |
| GET    | /api/auth/me                    | JWT  | Current user          |
| GET    | /api/auth/users                 | JWT  | All users             |
| GET    | /api/projects                   | JWT  | My projects           |
| POST   | /api/projects                   | JWT  | Create project        |
| GET    | /api/projects/:id               | JWT  | Project + members     |
| POST   | /api/projects/:id/members       | JWT  | Add member            |
| DELETE | /api/projects/:id               | JWT  | Delete project        |
| GET    | /api/tasks/project/:id          | JWT  | Tasks for project     |
| POST   | /api/tasks                      | JWT  | Create task           |
| PATCH  | /api/tasks/:id                  | JWT  | Update task           |
| DELETE | /api/tasks/:id                  | JWT  | Delete task           |
| GET    | /api/comments/task/:id          | JWT  | Task comments         |
| POST   | /api/comments                   | JWT  | Add comment           |
| DELETE | /api/comments/:id               | JWT  | Delete comment        |
| GET    | /api/notifications              | JWT  | My notifications      |
| PATCH  | /api/notifications/read-all     | JWT  | Mark all read         |

Built by Ayesha Sabir — CodeAlpha Full Stack Internship
