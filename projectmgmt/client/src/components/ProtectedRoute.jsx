import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div style={{ padding: "4rem", textAlign: "center", color: "#6b7280" }}>Loading…</div>;
  return user ? children : <Navigate to="/login" replace />;
}
