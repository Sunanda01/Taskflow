import { useEffect, useState } from "react";

const emptyForm = { title: "", description: "", status: "Pending" };

export default function TaskForm({ editingTask, onSave, onCancel, saving }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (editingTask) {
      setForm({
        title: editingTask.title,
        description: editingTask.description || "",
        status: editingTask.status
      });
    } else {
      setForm(emptyForm);
    }
  }, [editingTask]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.title.trim()) return;
    await onSave({ ...form, title: form.title.trim() });
    if (!editingTask) setForm(emptyForm);
  }

  return (
    <form className="task-form panel" onSubmit={handleSubmit}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">{editingTask ? "UPDATE TASK" : "NEW TASK"}</p>
          <h2>{editingTask ? "Edit task" : "Create a task"}</h2>
        </div>
      </div>

      <label htmlFor="title">Title *</label>
      <input
        id="title"
        name="title"
        value={form.title}
        onChange={handleChange}
        placeholder="e.g. Learn Docker networking"
        maxLength="100"
        required
      />

      <label htmlFor="description">Description</label>
      <textarea
        id="description"
        name="description"
        value={form.description}
        onChange={handleChange}
        placeholder="Add a few details..."
        rows="3"
        maxLength="500"
      />

      <label htmlFor="status">Status</label>
      <select id="status" name="status" value={form.status} onChange={handleChange}>
        <option>Pending</option>
        <option>In Progress</option>
        <option>Completed</option>
      </select>

      <div className="form-actions">
        <button className="button primary" type="submit" disabled={saving || !form.title.trim()}>
          {saving ? "Saving..." : editingTask ? "Save changes" : "Add task"}
        </button>
        {editingTask && (
          <button className="button secondary" type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
