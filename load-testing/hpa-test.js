import http from "k6/http";
import { sleep } from "k6";

export const options = {
  stages: [
    { duration: "30s", target: 20 },
    { duration: "60s", target: 50 },
    { duration: "30s", target: 0 },
  ],
};

export default function () {
  http.get("http://host.docker.internal:8080/api/tasks");
  sleep(1);
}
