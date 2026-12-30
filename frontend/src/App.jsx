import { useCallback, useEffect, useMemo, useState } from "react";
import TaskForm from "./components/TaskForm.jsx";
import TaskItem from "./components/TaskItem.jsx";
import { taskApi } from "./services/taskApi.js";

const filters = ["All", "Pending", "In Progress", "Completed"];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadTasks = useCallback(async () => {
    try {
      setError("");
      const data = await taskApi.getTasks({ status: filter, search });
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    const timer = setTimeout(loadTasks, 250);
    return () => clearTimeout(timer);
  }, [loadTasks]);

  const counts = useMemo(() => ({
    total: tasks.length,
    completed: tasks.filter((task) => task.status === "Completed").length
  }), [tasks]);

  async function handleSave(taskData) {
    try {
      setSaving(true);
      setError("");
      if (editingTask) {
        await taskApi.updateTask(editingTask._id, taskData);
        setNotice("Task updated successfully.");
        setEditingTask(null);
      } else {
        await taskApi.createTask(taskData);
        setNotice("Task created successfully.");
      }
      await loadTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this task?")) return;
    try {
      setError("");
      await taskApi.deleteTask(id);
      if (editingTask?._id === id) setEditingTask(null);
      setNotice("Task deleted successfully.");
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleStatusChange(id, status) {
    try {
      setError("");
      await taskApi.updateTask(id, { status });
      setNotice("Task status updated.");
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="TaskFlow home">
          <span className="brand-mark">T</span>
          <span>TaskFlow</span>
        </a>
        <span className="topbar-note">Simple work. Clear progress.</span>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">YOUR WORKSPACE</p>
          <h1>Make room for<br /><span>great work.</span></h1>
          <p className="hero-copy">Keep your tasks organised and move forward, one step at a time.</p>
        </div>
        <div className="summary-card">
          <span className="summary-label">Tasks in this view</span>
          <strong>{counts.total}</strong>
          <span className="summary-foot">{counts.completed} completed</span>
        </div>
      </section>

      {notice && <div className="alert success" role="status">{notice}</div>}
      {error && <div className="alert error" role="alert">{error}</div>}

      <section className="workspace">
        <div className="task-area">
          <div className="list-heading">
            <div>
              <p className="eyebrow">OVERVIEW</p>
              <h2>Your tasks</h2>
            </div>
            <span className="task-count">{tasks.length} shown</span>
          </div>

          <div className="toolbar">
            <input
              className="search-input"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tasks..."
              aria-label="Search tasks"
            />
            <div className="filters" aria-label="Filter tasks">
              {filters.map((item) => (
                <button
                  key={item}
                  className={`filter-button ${filter === item ? "active" : ""}`}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="empty-state">Loading tasks...</div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✓</div>
              <h3>No tasks found</h3>
              <p>Create a task or change your search/filter.</p>
            </div>
          ) : (
            <div className="task-list">
              {tasks.map((task) => (
                <TaskItem
                  key={task._id}
                  task={task}
                  onEdit={setEditingTask}
                  onDelete={handleDelete}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          )}
        </div>

        <aside className="form-area">
          <TaskForm
            editingTask={editingTask}
            onSave={handleSave}
            onCancel={() => setEditingTask(null)}
            saving={saving}
          />
          <div className="tip-card">
            <span className="tip-icon">✦</span>
            <div>
              <strong>Small steps add up</strong>
              <p>Break work into clear tasks and keep moving.</p>
            </div>
          </div>
        </aside>
      </section>

      <footer>TaskFlow · A learning project for Docker and Kubernetes</footer>
    </main>
  );
}
