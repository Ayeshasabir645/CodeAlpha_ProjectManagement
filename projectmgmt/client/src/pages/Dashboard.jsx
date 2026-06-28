import { useState, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const COLORS = ["#6366f1","#8b5cf6","#ec4899","#f59e0b","#10b981","#3b82f6","#ef4444","#14b8a6"];

function NewProjectModal({ onClose, onCreated, token }) {
  const [form, setForm] = useState({ name: "", description: "", color: "#6366f1" });
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!form.name) return;
    setLoading(true);
    const res  = await fetch("/api/projects", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(form) });
    const data = await res.json();
    setLoading(false);
    if (res.ok) { onCreated(data); onClose(); }
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 500 }}>
      <div style={{ background: "#fff", borderRadius: 16, padding: "2rem", width: "100%", maxWidth: 460 }}>
        <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "1.5rem" }}>New Project</h2>

        <label style={{ display: "block", fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Project name *</label>
        <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          placeholder="e.g. Website Redesign"
          style={{ width: "100%", padding: "10px 12px", border: "1px solid #d1d5db", borderRadius: 8, fontSize: 14, marginBottom: "1rem", outline: "none", boxSizing: "border-box" }} />

        <label style={{ display: "block", fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Description</label>
        <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
          placeholder="What is this project about?"
          rows={3}
          style={{ width: "100%", padding: "10px 12px", border: "1px solid #d1d5db", borderRadius: 8, fontSize: 14, marginBottom: "1rem", outline: "none", resize: "vertical", boxSizing: "border-box" }} />

        <label style={{ display: "block", fontSize: 13, fontWeight: 500, marginBottom: 8 }}>Color</label>
        <div style={{ display: "flex", gap: 8, marginBottom: "1.5rem" }}>
          {COLORS.map(c => (
            <div key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
              style={{ width: 28, height: 28, borderRadius: "50%", background: c, cursor: "pointer", border: form.color === c ? "3px solid #111" : "3px solid transparent" }} />
          ))}
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "10px", background: "#f3f4f6", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14 }}>Cancel</button>
          <button onClick={handleCreate} disabled={!form.name || loading} style={{ flex: 1, padding: "10px", background: "#4f46e5", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 600 }}>
            {loading ? "Creating…" : "Create project"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, token } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProjects = async () => {
      const res = await fetch("/api/projects", { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setProjects(await res.json());
      setLoading(false);
    };
    fetchProjects();
  }, [token]);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm("Delete this project?")) return;
    await fetch(`/api/projects/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    setProjects(p => p.filter(x => x.id !== id));
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f5f3ff", padding: "2rem" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <div>
            <h1 style={{ fontSize: "1.6rem", fontWeight: 700, color: "#1e1b4b" }}>
              {user?.avatar} Welcome, {user?.name}!
            </h1>
            <p style={{ color: "#6b7280", marginTop: 4 }}>Manage your projects and tasks</p>
          </div>
          <button onClick={() => setShowModal(true)} style={{
            background: "#4f46e5", color: "#fff", border: "none",
            padding: "10px 20px", borderRadius: 10, cursor: "pointer",
            fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", gap: 6
          }}>
            + New Project
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem", marginBottom: "2rem" }}>
          {[
            ["📁", "Total Projects", projects.length],
            ["✅", "Total Tasks", projects.reduce((s,p) => s + parseInt(p.task_count||0), 0)],
            ["👥", "Collaborations", projects.filter(p => p.owner_id !== user?.id).length],
          ].map(([icon, label, val]) => (
            <div key={label} style={{ background: "#fff", borderRadius: 12, padding: "1.25rem", border: "1px solid #e5e7eb" }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{icon}</div>
              <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1e1b4b" }}>{val}</div>
              <div style={{ fontSize: 13, color: "#6b7280" }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Projects grid */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "3rem", color: "#6b7280" }}>Loading projects…</div>
        ) : projects.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem", color: "#6b7280" }}>
            <div style={{ fontSize: 48, marginBottom: "1rem" }}>📋</div>
            <h2 style={{ marginBottom: 8 }}>No projects yet</h2>
            <p>Create your first project to get started!</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: "1.25rem" }}>
            {projects.map(p => (
              <div key={p.id}
                onClick={() => navigate(`/projects/${p.id}`)}
                style={{ background: "#fff", borderRadius: 14, border: "1px solid #e5e7eb", overflow: "hidden", cursor: "pointer", transition: "transform .2s, box-shadow .2s" }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,.10)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}
              >
                <div style={{ height: 8, background: p.color }} />
                <div style={{ padding: "1.25rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: "#111", marginBottom: 6, flex: 1 }}>{p.name}</h3>
                    {p.owner_id === user?.id && (
                      <button onClick={(e) => handleDelete(p.id, e)} style={{ background: "transparent", border: "none", color: "#9ca3af", cursor: "pointer", fontSize: 16, padding: "0 4px" }}>✕</button>
                    )}
                  </div>
                  <p style={{ fontSize: 13, color: "#6b7280", marginBottom: "1rem", lineHeight: 1.5 }}>
                    {p.description || "No description"}
                  </p>
                  <div style={{ display: "flex", gap: "1rem", fontSize: 12, color: "#9ca3af" }}>
                    <span>📌 {p.task_count} tasks</span>
                    <span>👥 {p.member_count} members</span>
                  </div>
                  <div style={{ marginTop: 10, fontSize: 11, color: "#9ca3af" }}>
                    by {p.owner_name} · {new Date(p.created_at).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && <NewProjectModal token={token} onClose={() => setShowModal(false)} onCreated={p => setProjects(prev => [p, ...prev])} />}
    </div>
  );
}
