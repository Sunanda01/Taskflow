import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '20s', target: 10 },
    { duration: '30s', target: 25 },
    { duration: '30s', target: 50 },
    { duration: '20s', target: 0 },
  ],

  thresholds: {
    http_req_failed: ['rate<0.1'],
    http_req_duration: ['p(95)<2000'],
  },
};

const BASE_URL = 'http://host.docker.internal:5000/api/tasks';

export default function () {

  // 1. GET tasks
  const getRes = http.get(BASE_URL, {
    tags: { endpoint: 'GET_tasks' },
  });

  check(getRes, {
    'GET status is 200': (r) => r.status === 200,
  });

  // 2. POST - Create task
  const payload = JSON.stringify({
    title: `Load test ${__VU}-${__ITER}-${Date.now()}`,
    description: 'Created by k6'
  });

  const params = {
    headers: { 'Content-Type': 'application/json' },
    tags: { endpoint: 'POST_tasks' },
  };

  const postRes = http.post(BASE_URL, payload, params);

  check(postRes, {
    'POST status is 201': (r) => r.status === 201,
  });

  // 3. DELETE - Cleanup
  if (postRes.status === 201) {
    const id =
      postRes.json('_id') ||
      postRes.json('task._id') ||
      postRes.json('data._id');

    if (id) {
      const deleteRes = http.del(`${BASE_URL}/${id}`, {
        tags: { endpoint: 'DELETE_task' },
      });

      check(deleteRes, {
        'DELETE successful': (r) =>
          r.status === 200 || r.status === 204,
      });
    }
  }
  sleep(0.1);
}

export function handleSummary(data) {
  return {
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
    'summary.json': JSON.stringify(data, null, 2),
  };
}