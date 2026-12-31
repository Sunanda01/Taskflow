# k6 – API Load Testing

## 1. What is k6?

**k6** is an open-source load-testing tool used to test API performance under multiple simultaneous users.

It helps measure:
- API response time
- Request failure rate
- Number of requests handled
- Backend performance under load

## 2. How k6 Works

1. k6 creates virtual users (VUs).
2. Each VU executes the test script.
3. VUs send HTTP requests to the backend.
4. The backend processes the requests.
5. k6 collects performance metrics.
6. Results help identify performance bottlenecks.

## 3. Understanding the Test Script

### Imports

```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';
```

- `http`: Sends HTTP requests (GET, POST, DELETE).
- `check`: Validates API responses.
- `sleep`: Adds a delay between iterations.

### Load Configuration

```javascript
export const options = {
  stages: [
    { duration: '20s', target: 10 },
    { duration: '30s', target: 25 },
    { duration: '30s', target: 50 },
    { duration: '20s', target: 0 },
  ],
};
```

Defines how virtual users increase and decrease during testing.

| Stage | Duration | Target VUs |
|---|---|---|
| 1 | 20 sec | 10 |
| 2 | 30 sec | 25 |
| 3 | 30 sec | 50 |
| 4 | 20 sec | 0 |

This is called **ramp-up and ramp-down testing**.

### Thresholds

```javascript
thresholds: {
  http_req_failed: ['rate<0.1'],
  http_req_duration: ['p(95)<2000'],
},
```

Defines performance expectations.

| Threshold | Meaning |
|---|---|
| `rate<0.1` | Less than 10% of HTTP requests should fail. |
| `p(95)<2000` | 95% of HTTP requests should complete within 2 seconds. |

**p(95):** The 95th percentile response time. It indicates the response time within which 95% of requests complete.

### Base URL

```javascript
const BASE_URL = 'http://host.docker.internal:5000/api/tasks';
```

The backend API endpoint being tested.

`host.docker.internal` allows a Docker container to access a service running on the host machine.

## 4. Test Execution

The `default` function is the main test function. Every virtual user executes it repeatedly during the test.

The current script performs three operations:

| Operation | Purpose | Expected Status |
|---|---|---|
| GET | Fetch all tasks | 200 |
| POST | Create a new task | 201 |
| DELETE | Delete the created task | 200 or 204 |

### GET Request

```javascript
const getRes = http.get(BASE_URL);

check(getRes, {
  'GET status is 200': (r) => r.status === 200,
});
```

Fetches tasks and validates the response.

### POST Request

```javascript
const postRes = http.post(BASE_URL, payload, params);
```

Creates a task by sending JSON data to the backend.

### DELETE Request

```javascript
const deleteRes = http.del(`${BASE_URL}/${id}`);
```

Deletes the newly created task using its ID.

This cleanup prevents unnecessary test records from accumulating in the database.

### Sleep

```javascript
sleep(1);
```

Waits one second before the next iteration.

## 5. Important k6 Metrics

| Metric | Meaning |
|---|---|
| `vus` | Current number of virtual users |
| `iterations` | Number of completed test-function executions |
| `http_reqs` | Total HTTP requests |
| `http_req_duration` | HTTP request response time |
| `http_req_failed` | Percentage of failed HTTP requests |
| `iteration_duration` | Time taken to complete one iteration |

**Note:** One iteration performs GET, POST and DELETE. Therefore, 50 VUs do not mean only 50 HTTP requests.

## 6. Performance Testing Types

| Testing Type | Purpose |
|---|---|
| Load Testing | Tests performance under expected user load. |
| Stress Testing | Tests system behaviour beyond expected capacity. |
| Spike Testing | Tests behaviour during sudden increases in traffic. |
| Soak Testing | Tests system stability over an extended period. |

## 7. Running k6 Using Docker

We can run k6 inside a Docker container without installing k6 directly on the host machine.

### Project Structure

```text
taskflow/
│
├── backend/
│
└── load-testing/
    ├── loadtest.js
    └── summary.json
```

### Execution Command (Windows PowerShell)

Run this command from the project root directory:

```bash
docker run --rm `
  -v "${PWD}/load-testing:/scripts" `
  -w /scripts `
  grafana/k6 run loadtest.js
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

The mounted directory allows files generated inside the container to be available on the host machine.

## 8. Test Results and Reports

After the test completes, k6 displays a summary containing:

- Total HTTP requests
- Completed iterations
- Number of virtual users
- Average response time
- p90 and p95 response times
- Failed request percentage
- Requests per second

k6 can also export test results into JSON format for further analysis.

**Note:** The console displays the test summary, while the JSON file stores detailed metrics for later analysis.

## 9. Important k6 metrics
|Metric	|Meaning|
|-------|-------|
|vus	|Current number of virtual users.|
|iterations	|Number of completed test-function executions.|
|http_reqs	|Total HTTP requests.|
|http_req_duration	|HTTP request response time.|
|http_req_failed	|Percentage of failed HTTP requests.|
|iteration_duration	|Time taken to complete one iteration.|



## Summary

k6 simulates multiple virtual users sending requests to a backend API and measures its performance.

The current test simulates up to 50 virtual users repeatedly performing GET, POST and DELETE operations to evaluate API response time, failures and stability under load.