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
|   ├── Dockerfile
|   ├── .dockerignore
│   └── package.json
└── frontend/
|    ├── src/
|    │   ├── components/TaskForm.jsx
|    │   ├── components/TaskItem.jsx
|    │   ├── services/taskApi.js
|    │   ├── App.jsx
|    │   ├── main.jsx
|    │   └── styles.css
|    ├── .env.example
|    ├── Dockerfile
|    ├── .dockerignore
|    ├── index.html
|    ├── package.json
|    └── vite.config.js
├── load-testing/
│    └── loadtest.js
├── docker-compose.yaml
├── .dockerignore
└── .env.example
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

## 6. Docker

Containerized TaskFlow using Docker and Docker Compose.

- Created separate Dockerfiles for frontend and backend.
- Configured frontend, backend and MongoDB services.
- Used environment variables and Docker networking for service communication.
- Configured persistent MongoDB storage using Docker volumes.
- Applied backend CPU and memory resource limits.

**Commands:**

```bash
# Build and start services
docker compose up --build 

# Check running containers
docker compose ps 

# View service logs
docker compose logs [container-name] 

# Stop and remove containers
docker compose down 

# – List Docker networks
docker network ls 

# – Inspect Compose network
docker network inspect taskflow_default 

# – Monitor container resource usage
docker stats 

# – Stop the backend container's main process and observe restart behaviour
docker exec taskflow-backend sh -c "kill 1" 
```

## 7. API Load Testing Using k6

Used **k6**, an open-source load-testing tool, to evaluate backend API performance under multiple simultaneous virtual users.

### Test scenario

Each virtual user repeatedly performs the following operations:

1. GET – Fetch all tasks.
2. POST – Create a new task.
3. DELETE – Delete the newly created task.

This helps test API response times, request failures and backend behaviour under load.

### Load configuration

| Stage | Duration | Target VUs |
|---|---|---|
| 1 | 20 seconds | 10 |
| 2 | 30 seconds | 25 |
| 3 | 30 seconds | 50 |
| 4 | 20 seconds | 0 |

The test gradually increases the number of virtual users up to 50 and then ramps down.

### Performance thresholds

| Threshold | Meaning |
|---|---|
| `http_req_failed: rate<0.1` | Less than 10% of HTTP requests should fail. |
| `http_req_duration: p(95)<2000` | 95% of HTTP requests should complete within 2 seconds. |

### Running k6 Using Docker

k6 runs inside a Docker container, so there is no need to install it directly on the host machine.

**Execution command (Windows PowerShell):**

Run this command from the project root directory:

```powershell
docker run --rm -v "${PWD}/load-testing:/scripts" -w /scripts grafana/k6 run loadtest.js
```

**Command explanation:**

|Option	|Meaning|
|-------|-------|
|docker run	|Creates and runs a container.|
|--rm	|Removes the container after execution.|
|-v	|Mounts the local directory into the container.|
|-w /scripts	|Sets the container's working directory.|
|grafana/k6	|Official k6 Docker image.|
|run loadtest.js	|Executes the k6 test script.|

### Volume mapping:
```text
Local:     taskflow/load-testing
                  |
                  v
Container: /scripts
```

### Test reports

k6 displays a summary in the console after execution. It can also export detailed test metrics into a JSON file for later analysis.

*Example output file:* `load-testing/summary.json`

## 8. Kubernetes Setup

### 8.1 Install Prerequisites

```powershell
# Check Docker OS type, CPU and Memory
docker info --format '{{.OSType}}'
docker info --format '{{.NCPU}}'
docker info --format '{{.MemTotal}}'

# Check Winget
winget --version

# Install Kind
winget install -e --id Kubernetes.kind

# Install Kubectl
winget install -e --id Kubernetes.kubectl

# Verify installations
kind version
kubectl version --client
```

### 8.2 Create Kind Cluster

Create `k8s/kind-config.yaml`.

```powershell
kind create cluster --name taskflow --config .\k8s\kind-config.yaml --wait 5m
```

### 8.3 Verify Cluster

```powershell
# Check Kind clusters
kind get clusters

# Check Kubernetes context
kubectl config current-context

# Check nodes
kubectl get nodes -o wide

# Inspect a node
kubectl describe node taskflow-control-plane

# Check namespaces
kubectl get namespaces

# Check all Pods
kubectl get pods -A

# Check Kubernetes system Pods
kubectl get pods -n kube-system -o wide

# Check Docker containers
docker ps
```

### 8.4 Kubernetes YAML Structure

Basic structure:

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: taskflow
```

| Field | Description |
|---|---|
| `apiVersion` | Kubernetes API version |
| `kind` | Resource type |
| `metadata` | Resource information |
| `spec` | Desired configuration (not required for every resource) |

### 8.5 Create and Manage Namespace

Create `k8s/namespace.yaml`.

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: taskflow
```

```powershell
# Create or update namespace using YAML
kubectl apply -f k8s/namespace.yaml

# List all namespaces
kubectl get namespaces

# Get a specific namespace
kubectl get namespace taskflow

# Display namespace details
kubectl describe namespace taskflow

# Display namespace YAML
kubectl get namespace taskflow -o yaml

# Get namespace with additional information
kubectl get namespaces -o wide

# Delete namespace using YAML
kubectl delete -f k8s/namespace.yaml

# Delete namespace using name
kubectl delete namespace taskflow

# Recreate namespace
kubectl apply -f k8s/namespace.yaml
```

**Important:** Deleting a namespace also deletes its namespaced resources, such as Pods, Deployments, Services and ConfigMaps.

### 8.6 Important kubectl Commands

| Command | Purpose |
|---|---|
| `kubectl get` | List resources |
| `kubectl describe` | Detailed resource information |
| `kubectl apply -f` | Create/update using YAML |
| `kubectl delete -f` | Delete using YAML |
| `kubectl delete` | Delete a resource |

**Imperative:** Directly tell Kubernetes what action to perform.

**Declarative:** Define the desired state in YAML and apply it.

```powershell
# Imperative
kubectl create namespace taskflow

# Declarative
kubectl apply -f k8s/namespace.yaml
```

### 8.7 Pods

A Pod is the smallest deployable unit in Kubernetes. It contains one or more containers.

**Pod YAML:** `k8s/nginx-pod.yaml`

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: nginx-pod
  namespace: taskflow
  labels:
    app: taskflow
    component: learning
spec:
  containers:
    - name: nginx-container
      image: nginx:latest
      ports:
        - containerPort: 80
```

```powershell
# Create Pod
kubectl apply -f k8s/nginx-pod.yaml

# List Pods in taskflow namespace
kubectl get pods -n taskflow

# Display additional information
kubectl get pods -n taskflow -o wide

# Inspect Pod
kubectl describe pod nginx-pod -n taskflow

# Execute command inside container
kubectl exec -it nginx-pod -n taskflow -- bash

# View logs
kubectl logs nginx-pod -n taskflow

# Continuously monitor logs
kubectl logs -f nginx-pod -n taskflow

# Delete Pod
kubectl delete pod nginx-pod -n taskflow
```

### 8.8 Labels and Selectors

Labels are key-value pairs used to identify and organize Kubernetes resources.

Selectors find resources using their labels.

```powershell
# Display labels
kubectl get pods -n taskflow --show-labels

# Select by label
kubectl get pods -n taskflow -l app=taskflow

# Select using multiple labels
kubectl get pods -n taskflow -l app=taskflow,component=learning
```

## Troubleshooting
- **MongoDB connection refused:** confirm the MongoDB service is running and the URI is correct.
- **Port 5000 already in use:** change `PORT` in `backend/.env`.
- **Port 5173 already in use:** Vite will offer another available port.
- **Frontend cannot reach API:** confirm the backend is running and `VITE_API_BASE_URL` matches its address.
- **CORS error:** confirm `CLIENT_ORIGIN` exactly matches the frontend URL.

This is a learning/demo application, not a production-ready system. It intentionally omits authentication, authorization, automated tests and production hardening so the focus stays on Docker and Kubernetes.
