export default function TaskItem({ task, onEdit, onDelete, onStatusChange }) {
  const statusClass = task.status.toLowerCase().replaceAll(" ", "-");

  return (
    <article className="task-card">
      <div className="task-card-top">
        <span className={`status ${statusClass}`}>{task.status}</span>
        <span className="task-date">
          {new Date(task.createdAt).toLocaleDateString()}
        </span>
      </div>

      <h3>{task.title}</h3>
      <p className="task-description">
        {task.description || "No description added."}
      </p>

      <div className="task-card-bottom">
        <label className="status-control">
          <span className="sr-only">Change status</span>
          <select
            aria-label={`Status for ${task.title}`}
            value={task.status}
            onChange={(event) => onStatusChange(task._id, event.target.value)}
          >
            <option>Pending</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>
        </label>
        <div className="task-actions">
          <button className="text-button" onClick={() => onEdit(task)}>Edit</button>
          <button className="text-button danger" onClick={() => onDelete(task._id)}>Delete</button>
        </div>
      </div>
    </article>
  );
}
