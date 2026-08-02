import { useEffect, useMemo, useState } from "react";
import "./App.css";
import Header from "./components/Header";
import TaskItem from "./components/TaskItem";

const STORAGE_KEY = "react-todo-app.tasks";
const THEME_KEY = "react-todo-app.theme";

const priorityValue = {
  High: 3,
  Medium: 2,
  Low: 1,
};

const initialTask = {
  text: "",
  priority: "Medium",
  dueDate: "",
};

function createTaskId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function loadTasks() {
  const savedTasks = localStorage.getItem(STORAGE_KEY);

  if (!savedTasks) {
    return [];
  }

  try {
    return JSON.parse(savedTasks).map((savedTask) => ({
      ...savedTask,
      id: savedTask.id || createTaskId(),
      priority: savedTask.priority || "Medium",
      dueDate: savedTask.dueDate || "",
      createdAt: savedTask.createdAt || new Date().toISOString(),
    }));
  } catch {
    return [];
  }
}

function loadTheme() {
  return localStorage.getItem(THEME_KEY) || "light";
}

function App() {
  const [draft, setDraft] = useState(initialTask);
  const [tasks, setTasks] = useState(loadTasks);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("priority");
  const [theme, setTheme] = useState(loadTheme);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  function updateDraft(field, value) {
    setDraft((currentDraft) => ({
      ...currentDraft,
      [field]: value,
    }));
  }

  function addTask(event) {
    event.preventDefault();
    const trimmedTask = draft.text.trim();

    if (!trimmedTask) {
      return;
    }

    setTasks((currentTasks) => [
      {
        id: createTaskId(),
        text: trimmedTask,
        completed: false,
        priority: draft.priority,
        dueDate: draft.dueDate,
        createdAt: new Date().toISOString(),
      },
      ...currentTasks,
    ]);

    setDraft(initialTask);
  }

  function deleteTask(idToDelete) {
    setTasks((currentTasks) =>
      currentTasks.filter((taskItem) => taskItem.id !== idToDelete),
    );
  }

  function clearCompleted() {
    setTasks((currentTasks) =>
      currentTasks.filter((taskItem) => !taskItem.completed),
    );
  }

  function toggleComplete(idToToggle) {
    setTasks((currentTasks) =>
      currentTasks.map((taskItem) =>
        taskItem.id === idToToggle
          ? { ...taskItem, completed: !taskItem.completed }
          : taskItem,
      ),
    );
  }

  function editTask(idToEdit, updates) {
    setTasks((currentTasks) =>
      currentTasks.map((taskItem) =>
        taskItem.id === idToEdit
          ? {
              ...taskItem,
              ...updates,
              text: updates.text.trim(),
            }
          : taskItem,
      ),
    );
  }

  const taskStats = useMemo(() => {
    const completed = tasks.filter((taskItem) => taskItem.completed).length;
    const active = tasks.length - completed;
    const overdue = tasks.filter((taskItem) => {
      const today = new Date().toISOString().split("T")[0];
      return taskItem.dueDate && taskItem.dueDate < today && !taskItem.completed;
    }).length;

    return { active, completed, overdue, total: tasks.length };
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    const filteredTasks = tasks.filter((taskItem) => {
      const matchesSearch = taskItem.text.toLowerCase().includes(normalizedSearch);

      if (!matchesSearch) {
        return false;
      }

      if (filter === "active") {
        return !taskItem.completed;
      }

      if (filter === "completed") {
        return taskItem.completed;
      }

      if (filter === "overdue") {
        const today = new Date().toISOString().split("T")[0];
        return taskItem.dueDate && taskItem.dueDate < today && !taskItem.completed;
      }

      return true;
    });

    return [...filteredTasks].sort((a, b) => {
      if (sortOrder === "priority") {
        return priorityValue[b.priority] - priorityValue[a.priority];
      }

      if (sortOrder === "dueDate") {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      }

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [filter, searchTerm, sortOrder, tasks]);

  const hasCompletedTasks = taskStats.completed > 0;

  return (
    <main className={`app ${theme === "dark" ? "dark" : ""}`}>
      <section className="workspace" aria-labelledby="app-title">
        <Header
          activeTasks={taskStats.active}
          theme={theme}
          onToggleTheme={() =>
            setTheme((currentTheme) =>
              currentTheme === "dark" ? "light" : "dark",
            )
          }
        />

        <form className="task-form" onSubmit={addTask}>
          <label className="field field-wide">
            <span>Task</span>
            <input
              type="text"
              placeholder="Plan portfolio update"
              value={draft.text}
              onChange={(event) => updateDraft("text", event.target.value)}
            />
          </label>

          <label className="field">
            <span>Priority</span>
            <select
              value={draft.priority}
              onChange={(event) => updateDraft("priority", event.target.value)}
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
              value={draft.dueDate}
              onChange={(event) => updateDraft("dueDate", event.target.value)}
            />
          </label>

          <button className="primary-button" type="submit">
            Add task
          </button>
        </form>

        <section className="stats-grid" aria-label="Task summary">
          <article>
            <span>Total</span>
            <strong>{taskStats.total}</strong>
          </article>
          <article>
            <span>Active</span>
            <strong>{taskStats.active}</strong>
          </article>
          <article>
            <span>Completed</span>
            <strong>{taskStats.completed}</strong>
          </article>
          <article>
            <span>Overdue</span>
            <strong>{taskStats.overdue}</strong>
          </article>
        </section>

        <section className="controls" aria-label="Task controls">
          <label className="field field-wide">
            <span>Search</span>
            <input
              type="search"
              placeholder="Search by task name"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </label>

          <label className="field">
            <span>Sort by</span>
            <select
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
            >
              <option value="priority">Priority</option>
              <option value="dueDate">Due date</option>
              <option value="createdAt">Newest</option>
            </select>
          </label>
        </section>

        <div className="filter-row" aria-label="Filter tasks">
          {["all", "active", "completed", "overdue"].map((filterName) => (
            <button
              key={filterName}
              className={filter === filterName ? "active-btn" : ""}
              type="button"
              aria-pressed={filter === filterName}
              onClick={() => setFilter(filterName)}
            >
              {filterName}
            </button>
          ))}
        </div>

        <section className="task-list-panel" aria-label="Tasks">
          <div className="list-header">
            <h2>Today&apos;s Focus</h2>
            <button
              className="ghost-button"
              type="button"
              onClick={clearCompleted}
              disabled={!hasCompletedTasks}
            >
              Clear completed
            </button>
          </div>

          {visibleTasks.length > 0 ? (
            <ul className="task-list">
              {visibleTasks.map((taskItem) => (
                <TaskItem
                  key={taskItem.id}
                  task={taskItem}
                  deleteTask={deleteTask}
                  toggleComplete={toggleComplete}
                  editTask={editTask}
                />
              ))}
            </ul>
          ) : (
            <div className="empty-state">
              <h2>No tasks found</h2>
              <p>Add a task or adjust your filters to bring items back into view.</p>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

export default App;
