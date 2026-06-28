import { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [token,   setToken]   = useState(() => localStorage.getItem("pm_token") || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMe = async () => {
      if (!token) { setLoading(false); return; }
      try {
        const res = await fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } });
        if (res.ok) setUser(await res.json()); else logout();
      } catch { logout(); }
      finally { setLoading(false); }
    };
    fetchMe();
  }, [token]);

  const login = (newToken, userData) => {
    localStorage.setItem("pm_token", newToken);
    setToken(newToken); setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("pm_token");
    setToken(null); setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
