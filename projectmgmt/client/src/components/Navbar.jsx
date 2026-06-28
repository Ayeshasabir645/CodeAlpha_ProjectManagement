import { useContext, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function Navbar() {
  const { user, token, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [notifs, setNotifs] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);

  useEffect(() => {
    if (!token) return;
    const fetch_ = async () => {
      const res = await fetch("/api/notifications", { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setNotifs(await res.json());
    };
    fetch_();
    const interval = setInterval(fetch_, 15000);
    return () => clearInterval(interval);
  }, [token]);

  const unread = notifs.filter(n => !n.is_read).length;

  const markRead = async () => {
    setShowNotifs(!showNotifs);
    if (unread > 0) {
      await fetch("/api/notifications/read-all", { method: "PATCH", headers: { Authorization: `Bearer ${token}` } });
      setNotifs(n => n.map(x => ({ ...x, is_read: true })));
    }
  };

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <nav style={{
      background: "#1e1b4b", color: "#fff", padding: "0 1.5rem",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      height: "60px", position: "sticky", top: 0, zIndex: 200,
      boxShadow: "0 2px 12px rgba(0,0,0,0.3)"
    }}>
      <Link to="/" style={{ color: "#fff", textDecoration: "none", display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 20 }}>📋</span>
        <span style={{ fontWeight: 700, fontSize: "1.1rem", letterSpacing: "-0.5px" }}>TaskFlow</span>
      </Link>

      {user && (
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          {/* Notifications */}
          <div style={{ position: "relative" }}>
            <button onClick={markRead} style={{
              background: "transparent", border: "none", color: "#fff",
              fontSize: 20, cursor: "pointer", position: "relative", padding: "4px"
            }}>
              🔔
              {unread > 0 && (
                <span style={{
                  position: "absolute", top: 0, right: 0,
                  background: "#ef4444", color: "#fff", fontSize: 10,
                  fontWeight: 700, borderRadius: "50%", width: 16, height: 16,
                  display: "flex", alignItems: "center", justifyContent: "center"
                }}>{unread}</span>
              )}
            </button>

            {showNotifs && (
              <div style={{
                position: "absolute", right: 0, top: "110%",
                background: "#fff", color: "#111", border: "1px solid #e5e7eb",
                borderRadius: 10, width: 300, boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
                zIndex: 300, overflow: "hidden"
              }}>
                <div style={{ padding: "12px 16px", fontWeight: 600, fontSize: 14, borderBottom: "1px solid #f3f4f6" }}>
                  Notifications
                </div>
                {notifs.length === 0
                  ? <p style={{ padding: "1rem", fontSize: 13, color: "#6b7280", textAlign: "center" }}>No notifications</p>
                  : notifs.slice(0, 8).map(n => (
                    <div key={n.id} style={{
                      padding: "10px 16px", fontSize: 13, borderBottom: "1px solid #f9fafb",
                      background: n.is_read ? "#fff" : "#eff6ff"
                    }}>
                      {n.message}
                      <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 3 }}>
                        {new Date(n.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  ))
                }
              </div>
            )}
          </div>

          <span style={{ fontSize: 18 }}>{user.avatar}</span>
          <span style={{ fontSize: 14, color: "#c7d2fe" }}>{user.name}</span>
          <button onClick={handleLogout} style={{
            background: "transparent", border: "1px solid #4f46e5",
            color: "#c7d2fe", padding: "5px 12px", borderRadius: 6,
            cursor: "pointer", fontSize: 13
          }}>Logout</button>
        </div>
      )}
    </nav>
  );
}
