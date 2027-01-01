// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}

export const taskApi = {
  getTasks: ({ status = "All", search = "" } = {}) => {
    const params = new URLSearchParams();
    if (status !== "All") params.set("status", status);
    if (search.trim()) params.set("search", search.trim());
    const query = params.toString();
    return request(`/tasks${query ? `?${query}` : ""}`);
  },

  getTask: (id) => request(`/tasks/${id}`),

  createTask: (task) => request("/tasks", {
    method: "POST",
    body: JSON.stringify(task)
  }),

  updateTask: (id, task) => request(`/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(task)
  }),

  deleteTask: (id) => request(`/tasks/${id}`, {
    method: "DELETE"
  })
};
