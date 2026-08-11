import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminRoute({ children }) {
  const { user, isAdmin, loading } = useAuth();

  if (loading) {
    return <div className="max-w-5xl mx-auto px-5 py-16 text-center text-muted font-mono text-sm">Loading…</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-5 py-20 text-center">
        <h1 className="text-lg font-semibold text-ink mb-2">Admin access only</h1>
        <p className="text-sm text-muted">
          Your account isn't marked as an admin. Ask an existing admin to promote you in the profiles table.
        </p>
      </div>
    );
  }

  return children;
}
