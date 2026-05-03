import { useEffect, useState } from "react";
import { getTasks, deleteTask, updateTask } from "./api/taskApi";

function App() {
  // STATE
  const [tasks, setTasks] = useState([]);
  const [page, setPage] = useState(0);
  const [size] = useState(5);
  const [totalPages, setTotalPages] = useState(0);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  // NEW TASK FORM STATE
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [newPriority, setNewPriority] = useState("LOW");
  const [dueDate, setDueDate] = useState("");

  // FETCH FUNCTION
  const fetchTasks = () => {
    getTasks({
      page: page,
      size: size,
      status: status || undefined,
      priority: priority || undefined
    })
      .then((response) => {
        setTasks(response.data.data);
        setTotalPages(response.data.totalPages);
      })
      .catch((error) => console.error(error));
  };
 // CREATE FUNCTION
const createTask = () => {
  setError(""); // clear previous errors

  const newTask = {
    title,
    description,
    priority: newPriority,
    dueDate,
    completed: false
  };

  fetch("http://localhost:8080/tasks", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(newTask)
  })
    .then(async (res) => {
      if (!res.ok) {
        const errorData = await res.json();

        // handle validation errors
        if (errorData.errors) {
          const messages = Object.values(errorData.errors).join(", ");
          throw new Error(messages);
        } else {
          throw new Error(errorData.message || "Something went wrong");
        }
      }

      return res.json();
    })
    .then(() => {
      // clear form
      setTitle("");
      setDescription("");
      setNewPriority("LOW");
      setDueDate("");

      // refresh tasks
      fetchTasks();
    })
    .catch((err) => {
      setError(err.message);
    });
};

const handleDelete = (id) => {
  if (!id) {
    console.error("Invalid ID");
    return;
  }

  deleteTask(id)
    .then(() => fetchTasks())
    .catch((err) => console.error(err));
};

const startEdit = (task) => {
  setEditingTaskId(task.id);
  setEditTitle(task.title);
  setEditDescription(task.description);
};

const handleUpdate = (id) => {
  if (!id) {
    console.error("Invalid ID");
    return;
  }

  const updatedTask = {
    title: editTitle,
    description: editDescription,
    priority: "MEDIUM",
    dueDate: null,
    completed: false
  };

  updateTask(id, updatedTask)
    .then(() => {
      setEditingTaskId(null);
      fetchTasks();
    })
    .catch((err) => console.error(err));
};


  // AUTO FETCH
  useEffect(() => {
    fetchTasks();
  }, [page, status, priority]);

  return (
    <div style={{ maxWidth: "800px", margin: "auto", fontFamily: "Arial" }}>
      <h1>Smart Task Manager</h1>

      {/* CREATE TASK FORM */}
    <div style={{ marginBottom: "30px", padding: "15px", border: "1px solid #ddd" }}>
  <h2>Create Task</h2>

  <input
    type="text"
    placeholder="Title"
    value={title}
    onChange={(e) => setTitle(e.target.value)}
    style={{ width: "100%", marginBottom: "10px" }}
  />

  <input
    type="text"
    placeholder="Description"
    value={description}
    onChange={(e) => setDescription(e.target.value)}
    style={{ width: "100%", marginBottom: "10px" }}
  />

  <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
    <select
      value={newPriority}
      onChange={(e) => setNewPriority(e.target.value)}
    >
      <option value="LOW">LOW</option>
      <option value="MEDIUM">MEDIUM</option>
      <option value="HIGH">HIGH</option>
    </select>

    <input
      type="date"
      value={dueDate}
      onChange={(e) => setDueDate(e.target.value)}
    />
  </div>

  <button onClick={createTask}>Create Task</button>

  {error && <p style={{ color: "red" }}>{error}</p>}
</div>

      {/* FILTERS */}
      <div style={{ 
  display: "flex", 
  justifyContent: "space-between", 
  marginBottom: "20px" 
}}>
  <div>
    <label>Status: </label>
    <select
      value={status}
      onChange={(e) => {
        setStatus(e.target.value);
        setPage(0);
      }}
    >
      <option value="">All</option>
      <option value="ACTIVE">ACTIVE</option>
      <option value="COMPLETED">COMPLETED</option>
      <option value="OVERDUE">OVERDUE</option>
    </select>
  </div>

  <div>
    <label>Priority: </label>
    <select
      value={priority}
      onChange={(e) => {
        setPriority(e.target.value);
        setPage(0);
      }}
    >
      <option value="">All</option>
      <option value="LOW">LOW</option>
      <option value="MEDIUM">MEDIUM</option>
      <option value="HIGH">HIGH</option>
    </select>
  </div>
</div>

      {/* TASK LIST */}
      {tasks.map((task) => (
     <div
    key={task.id}
    style={{
      border: "1px solid #ddd",
      borderRadius: "6px",
      marginBottom: "10px",
      padding: "12px",
      backgroundColor: "#0b0909"
    }}
  >
    {editingTaskId === task.id ? (
      <>
        <input
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
        />

        <input
          value={editDescription}
          onChange={(e) => setEditDescription(e.target.value)}
        />

        <button onClick={() => handleUpdate(task.id)}>Save</button>
        <button onClick={() => setEditingTaskId(null)}>Cancel</button>
      </>
    ) : (
      <>
        <h3>{task.title}</h3>
        <p>{task.description}</p>
        <p><b>Priority:</b> {task.priority}</p>
        <p><b>Status:</b> {task.status}</p>

        <button onClick={() => startEdit(task)}>Edit</button>
        <button onClick={() => handleDelete(task.id)}>Delete</button>
      </>
    )}
  </div>
))}

      {/* PAGINATION */}
      <div style={{ textAlign: "center", marginTop: "20px" }}>
  <button disabled={page === 0} onClick={() => setPage(page - 1)}>
    Previous
  </button>

  <span style={{ margin: "0 10px" }}>
    Page {page + 1} of {totalPages}
  </span>

  <button
    disabled={page >= totalPages - 1}
    onClick={() => setPage(page + 1)}
  >
      Next
     </button>
    </div>
    </div>
  );
}

export default App;