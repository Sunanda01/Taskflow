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

### 8.9 ReplicaSets

A ReplicaSet maintains the desired number of Pod replicas.

In our project, we use Deployments to manage ReplicaSets automatically.

```powershell
# List ReplicaSets
kubectl get replicasets -n taskflow

# Display ReplicaSets with additional details
kubectl get rs -n taskflow -o wide

# Inspect a ReplicaSet
kubectl describe rs <replicaset-name> -n taskflow

# Watch ReplicaSets
kubectl get rs -n taskflow -w
```

### 8.10 Deployments

A Deployment manages application Pods and ReplicaSets.

It provides scaling, rolling updates, self-healing and rollback.

We deploy MongoDB, Backend and Frontend using Deployments.

#### Step 1: Load Docker Images into Kind

Kind runs Kubernetes nodes inside Docker. Load locally built images into the cluster.

```powershell
# Load backend image
kind load docker-image taskflow-backend:latest --name taskflow

# Load frontend image
kind load docker-image taskflow-frontend:latest --name taskflow

# Load MongoDB image if required
kind load docker-image mongo:8 --name taskflow

# Verify Docker images
docker images
```

#### Step 2: Deploy MongoDB

MongoDB is deployed first because the backend depends on it.

```powershell
# Create PersistentVolumeClaim
kubectl apply -f k8s/mongodb/pvc.yaml

# Create MongoDB Deployment
kubectl apply -f k8s/mongodb/deployment.yaml

# Create MongoDB Service
kubectl apply -f k8s/mongodb/service.yaml
```

#### Step 3: Deploy Backend

```powershell
# Create ConfigMap
kubectl apply -f k8s/backend/configmap.yaml

# Create Secret
kubectl apply -f k8s/backend/secret.yaml

# Create Backend Deployment
kubectl apply -f k8s/backend/deployment.yaml

# Create Backend Service
kubectl apply -f k8s/backend/service.yaml
```

#### Step 4: Deploy Frontend

```powershell
# Create Frontend Deployment
kubectl apply -f k8s/frontend/deployment.yaml

# Create Frontend Service
kubectl apply -f k8s/frontend/service.yaml
```

#### Step 5: Verify Deployments

```powershell
# List all Deployments
kubectl get deployments -n taskflow

# List Pods
kubectl get pods -n taskflow -o wide

# List ReplicaSets
kubectl get rs -n taskflow

# Inspect Backend Deployment
kubectl describe deployment backend -n taskflow

# Inspect Frontend Deployment
kubectl describe deployment frontend -n taskflow

# Inspect MongoDB Deployment
kubectl describe deployment mongodb -n taskflow
```

#### Step 6: Scaling Deployments

```powershell
# Scale Backend to 3 replicas
kubectl scale deployment backend --replicas=3 -n taskflow

# Scale Frontend to 2 replicas
kubectl scale deployment frontend --replicas=2 -n taskflow

# Verify replica count
kubectl get deployments -n taskflow

# Watch Pod creation
kubectl get pods -n taskflow -w
```

#### Step 7: Rolling Updates and Rollback

```powershell
# View rollout status
kubectl rollout status deployment/backend -n taskflow

# View rollout history
kubectl rollout history deployment/backend -n taskflow

# Restart Deployment
kubectl rollout restart deployment/backend -n taskflow

# Rollback to previous revision
kubectl rollout undo deployment/backend -n taskflow

# View rollout history again
kubectl rollout history deployment/backend -n taskflow
```

### 8.11 Services

A Service provides a stable network endpoint to access Pods.

We used ClusterIP for internal communication and NodePort for additional external-access testing.

#### Step 1: Create Services

```powershell
# MongoDB Service
kubectl apply -f k8s/mongodb/service.yaml

# Backend ClusterIP Service
kubectl apply -f k8s/backend/service.yaml

# Frontend ClusterIP Service
kubectl apply -f k8s/frontend/service.yaml

# Backend NodePort Service
kubectl apply -f k8s/backend/nodeport-service.yaml
```

#### Step 2: Verify Services

```powershell
# List Services
kubectl get services -n taskflow

# Display additional details
kubectl get services -n taskflow -o wide

# Inspect Backend Service
kubectl describe service backend -n taskflow

# Inspect MongoDB Service
kubectl describe service mongodb -n taskflow

# Check Service endpoints
kubectl get endpoints -n taskflow
```

#### Step 3: Test Internal Communication

We used a temporary test-client Pod to test internal Service communication.

```powershell
# Create temporary test-client
kubectl run test-client -n taskflow --image=busybox:1.36 --restart=Never -- sleep 3600

# Access test-client
kubectl exec -it test-client -n taskflow -- sh
```

Inside the container:

```sh
# Test Backend Service
wget -qO- http://backend:5000/api/health

# Test MongoDB Service DNS
nslookup mongodb

# Test Backend Service DNS
nslookup backend
```

Exit:

```sh
exit
```

#### Step 4: Check Service DNS

```text
# Same namespace
backend

# Cross namespace
backend.taskflow

# Fully qualified DNS
backend.taskflow.svc.cluster.local
```

### 8.12 ConfigMaps and Secrets

ConfigMaps and Secrets provide configuration to application containers without hardcoding values in application images.

#### Step 1: Apply Configuration

```powershell
# Apply Backend ConfigMap
kubectl apply -f k8s/backend/configmap.yaml

# Apply Backend Secret
kubectl apply -f k8s/backend/secret.yaml
```

#### Step 2: Verify Configuration

```powershell
# List ConfigMaps
kubectl get configmaps -n taskflow

# Inspect ConfigMap
kubectl describe configmap backend-config -n taskflow

# List Secrets
kubectl get secrets -n taskflow

# Inspect Secret metadata
kubectl describe secret backend-secret -n taskflow
```

#### Step 3: Restart Deployment After Configuration Changes

Environment variables sourced from ConfigMaps and Secrets do not automatically update inside existing containers.

```powershell
kubectl rollout restart deployment/backend -n taskflow

kubectl rollout status deployment/backend -n taskflow
```

**Important:** Do not commit actual Secret values to GitHub. Add the actual secret file to `.gitignore` and maintain a placeholder example file.

### 8.13 Resource Requests, Limits and Probes

We configured resource requests, limits and health probes in the Backend Deployment.

#### Step 1: Verify Resource Configuration

```powershell
# Inspect Backend Deployment
kubectl describe deployment backend -n taskflow

# Check Pod resource usage
kubectl top pods -n taskflow

# Check node resource usage
kubectl top nodes
```

#### Step 2: Inspect Pod Health

```powershell
# List Pods
kubectl get pods -n taskflow

# Inspect a specific Pod
kubectl describe pod <pod-name> -n taskflow

# Check Pod events and probe failures
kubectl get events -n taskflow --sort-by=.metadata.creationTimestamp
```

We configured:

- Startup Probe: Checks whether the application has started.
- Liveness Probe: Checks whether the container should be restarted.
- Readiness Probe: Checks whether the Pod can receive traffic.

### 8.14 Persistent Volumes and Persistent Volume Claims

We configured persistent storage for MongoDB.

#### Step 1: Create PVC

```powershell
kubectl apply -f k8s/mongodb/pvc.yaml
```

#### Step 2: Verify PVC and PV

```powershell
# List PVCs
kubectl get pvc -n taskflow

# List PVs
kubectl get pv

# Inspect PVC
kubectl describe pvc mongodb-pvc -n taskflow

# Inspect StorageClasses
kubectl get storageclass
```

#### Step 3: Verify MongoDB Storage

```powershell
# Get MongoDB Pod
kubectl get pods -n taskflow -l app=mongodb

# Access MongoDB shell
kubectl exec -it <mongodb-pod-name> -n taskflow -- mongosh
```

Inside MongoDB:

```javascript
use taskflow

db.k8s_test.insertOne({
  message: "Persistent storage works"
})

db.k8s_test.find()
```

Exit MongoDB:

```javascript
exit
```

#### Step 4: Test Persistence

```powershell
# Delete MongoDB Pod
kubectl delete pod <mongodb-pod-name> -n taskflow

# Wait for Deployment to recreate the Pod
kubectl get pods -n taskflow -w

# Access the newly created MongoDB Pod
kubectl exec -it <new-mongodb-pod-name> -n taskflow -- mongosh
```

Inside MongoDB:

```javascript
use taskflow
db.k8s_test.find()
```

The previously inserted document should still exist because data is stored through the PVC.

**Important:** Deleting a Pod does not delete its PVC. Deleting a PVC can delete the underlying storage depending on the PV reclaim policy.

### 8.15 Ingress Using Traefik

Ingress provides HTTP routing to different Kubernetes Services through a single entry point.

We used Traefik as our Ingress Controller.

#### Step 1: Install Helm

```powershell
winget install Helm.Helm

# Verify
helm version
```

#### Step 2: Add Traefik Helm Repository

```powershell
helm repo add traefik https://traefik.github.io/charts

helm repo update
```

#### Step 3: Install Traefik

```powershell
helm install traefik traefik/traefik --namespace traefik --create-namespace
```

#### Step 4: Verify Traefik

```powershell
# Check Traefik namespace
kubectl get namespaces

# Check Traefik Pods
kubectl get pods -n traefik

# Check Traefik Service
kubectl get services -n traefik
```

#### Step 5: Create Ingress

```powershell
kubectl apply -f k8s/ingress/ingress.yaml
```

#### Step 6: Verify Ingress

```powershell
# List Ingress resources
kubectl get ingress -n taskflow

# Inspect Ingress
kubectl describe ingress taskflow-ingress -n taskflow
```

#### Step 7: Access Application Through Ingress

```powershell
kubectl port-forward -n traefik service/traefik 8080:80
```

Keep this terminal running.

Open:

```text
http://localhost:8080
```

Test Backend API:

```powershell
curl http://localhost:8080/api/health

curl http://localhost:8080/api/tasks
```

We verified that:
- `/` routes to Frontend Service.
- `/api` routes to Backend Service.
- Both applications are accessible through one local entry point.

**Important:** Port-forwarding is temporary. Stop it using `Ctrl + C`.

### 8.16 Metrics Server

Metrics Server collects CPU and memory usage from Kubernetes nodes and Pods.

HPA uses these metrics for resource-based autoscaling.

#### Step 1: Install Metrics Server

```powershell
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
```

#### Step 2: Configure Metrics Server for Kind

Kind's kubelet certificates caused TLS verification errors.

We added the following argument to the Metrics Server Deployment using:

```powershell
kubectl edit deployment metrics-server -n kube-system
```

```text
--kubelet-insecure-tls
```

This disables kubelet certificate verification. It is suitable only for our local learning environment, not production.

#### Step 3: Verify Metrics Server

```powershell
# Check Deployment
kubectl get deployments -n kube-system metrics-server

# Check Pod
kubectl get pods -n kube-system | Select-String metrics-server

# Check logs
kubectl logs deployment/metrics-server -n kube-system

# Check node metrics
kubectl top nodes

# Check Pod metrics
kubectl top pods -n taskflow
```

### 8.17 Horizontal Pod Autoscaler (HPA)

HPA automatically increases or decreases the number of Pods based on configured metrics.

We configured CPU-based autoscaling for the Backend Deployment.

#### Step 1: Create HPA

```powershell
kubectl apply -f k8s/backend/hpa.yaml
```

Our configuration:

- Target: Backend Deployment.
- Minimum replicas: 1.
- Maximum replicas: 5.
- Target CPU utilization: 50%.

#### Step 2: Verify HPA

```powershell
# List HPA
kubectl get hpa -n taskflow

# Inspect HPA
kubectl describe hpa backend-hpa -n taskflow

# Watch autoscaling
kubectl get hpa -n taskflow -w
```

#### Step 3: Create k6 Load Test

We created `load-testing/hpa-test.js` to generate traffic against the Backend API through Traefik.

Keep the Traefik port-forward running.

Run the load test:

```powershell
docker run --rm -i grafana/k6 run - < .\load-testing\hpa-test.js
```

#### Step 4: Monitor Autoscaling

Open another terminal:

```powershell
# Watch HPA
kubectl get hpa -n taskflow -w

# Watch Pods
kubectl get pods -n taskflow -w

# Watch resource usage
kubectl top pods -n taskflow
```

#### Step 5: Demonstrate Scale-up

For demonstration, we temporarily changed the CPU target from 50% to 15%.

```powershell
kubectl edit hpa backend-hpa -n taskflow
```

After changing the target, we ran k6 again and observed Backend replicas increase from 2 to 4.

Finally, we restored the CPU target to 50%.

**Important:** HPA manages replica count automatically. Avoid manually scaling the same Deployment while HPA is active.

---

### 8.18 General Kubernetes Troubleshooting Commands

```powershell
# List all resources in TaskFlow namespace
kubectl get all -n taskflow

# Get Pods with node information
kubectl get pods -n taskflow -o wide

# Inspect a Pod
kubectl describe pod <pod-name> -n taskflow

# View Pod logs
kubectl logs <pod-name> -n taskflow

# View previous container logs
kubectl logs <pod-name> -n taskflow --previous

# Follow logs
kubectl logs -f <pod-name> -n taskflow

# Execute commands inside a container
kubectl exec -it <pod-name> -n taskflow -- sh

# Check events
kubectl get events -n taskflow --sort-by=.metadata.creationTimestamp

# Check resource usage
kubectl top pods -n taskflow
kubectl top nodes

# Check Deployment status
kubectl rollout status deployment/backend -n taskflow

# Check application configuration
kubectl get configmaps -n taskflow
kubectl get secrets -n taskflow

# Check networking
kubectl get services -n taskflow
kubectl get endpoints -n taskflow
kubectl get ingress -n taskflow
```

## 8.19 NodeSelector

NodeSelector controls which Nodes Kubernetes can use to schedule a Pod.

It matches Node labels using key-value pairs.

### Step 1: Check Node Labels

```powershell
# List Nodes with labels
kubectl get nodes --show-labels

# List Nodes
kubectl get nodes
```

### Step 2: Add a Custom Node Label

```powershell
# Add label to a worker node
kubectl label nodes taskflow-worker workload=backend

# Verify the label
kubectl get nodes --show-labels
```

### Step 3: Configure NodeSelector

We reused the existing nginx-pod.yaml and added a NodeSelector matching workload=backend.

```powershell
# Apply the updated Pod configuration
kubectl apply -f .\k8s\nginx-pod.yaml

# Check Pod placement
kubectl get pod nginx-pod -n taskflow -o wide
```

The Pod was scheduled on taskflow-worker because it had the matching label.

### Step 4: Test Scheduling Failure

We changed the selector to workload=frontend, which did not exist on any Node.

Since NodeSelector is immutable for an existing Pod, we deleted and recreated the learning Pod.

```powershell
# Delete existing Pod
kubectl delete pod nginx-pod -n taskflow

# Recreate Pod
kubectl apply -f .\k8s\nginx-pod.yaml

# Check Pod status
kubectl get pods -n taskflow -o wide

# Inspect scheduling events
kubectl describe pod nginx-pod -n taskflow
```

The Pod remained Pending because no Node matched the required label.

### Important Concepts

- NodeSelector uses strict key-value matching.
- If no Node matches, the Pod remains Pending.
- Node labels help organize and control workload placement.
- NodeSelector is simple but less flexible than Node Affinity.

## 8.20 Node Affinity

Node Affinity provides more flexible Node selection than NodeSelector.

It supports two scheduling approaches:

- Required: The Pod must be scheduled on a matching Node.
- Preferred: Kubernetes prefers a matching Node but can choose another eligible Node.

### Important Terms

| Term | Description |
|---|---|
| requiredDuringSchedulingIgnoredDuringExecution | Mandatory scheduling condition |
| preferredDuringSchedulingIgnoredDuringExecution | Preferred scheduling condition |
| weight | Priority assigned to a preference |
| matchExpressions | Defines label matching conditions |

### Important Difference

| NodeSelector | Node Affinity |
|---|---|
| Simple key-value matching | Supports expressions and conditions |
| Mandatory matching | Mandatory or preferred matching |
| Less flexible | More flexible |

NodeSelector and required Node Affinity can also be used together. Both conditions must be satisfied.

## 8.21 Pod Affinity and Pod Anti-Affinity

These features control Pod placement relative to other Pods.

### Pod Affinity

Pod Affinity prefers or requires Pods to be scheduled near other matching Pods.

Example use cases:
- Keep Backend Pods close to Redis Pods.
- Place tightly coupled workloads in the same availability zone.

### Pod Anti-Affinity

Pod Anti-Affinity prefers or requires matching Pods to be scheduled separately.

Example use cases:
- Spread Backend replicas across different Nodes.
- Improve availability by avoiding a single Node failure affecting all replicas.

### Important Terms

| Term | Description |
|---|---|
| requiredDuringSchedulingIgnoredDuringExecution | Mandatory placement rule |
| preferredDuringSchedulingIgnoredDuringExecution | Preferred placement rule |
| topologyKey | Defines the topology boundary for placement |

Common topology keys:

- kubernetes.io/hostname: Node-level placement.
- topology.kubernetes.io/zone: Availability-zone-level placement.

### Node Affinity vs Pod Affinity

| Feature | Purpose |
|---|---|
| Node Affinity | Select Nodes using Node labels |
| Pod Affinity | Place Pods near matching Pods |
| Pod Anti-Affinity | Keep matching Pods apart |

Important: Strict Pod Anti-Affinity can leave Pods Pending if there aren't enough eligible Nodes to satisfy the placement rules.

## 8.22 Taints and Tolerations

Taints and Tolerations control which Pods are allowed to run on particular Nodes.

### Taints

A Taint is applied to a Node to repel Pods that do not have a matching Toleration.

Example use cases:
- Reserve Nodes for database workloads.
- Keep application workloads away from control-plane Nodes.
- Reserve GPU Nodes for specific workloads.

### Tolerations

A Toleration is added to a Pod to allow it to run on a Node with a matching Taint.

### Taint Effects

| Effect | Description |
|---|---|
| NoSchedule | New Pods without a matching Toleration won't be scheduled |
| PreferNoSchedule | Kubernetes tries to avoid scheduling Pods on the Node |
| NoExecute | Non-tolerating existing Pods are evicted and new Pods are blocked |

### Important Concepts

- Taint repels Pods.
- Toleration allows a Pod onto a tainted Node.
- A Toleration does not guarantee that the Pod will be scheduled on that Node.
- Other scheduling requirements must still be satisfied.

We also observed the control-plane Node's existing taint during our NodeSelector scheduling test.

## 8.23 DaemonSets

A DaemonSet ensures that a copy of a Pod runs on every eligible Node.

When a new eligible Node joins the cluster, Kubernetes automatically creates a corresponding Pod.

### Common Use Cases

- Logging agents.
- Monitoring agents.
- Node-level networking agents.
- Security agents.

### DaemonSet vs Deployment

| Deployment | DaemonSet |
|---|---|
| Maintains a specified number of replicas | Ensures a Pod on every eligible Node |
| Used for application workloads | Used for node-level workloads |
| Scheduler chooses placement | Ensures Node-level coverage |

## 8.24 Jobs and CronJobs

Jobs and CronJobs are used for tasks that need to execute and eventually complete.

### Jobs

A Job creates one or more Pods to complete a task successfully.

Common use cases:
- Database migration.
- One-time data processing.
- Batch processing.
- Database backup.

### CronJobs

A CronJob creates Jobs on a scheduled basis.

Common use cases:
- Daily database backup.
- Periodic cleanup of expired records.
- Scheduled report generation.
- Temporary file cleanup.

### Deployment vs Job vs CronJob

| Feature | Deployment | Job | CronJob |
|---|---|---|---|
| Purpose | Run applications continuously | Run tasks until completion | Run tasks on a schedule |
| Completion | Normally keeps running | Expected to finish | Each scheduled Job finishes |
| Example | Backend API | Database migration | Daily database backup |

## 8.25 Kubernetes Troubleshooting

### Common Pod Statuses

| Status | Meaning | Common Reason |
|---|---|---|
| Pending | Pod not scheduled yet | Insufficient resources, NodeSelector mismatch, taints |
| ContainerCreating | Container is being prepared | Image pulling or volume mounting |
| Running | Container is running | Application may still have errors |
| CrashLoopBackOff | Container repeatedly crashes | Application or configuration error |
| ImagePullBackOff | Kubernetes cannot pull the image | Incorrect image name or registry access |
| ErrImagePull | Image pull failed | Invalid image or authentication |
| OOMKilled | Container exceeded memory limit | High memory usage |
| Completed | Container finished successfully | Common with Jobs |

### Scenario 1: Pod Stuck in Pending

Possible reasons:
- Insufficient CPU or memory.
- NodeSelector or Node Affinity mismatch.
- Untolerated Node taint.
- PVC not bound.

Commands:

```powershell
kubectl get pods -n taskflow -o wide
kubectl describe pod <pod-name> -n taskflow
kubectl get events -n taskflow --sort-by=.metadata.creationTimestamp
kubectl get pvc -n taskflow
```

### Scenario 2: CrashLoopBackOff

Possible reasons:
- Application crashes during startup.
- Database connection failure.
- Incorrect environment variables.
- Application configuration errors.

Commands:

```powershell
kubectl logs <pod-name> -n taskflow
kubectl logs <pod-name> -n taskflow --previous
kubectl describe pod <pod-name> -n taskflow
```

### Scenario 3: ImagePullBackOff

Possible reasons:
- Incorrect image name or tag.
- Image not available in the registry.
- Private registry authentication failure.
- Local image not loaded into Kind.

Commands:

```powershell
kubectl describe pod <pod-name> -n taskflow

# Check local Docker images
docker images

# Load local image into Kind
kind load docker-image <image-name>:<tag> --name taskflow
```

### Scenario 4: Service Not Reaching Pods

Possible reasons:
- Service selector doesn't match Pod labels.
- Pods are not Ready.
- Incorrect targetPort.

Commands:

```powershell
kubectl get services -n taskflow
kubectl get pods --show-labels -n taskflow
kubectl get endpoints -n taskflow
kubectl describe service <service-name> -n taskflow
```

### Scenario 5: Container OOMKilled

Possible reasons:
- Application consumes too much memory.
- Memory limit is too low.
- Memory leak.

Commands:

```powershell
kubectl describe pod <pod-name> -n taskflow
kubectl top pods -n taskflow
kubectl top nodes
```

### General Troubleshooting Sequence

1. Check Pod status.
2. Inspect Pod details and Events.
3. Check application logs.
4. Check Deployment and ReplicaSet status.
5. Check Service selectors and Endpoints.
6. Check Ingress routing.
7. Check application configuration and Secrets.
8. Check dependent services such as MongoDB.
9. Check resource usage and storage.
10. Apply the fix and verify the application.

![Kubernetes troubleshooting flow](mermaid-diagram.png)

## 8.26 Final Kubernetes Architecture and Concepts

### TaskFlow Architecture

![TaskFlow Architecture Diagram](taskflow_architecture.jpg)

Browser → Traefik Ingress → Frontend / Backend Services → Application Pods → MongoDB Service → MongoDB Pod → PVC → PV → Underlying Storage.

### Additional Kubernetes Components

| Component | Responsibility |
|---|---|
| Namespace | Organizes Kubernetes resources |
| Deployment | Manages application Pods and ReplicaSets |
| ReplicaSet | Maintains desired Pod replica count |
| Service | Provides stable networking for Pods |
| ConfigMap | Stores non-sensitive configuration |
| Secret | Stores sensitive configuration |
| PV | Represents persistent storage |
| PVC | Requests persistent storage |
| StorageClass | Defines storage provisioning |
| Ingress | Defines HTTP routing rules |
| Ingress Controller | Implements Ingress routing |
| Metrics Server | Provides CPU and memory metrics |
| HPA | Automatically adjusts Pod replicas |
| NodeSelector / Node Affinity | Controls Node placement |
| Pod Affinity / Anti-Affinity | Controls Pod placement relative to other Pods |
| Taints / Tolerations | Controls scheduling eligibility |
| DaemonSet | Runs a Pod on every eligible Node |
| Job | Runs tasks until completion |
| CronJob | Schedules recurring Jobs |

### Final Learning Outcome

Through the TaskFlow project, we practised:

1. Creating a local Kubernetes cluster using Kind.
2. Deploying frontend, backend and MongoDB.
3. Managing Pods, Deployments and ReplicaSets.
4. Configuring internal networking using Services.
5. Managing configuration using ConfigMaps and Secrets.
6. Configuring resource requests, limits and health probes.
7. Managing persistent storage using PV and PVC.
8. Exposing applications using Traefik Ingress.
9. Monitoring CPU and memory using Metrics Server.
10. Configuring HPA and testing autoscaling using k6.
11. Controlling workload placement using NodeSelector and scheduling concepts.
12. Understanding DaemonSets, Jobs and CronJobs.
13. Troubleshooting common Kubernetes failures.

**Project setup:** Windows + Docker Desktop + Kind + kubectl + Traefik + Helm + k6.

**All Kubernetes practical exercises were performed locally without requiring paid cloud infrastructure.**

### 8.19 Complete Kubernetes Implementation Sequence

The overall implementation sequence for our TaskFlow project:

1. Install Docker Desktop, Kind and kubectl.
2. Create Kind cluster with one control-plane and two worker nodes.
3. Verify cluster and Kubernetes nodes.
4. Create TaskFlow Namespace.
5. Load application Docker images into Kind.
6. Deploy MongoDB (PVC + Deployment + Service).
7. Deploy Backend (ConfigMap + Secret + Deployment + Service).
8. Deploy Frontend (Deployment + Service).
9. Verify Pods, Deployments, ReplicaSets and Services.
10. Test internal Service communication and DNS.
11. Configure resource requests, limits and health probes.
12. Verify persistent storage using PVC and PV.
13. Install Traefik using Helm.
14. Create Ingress and test frontend/backend routing.
15. Install and configure Metrics Server.
16. Verify CPU and memory metrics.
17. Create HPA for Backend.
18. Generate load using k6.
19. Observe automatic scale-up and scale-down.

**Final architecture:**

Browser → Traefik Ingress → Frontend / Backend Services → Application Pods → MongoDB Service → MongoDB Pod with persistent storage.

Metrics Server provides resource metrics, while HPA uses those metrics to manage Backend replicas.
