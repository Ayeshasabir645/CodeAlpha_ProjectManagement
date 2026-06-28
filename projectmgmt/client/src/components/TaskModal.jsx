import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const PRIORITY_COLORS = { low: "#10b981", medium: "#f59e0b", high: "#ef4444" };

export default function TaskModal({ task, token, user, users, columns, onClose, onDelete, onStatusChange, onUpdate }) {
  const [comments,    setComments]    = useState([]);
  const [newComment,  setNewComment]  = useState("");
  const [editing,     setEditing]     = useState(false);
  const [form,        setForm]        = useState({ title: task.title, description: task.description || "", priority: task.priority, assigned_to: task.assigned_to || "", due_date: task.due_date ? task.due_date.substring(0,10) : "" });

  useEffect(() => {
    const fetchComments = async () => {
      const res = await fetch(`/api/comments/task/${task.id}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setComments(await res.json());
    };
    fetchComments();
  }, [task.id, token]);

  const postComment = async () => {
    if (!newComment.trim()) return;
    const res = await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ task_id: task.id, content: newComment })
    });
    if (res.ok) {
      const c = await res.json();
      setComments(prev => [...prev, { ...c, user_name: user.name, user_avatar: user.avatar }]);
      setNewComment("");
    }
  };

  const deleteComment = async (cid) => {
    await fetch(`/api/comments/${cid}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    setComments(prev => prev.filter(c => c.id !== cid));
  };

  const saveEdits = async () => {
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...form, assigned_to: form.assigned_to || null })
    });
    if (res.ok) { onUpdate(await res.json()); setEditing(false); }
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 500, padding: "1rem" }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: "#fff", borderRadius: 16, width: "100%", maxWidth: 640, maxHeight: "90vh", overflow: "hidden", display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid #f3f4f6", display: "flex", justifyContent: "space-between", alignItems: "start" }}>
          <div style={{ flex: 1 }}>
            {editing
              ? <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  style={{ width: "100%", fontSize: "1rem", fontWeight: 700, border: "1px solid #d1d5db", borderRadius: 6, padding: "6px 8px", outline: "none" }} />
              : <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#111" }}>{task.title}</h2>
            }
          </div>
          <div style={{ display: "flex", gap: 8, marginLeft: 12 }}>
            <button onClick={() => setEditing(!editing)} style={{ background: editing ? "#4f46e5" : "#f3f4f6", color: editing ? "#fff" : "#374151", border: "none", padding: "5px 12px", borderRadius: 6, cursor: "pointer", fontSize: 12 }}>
              {editing ? "Editing…" : "✏️ Edit"}
            </button>
            {editing && <button onClick={saveEdits} style={{ background: "#10b981", color: "#fff", border: "none", padding: "5px 12px", borderRadius: 6, cursor: "pointer", fontSize: 12 }}>Save</button>}
            <button onClick={() => onDelete(task.id)} style={{ background: "#fef2f2", color: "#ef4444", border: "none", padding: "5px 12px", borderRadius: 6, cursor: "pointer", fontSize: 12 }}>🗑 Delete</button>
            <button onClick={onClose} style={{ background: "#f3f4f6", border: "none", padding: "5px 10px", borderRadius: 6, cursor: "pointer", fontSize: 14 }}>✕</button>
          </div>
        </div>

        <div style={{ overflow: "auto", flex: 1 }}>
          {/* Task details */}
          <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid #f3f4f6", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            {/* Status */}
            <div>
              <label style={{ fontSize: 12, color: "#9ca3af", fontWeight: 500 }}>STATUS</label>
              <select value={task.status} onChange={e => onStatusChange(task.id, e.target.value)}
                style={{ display: "block", width: "100%", padding: "7px 10px", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 13, marginTop: 4, background: "#fff" }}>
                {columns.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
              </select>
            </div>

            {/* Priority */}
            <div>
              <label style={{ fontSize: 12, color: "#9ca3af", fontWeight: 500 }}>PRIORITY</label>
              {editing
                ? <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                    style={{ display: "block", width: "100%", padding: "7px 10px", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 13, marginTop: 4, background: "#fff" }}>
                    {["low","medium","high"].map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                : <div style={{ marginTop: 4 }}>
                    <span style={{ background: PRIORITY_COLORS[task.priority] + "20", color: PRIORITY_COLORS[task.priority], fontSize: 12, fontWeight: 600, padding: "4px 10px", borderRadius: 20 }}>
                      {task.priority}
                    </span>
                  </div>
              }
            </div>

            {/* Assigned to */}
            <div>
              <label style={{ fontSize: 12, color: "#9ca3af", fontWeight: 500 }}>ASSIGNEE</label>
              {editing
                ? <select value={form.assigned_to} onChange={e => setForm(f => ({ ...f, assigned_to: e.target.value }))}
                    style={{ display: "block", width: "100%", padding: "7px 10px", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 13, marginTop: 4, background: "#fff" }}>
                    <option value="">Unassigned</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.avatar} {u.name}</option>)}
                  </select>
                : <p style={{ fontSize: 13, color: "#374151", marginTop: 4 }}>
                    {task.assignee_avatar} {task.assignee_name || "Unassigned"}
                  </p>
              }
            </div>

            {/* Due date */}
            <div>
              <label style={{ fontSize: 12, color: "#9ca3af", fontWeight: 500 }}>DUE DATE</label>
              {editing
                ? <input type="date" value={form.due_date} onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))}
                    style={{ display: "block", width: "100%", padding: "7px 10px", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 13, marginTop: 4 }} />
                : <p style={{ fontSize: 13, color: "#374151", marginTop: 4 }}>
                    {task.due_date ? new Date(task.due_date).toLocaleDateString() : "No due date"}
                  </p>
              }
            </div>
          </div>

          {/* Description */}
          <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid #f3f4f6" }}>
            <label style={{ fontSize: 12, color: "#9ca3af", fontWeight: 500 }}>DESCRIPTION</label>
            {editing
              ? <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3}
                  style={{ display: "block", width: "100%", marginTop: 6, padding: "8px 10px", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 13, outline: "none", resize: "vertical", boxSizing: "border-box" }} />
              : <p style={{ fontSize: 13, color: "#374151", marginTop: 6, lineHeight: 1.6 }}>
                  {task.description || "No description"}
                </p>
            }
          </div>

          {/* Comments */}
          <div style={{ padding: "1.25rem 1.5rem" }}>
            <label style={{ fontSize: 12, color: "#9ca3af", fontWeight: 500 }}>COMMENTS ({comments.length})</label>

            <div style={{ marginTop: "0.75rem", display: "flex", flexDirection: "column", gap: 10 }}>
              {comments.map(c => (
                <div key={c.id} style={{ display: "flex", gap: 8 }}>
                  <span style={{ fontSize: 18, flexShrink: 0 }}>{c.user_avatar || "👤"}</span>
                  <div style={{ flex: 1, background: "#f9fafb", borderRadius: 10, padding: "8px 12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: "#374151" }}>{c.user_name}</span>
                      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        <span style={{ fontSize: 11, color: "#9ca3af" }}>{new Date(c.created_at).toLocaleDateString()}</span>
                        {c.user_id === user?.id && (
                          <button onClick={() => deleteComment(c.id)} style={{ background: "transparent", border: "none", color: "#9ca3af", cursor: "pointer", fontSize: 12, padding: 0 }}>✕</button>
                        )}
                      </div>
                    </div>
                    <p style={{ fontSize: 13, color: "#374151", marginTop: 4, lineHeight: 1.5 }}>{c.content}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Add comment */}
            <div style={{ marginTop: "1rem", display: "flex", gap: 8 }}>
              <span style={{ fontSize: 18 }}>{user?.avatar}</span>
              <div style={{ flex: 1 }}>
                <textarea value={newComment} onChange={e => setNewComment(e.target.value)}
                  placeholder="Add a comment…" rows={2}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); postComment(); } }}
                  style={{ width: "100%", padding: "8px 12px", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 13, outline: "none", resize: "none", boxSizing: "border-box" }} />
                <button onClick={postComment} disabled={!newComment.trim()} style={{
                  marginTop: 6, padding: "6px 16px", background: newComment.trim() ? "#4f46e5" : "#e5e7eb",
                  color: newComment.trim() ? "#fff" : "#9ca3af", border: "none", borderRadius: 6, cursor: "pointer", fontSize: 12, fontWeight: 500
                }}>Comment</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
