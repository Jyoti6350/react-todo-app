import { useState } from "react";

const priorityClass = {
  High: "priority-high",
  Medium: "priority-medium",
  Low: "priority-low",
};

function formatDate(dateValue) {
  if (!dateValue) {
    return "";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${dateValue}T00:00:00`));
}

function TaskItem({ task, deleteTask, editTask, toggleComplete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editDraft, setEditDraft] = useState({
    text: task.text,
    priority: task.priority,
    dueDate: task.dueDate,
  });
  const today = new Date().toISOString().split("T")[0];
  const isOverdue = task.dueDate && task.dueDate < today && !task.completed;

  function updateEditDraft(field, value) {
    setEditDraft((currentDraft) => ({
      ...currentDraft,
      [field]: value,
    }));
  }

  function startEditing() {
    setEditDraft({
      text: task.text,
      priority: task.priority,
      dueDate: task.dueDate,
    });
    setIsEditing(true);
  }

  function cancelEditing() {
    setIsEditing(false);
  }

  function saveTask(event) {
    event.preventDefault();

    if (!editDraft.text.trim()) {
      return;
    }

    editTask(task.id, editDraft);
    setIsEditing(false);
  }

  if (isEditing) {
    return (
      <li className="task-item editing">
        <form className="edit-form" onSubmit={saveTask}>
          <label className="field field-wide">
            <span>Task</span>
            <input
              type="text"
              value={editDraft.text}
              onChange={(event) => updateEditDraft("text", event.target.value)}
            />
          </label>

          <label className="field">
            <span>Priority</span>
            <select
              value={editDraft.priority}
              onChange={(event) => updateEditDraft("priority", event.target.value)}
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </label>

          <label className="field">
            <span>Due date</span>
            <input
              type="date"
              value={editDraft.dueDate}
              onChange={(event) => updateEditDraft("dueDate", event.target.value)}
            />
          </label>

          <div className="task-actions">
            <button className="primary-button" type="submit">
              Save
            </button>
            <button className="ghost-button" type="button" onClick={cancelEditing}>
              Cancel
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={`task-item ${task.completed ? "completed" : ""}`}>
      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => toggleComplete(task.id)}
        />
        <span className="sr-only">Mark {task.text} complete</span>
      </label>

      <div className="task-content">
        <p>{task.text}</p>
        <div className="task-meta">
          <span className={`priority-pill ${priorityClass[task.priority]}`}>
            {task.priority}
          </span>
          {task.dueDate && (
            <span className={isOverdue ? "overdue-label" : ""}>
              Due {formatDate(task.dueDate)}
            </span>
          )}
        </div>
      </div>

      <div className="task-actions">
        <button className="ghost-button" type="button" onClick={startEditing}>
          Edit
        </button>
        <button
          className="danger-button"
          type="button"
          onClick={() => deleteTask(task.id)}
        >
          Delete
        </button>
      </div>
    </li>
  );
}

export default TaskItem;
