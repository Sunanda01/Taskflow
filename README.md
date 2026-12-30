# TaskFlow — MERN Task Management Demo

A small React + Express + MongoDB application for practising Docker and Kubernetes.

## Features
- Create, list, view, update and delete tasks
- Search by task title or description
- Filter by Pending, In Progress and Completed
- Backend health endpoint: `GET /api/health`
- Backend configuration through environment variables

## Prerequisites
- Node.js 20 or later (Node.js 22 LTS recommended)
- npm
- MongoDB Community Server running locally, OR a local MongoDB instance you already have
- Git (optional)

No paid services are required. This project does not use a hosted database.

## Project structure

```text
taskflow/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/taskController.js
│   │   ├── middleware/errorHandler.js
│   │   ├── models/Task.js
│   │   ├── routes/taskRoutes.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/TaskForm.jsx
    │   ├── components/TaskItem.jsx
    │   ├── services/taskApi.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── styles.css
    ├── .env.example
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## 1. Start MongoDB

Install MongoDB Community Server and make sure the MongoDB service is running.

The default connection string used by the backend is:

```text
mongodb://127.0.0.1:27017/taskflow
```

If MongoDB is installed as a Windows service, it may already start automatically. On Linux, start the `mongod` service using your distribution's service manager.

## 2. Start the backend

Open a terminal:

```bash
cd taskflow/backend
```

Create your local environment file:

```bash
# Windows PowerShell
Copy-Item .env.example .env

# macOS / Linux
cp .env.example .env
```

Install dependencies and start the API:

```bash
npm install
npm run dev
```

The backend runs at `http://localhost:5000`.

Check the health endpoint:

```text
http://localhost:5000/api/health
```

Expected response:

```json
{
  "status": "ok",
  "message": "TaskFlow API is running"
}
```

## 3. Start the frontend

Open a second terminal:

```bash
cd taskflow/frontend
```

Create the environment file:

```bash
# Windows PowerShell
Copy-Item .env.example .env

# macOS / Linux
cp .env.example .env
```

Install dependencies and start React:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

## 4. Test the application

Use the UI to:
1. Create a task with a title and optional description.
2. Change its status.
3. Search for a task by title or description.
4. Filter by status.
5. Edit a task.
6. Delete a task.

You can also test the API using Postman or curl.

### API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/tasks` | List tasks; optional `status` and `search` query parameters |
| GET | `/api/tasks/:id` | Get one task |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

Example create request:

```http
POST http://localhost:5000/api/tasks
Content-Type: application/json

{
  "title": "Learn Docker",
  "description": "Build and run the TaskFlow containers",
  "status": "Pending"
}
```

Example filters:

```text
GET http://localhost:5000/api/tasks?status=Pending
GET http://localhost:5000/api/tasks?search=docker
GET http://localhost:5000/api/tasks?status=Completed&search=api
```

## 5. Environment variables

Backend (`backend/.env`):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
CLIENT_ORIGIN=http://localhost:5173
```

Frontend (`frontend/.env`):

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Do not commit `.env` files. They are ignored by Git.

## Notes for the later Docker/Kubernetes stages
- The frontend calls the backend using `VITE_API_BASE_URL`.
- The backend reads `MONGO_URI` and `PORT` from environment variables.
- `GET /api/health` is available for later container and Kubernetes health checks.
- For Docker Compose/Kubernetes, the MongoDB hostname will change from `127.0.0.1` to the relevant service name. We will change configuration, not application logic.
- Vite embeds `VITE_*` variables into the frontend at build time. We will discuss this when containerizing the frontend.

## Troubleshooting
- **MongoDB connection refused:** confirm the MongoDB service is running and the URI is correct.
- **Port 5000 already in use:** change `PORT` in `backend/.env`.
- **Port 5173 already in use:** Vite will offer another available port.
- **Frontend cannot reach API:** confirm the backend is running and `VITE_API_BASE_URL` matches its address.
- **CORS error:** confirm `CLIENT_ORIGIN` exactly matches the frontend URL.

This is a learning/demo application, not a production-ready system. It intentionally omits authentication, authorization, automated tests and production hardening so the focus stays on Docker and Kubernetes.
