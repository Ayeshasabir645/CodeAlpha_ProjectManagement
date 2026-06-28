import { useState, useEffect, useContext } from "react";
import { useParams, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import TaskModal from "../components/TaskModal";

const COLUMNS = [
  { key: "todo",        label: "📝 To Do",       color: "#6b7280" },
  { key: "in_progress", label: "🔄 In Progress",  color: "#f59e0b" },
  { key: "review",      label: "👀 In Review",    color: "#8b5cf6" },
  { key: "done",        label: "✅ Done",         color: "#10b981" },
];

const PRIORITY_COLORS = { low: "#10b981", medium: "#f59e0b", high: "#ef4444" };

function TaskCard({ task, onClick, onStatusChange }) {
  return (
    <div onClick={onClick} style={{
      background: "#fff", borderRadius: 10, padding: "0.9rem",
      border: "1px solid #e5e7eb", cursor: "pointer", marginBottom: 8,
      transition: "box-shadow .2s"
    }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,.10)"}
      onMouseLeave={e => e.currentTarget.style.boxShadow = ""}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 6 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: "#111", flex: 1, lineHeight: 1.4 }}>{task.title}</p>
        <span style={{
          fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 20,
          background: PRIORITY_COLORS[task.priority] + "20",
          color: PRIORITY_COLORS[task.priority], marginLeft: 6, flexShrink: 0
        }}>{task.priority}</span>
      </div>

      {task.description && (
        <p style={{ fontSize: 12, color: "#9ca3af", marginBottom: 8, lineHeight: 1.4 }}>
          {task.description.substring(0, 60)}{task.description.length > 60 ? "…" : ""}
        </p>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {task.assignee_avatar && <span style={{ fontSize: 14 }}>{task.assignee_avatar}</span>}
          <span style={{ fontSize: 11, color: "#9ca3af" }}>{task.assignee_name || "Unassigned"}</span>
        </div>
        {task.due_date && (
          <span style={{ fontSize: 11, color: "#9ca3af" }}>
            📅 {new Date(task.due_date).toLocaleDateString()}
          </span>
        )}
      </div>
    </div>
  );
}

export default function ProjectBoard() {
  const { id } = useParams();
  const { user, token } = useContext(AuthContext);
  const [project, setProject] = useState(null);
  const [tasks,   setTasks]   = useState([]);
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showNewTask,  setShowNewTask]  = useState(null); // column key
  const [newTaskTitle, setNewTaskTitle] = useState("");

  useEffect(() => {
    const fetchAll = async () => {
      const [projRes, taskRes, userRes] = await Promise.all([
        fetch(`/api/projects/${id}`,          { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`/api/tasks/project/${id}`,     { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`/api/auth/users`,              { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (projRes.ok) setProject(await projRes.json());
      if (taskRes.ok) setTasks(await taskRes.json());
      if (userRes.ok) setUsers(await userRes.json());
      setLoading(false);
    };
    fetchAll();
  }, [id, token]);

  const addQuickTask = async (status) => {
    if (!newTaskTitle.trim()) return;
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ project_id: id, title: newTaskTitle, status })
    });
    if (res.ok) {
      const task = await res.json();
      setTasks(prev => [...prev, task]);
    }
    setNewTaskTitle(""); setShowNewTask(null);
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: newStatus })
    });
    if (res.ok) {
      const updated = await res.json();
      setTasks(prev => prev.map(t => t.id === taskId ? updated : t));
    }
  };

  const deleteTask = async (taskId) => {
    await fetch(`/api/tasks/${taskId}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    setTasks(prev => prev.filter(t => t.id !== taskId));
    setSelectedTask(null);
  };

  const addMember = async (userId) => {
    await fetch(`/api/projects/${id}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ user_id: userId })
    });
    const res = await fetch(`/api/projects/${id}`, { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setProject(await res.json());
  };

  if (loading) return <div style={{ padding: "3rem", textAlign: "center", color: "#6b7280" }}>Loading board…</div>;
  if (!project) return <div style={{ padding: "3rem", textAlign: "center" }}>Project not found.</div>;

  const tasksByStatus = (status) => tasks.filter(t => t.status === status);

  return (
    <div style={{ minHeight: "100vh", background: "#f5f3ff" }}>
      {/* Board header */}
      <div style={{ background: "#fff", borderBottom: "1px solid #e5e7eb", padding: "1rem 2rem", display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
        <Link to="/" style={{ color: "#6b7280", textDecoration: "none", fontSize: 13 }}>← Dashboard</Link>
        <span style={{ color: "#d1d5db" }}>|</span>
        <div style={{ width: 12, height: 12, borderRadius: "50%", background: project.color }} />
        <h1 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#1e1b4b", flex: 1 }}>{project.name}</h1>

        {/* Members */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {project.members?.map(m => (
            <span key={m.id} title={m.name} style={{ fontSize: 18 }}>{m.avatar}</span>
          ))}

          {/* Add member dropdown */}
          {project.owner_id === user?.id && (
            <select onChange={e => { if (e.target.value) addMember(e.target.value); e.target.value = ""; }}
              style={{ padding: "5px 10px", border: "1px dashed #d1d5db", borderRadius: 8, fontSize: 13, cursor: "pointer", background: "#fff" }}>
              <option value="">+ Add member</option>
              {users.filter(u => !project.members?.find(m => m.id === u.id)).map(u => (
                <option key={u.id} value={u.id}>{u.avatar} {u.name}</option>
              ))}
            </select>
          )}
        </div>

        <div style={{ fontSize: 13, color: "#9ca3af" }}>{tasks.length} tasks</div>
      </div>

      {/* Kanban board */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "1rem", padding: "1.5rem 2rem", minHeight: "calc(100vh - 120px)" }}>
        {COLUMNS.map(col => (
          <div key={col.key} style={{ background: "#ede9fe", borderRadius: 14, padding: "1rem", minHeight: 400 }}>
            {/* Column header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <div>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#374151" }}>{col.label}</span>
                <span style={{ marginLeft: 8, background: "#fff", color: col.color, fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 20 }}>
                  {tasksByStatus(col.key).length}
                </span>
              </div>
              <button onClick={() => { setShowNewTask(col.key); setNewTaskTitle(""); }}
                style={{ background: "transparent", border: "none", color: "#6b7280", cursor: "pointer", fontSize: 18, fontWeight: 300 }}>+</button>
            </div>

            {/* Quick add input */}
            {showNewTask === col.key && (
              <div style={{ marginBottom: 8 }}>
                <input autoFocus value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") addQuickTask(col.key); if (e.key === "Escape") setShowNewTask(null); }}
                  placeholder="Task title… Enter to add"
                  style={{ width: "100%", padding: "8px 10px", border: "1px solid #c4b5fd", borderRadius: 8, fontSize: 13, outline: "none", boxSizing: "border-box" }} />
                <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                  <button onClick={() => addQuickTask(col.key)} style={{ flex: 1, padding: "6px", background: "#4f46e5", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer", fontSize: 12 }}>Add</button>
                  <button onClick={() => setShowNewTask(null)} style={{ flex: 1, padding: "6px", background: "#e5e7eb", border: "none", borderRadius: 6, cursor: "pointer", fontSize: 12 }}>Cancel</button>
                </div>
              </div>
            )}

            {/* Task cards */}
            {tasksByStatus(col.key).map(task => (
              <TaskCard key={task.id} task={task} onClick={() => setSelectedTask(task)} />
            ))}
          </div>
        ))}
      </div>

      {/* Task detail modal */}
      {selectedTask && (
        <TaskModal
          task={selectedTask}
          token={token}
          user={user}
          users={users}
          columns={COLUMNS}
          onClose={() => setSelectedTask(null)}
          onDelete={deleteTask}
          onStatusChange={updateTaskStatus}
          onUpdate={(updated) => setTasks(prev => prev.map(t => t.id === updated.id ? updated : t))}
        />
      )}
    </div>
  );
}
