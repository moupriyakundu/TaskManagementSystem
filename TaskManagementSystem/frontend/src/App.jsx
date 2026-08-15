import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5001/api/tasks";

function App() {
  const [task, setTask] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [editingId, setEditingId] = useState(null);
  const [tasks, setTasks] = useState([]);

  // Get tasks from backend
  const fetchTasks = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const clearForm = () => {
    setTask("");
    setPriority("Medium");
    setDueDate("");
    setEditingId(null);
  };

  // Add task
  const addTask = async () => {
    if (task.trim() === "") return;

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: task,
          priority: priority,
          dueDate: dueDate,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add task");
      }

      clearForm();
      fetchTasks();
    } catch (error) {
      console.error("Error adding task:", error);
    }
  };

  // Start editing
  const startEdit = (selectedTask) => {
    setTask(selectedTask.text);
    setPriority(selectedTask.priority);
    setDueDate(selectedTask.dueDate || "");
    setEditingId(selectedTask._id);
  };

  // Update task
  const updateTask = async () => {
    if (task.trim() === "") return;

    try {
      const response = await fetch(`${API_URL}/${editingId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: task,
          priority: priority,
          dueDate: dueDate,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update task");
      }

      clearForm();
      fetchTasks();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  // Delete task
  const deleteTask = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete task");
      }

      fetchTasks();
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  // Complete / Undo task
  const completeTask = async (item) => {
    try {
      const response = await fetch(`${API_URL}/${item._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          completed: !item.completed,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update task");
      }

      fetchTasks();
    } catch (error) {
      console.error("Error completing task:", error);
    }
  };

  const completedCount = tasks.filter(
    (item) => item.completed
  ).length;

  const isOverdue = (item) => {
    if (!item.dueDate || item.completed) return false;

    const today = new Date().toISOString().split("T")[0];

    return item.dueDate < today;
  };

  const filteredTasks = tasks.filter((item) => {
    const matchesSearch = item.text
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" ||
      (filter === "Active" && !item.completed) ||
      (filter === "Completed" && item.completed);

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="container">
      <h1>My Task Manager</h1>

      <div className="input-area">
        <input
          type="text"
          placeholder="Enter your task"
          value={task}
          onChange={(e) => setTask(e.target.value)}
        />

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />

        {editingId === null ? (
          <button onClick={addTask}>Add Task</button>
        ) : (
          <>
            <button onClick={updateTask}>
              Update Task
            </button>

            <button onClick={clearForm}>
              Cancel
            </button>
          </>
        )}
      </div>

      <input
        className="search-box"
        type="text"
        placeholder="Search tasks..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="filters">
        <button onClick={() => setFilter("All")}>
          All
        </button>

        <button onClick={() => setFilter("Active")}>
          Active
        </button>

        <button onClick={() => setFilter("Completed")}>
          Completed
        </button>
      </div>

      <div className="task-count">
        <p>Total Tasks: {tasks.length}</p>
        <p>Completed: {completedCount}</p>
      </div>

      {filteredTasks.length === 0 ? (
        <p style={{ textAlign: "center", color: "#64748b" }}>
          No tasks found.
        </p>
      ) : (
        <ul>
          {filteredTasks.map((item) => (
            <li key={item._id}>
              <div>
                <span
                  style={{
                    textDecoration: item.completed
                      ? "line-through"
                      : "none",
                  }}
                >
                  {item.text}
                </span>

                <small>
                  {" "}
                  — {item.priority}
                  {item.dueDate &&
                    ` | Due: ${item.dueDate}`}
                </small>

                {isOverdue(item) && (
                  <strong> — OVERDUE</strong>
                )}
              </div>

              <div>
                <button
                  onClick={() => completeTask(item)}
                >
                  {item.completed ? "Undo" : "Complete"}
                </button>

                <button
                  onClick={() => startEdit(item)}
                >
                  Edit
                </button>

                <button
                  onClick={() => deleteTask(item._id)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;