import { useEffect, useState, useCallback } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

export default function Dashboard() {
  // ================= STATE =================
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle] = useState("");

  const navigate = useNavigate();

  // ================= FETCH TASKS =================
  const fetchTasks = useCallback(async () => {
    try {
      let completedQuery = "";
      if (filter === "Completed") completedQuery = "&completed=true";
      if (filter === "Pending") completedQuery = "&completed=false";

      const res = await API.get(`tasks/?search=${search}${completedQuery}`);
      setTasks(res.data);
    } catch (err) {
      console.error("Fetch tasks error:", err);
    }
  }, [filter, search]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // ================= ADD TASK =================
  const addTask = async () => {
    if (!title.trim()) return alert("Task title required");
    try {
      await API.post("tasks/", {
        title: title.trim(),
        due_date: dueDate || null,
        priority,
      });
      setTitle("");
      setDueDate("");
      setPriority("Medium");
      fetchTasks();
    } catch (err) {
      console.error("Add task error:", err.response?.data);
    }
  };

  // ================= DELETE TASK =================
  const deleteTask = async (id) => {
    try {
      await API.delete(`tasks/${id}/`);
      fetchTasks();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  // ================= EDIT TASK =================
  const startEdit = (task, e) => {
    e.stopPropagation();
    setEditingTask(task.id);
    setEditTitle(task.title);
  };

  const saveEdit = async (id) => {
    if (!editTitle.trim()) return;
    try {
      await API.patch(`tasks/${id}/`, { title: editTitle.trim() });
      setEditingTask(null);
      setEditTitle("");
      fetchTasks();
    } catch (err) {
      console.error("Edit error:", err.response?.data || err);
    }
  };

  const cancelEdit = () => {
    setEditingTask(null);
    setEditTitle("");
  };

  // ================= TOGGLE COMPLETE =================
  const toggleCompletion = async (task) => {
    try {
      // Optimistic UI
      setTasks((prev) =>
        prev.map((t) =>
          t.id === task.id ? { ...t, completed: !t.completed } : t
        )
      );
      await API.patch(`tasks/${task.id}/`, { completed: !task.completed });
      fetchTasks(); // refresh filtered tasks
    } catch (err) {
      console.error("Toggle failed:", err);
    }
  };

  // ================= LOGOUT =================
  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  // ================= PRIORITY CLASS =================
  const getPriorityClass = (p) =>
    p === "High"
      ? "priority-badge high"
      : p === "Medium"
      ? "priority-badge medium"
      : "priority-badge low";

  // ================= FILTERED TASKS =================
  const filteredTasks = tasks.filter((task) => {
    if (filter === "Completed") return task.completed;
    if (filter === "Pending") return !task.completed;
    return true; // All
  });

  // ================= PROGRESS =================
  const completedCount = tasks.filter((t) => t.completed).length;
  const progressPercent = tasks.length
    ? (completedCount / tasks.length) * 100
    : 0;

  // ================= RENDER =================
  return (
    <div className={`container ${darkMode ? "dark-mode" : ""}`}>
      {/* Header */}
      <div className="header-actions">
        <button className="icon-btn" onClick={() => setDarkMode(!darkMode)}>
          🌙
        </button>
        <button className="icon-btn logout" onClick={logout}>
          ⎋
        </button>
      </div>

      <h2>Task Manager</h2>
      <p className="sub-text">Click task to complete / uncomplete</p>

      {/* Progress */}
      <div className="progress-container">
        <div className="progress-bar" style={{ width: `${progressPercent}%` }} />
        <div className="progress-text">{Math.round(progressPercent)}% Completed</div>
      </div>

      {/* Input */}
      <div className="input-section">
        <input
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
        <button type="button" onClick={addTask}>
          Add
        </button>
      </div>

      {/* Filters */}
      <div className="filters">
        {["All", "Completed", "Pending"].map((f) => (
          <button
            key={f}
            className={filter === f ? "active" : ""}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Tasks */}
      <div className="task-list">
        {filteredTasks.map((task) => (
          <div
            key={task.id}
            className={`task-card ${task.completed ? "done" : ""}`}
            onClick={() => toggleCompletion(task)}
          >
            {editingTask === task.id ? (
              <div className="edit-box" onClick={(e) => e.stopPropagation()}>
                <input
                  className="edit-input"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  autoFocus
                />
                <div className="edit-actions">
                  <button className="save-btn" onClick={() => saveEdit(task.id)}>
                    Save
                  </button>
                  <button className="cancel-btn" onClick={cancelEdit}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h4>{task.title}</h4>
                {task.due_date && <p>Due: {task.due_date}</p>}
                <span className={getPriorityClass(task.priority)}>
                  {task.priority}
                </span>
                <div className="actions">
                  <button onClick={(e) => startEdit(task, e)}>Edit</button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteTask(task.id);
                    }}
                  >
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
