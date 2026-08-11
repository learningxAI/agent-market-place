import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, profile, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <header className="border-b border-line bg-paper sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="h-8 w-8 rounded-sm bg-ink text-paper flex items-center justify-center font-mono text-xs">AD</div>
          <div className="leading-tight">
            <div className="font-semibold text-[14.5px]">Agent Depot</div>
            <div className="text-[10px] font-mono uppercase tracking-wide text-muted">automation, staffed</div>
          </div>
        </Link>

        <nav className="flex items-center gap-2 flex-wrap justify-end">
          <Link to="/" className="text-[13px] px-3 py-1.5 rounded-sm hover:bg-card transition-colors">
            Browse
          </Link>

          {user && (
            <>
              <Link to="/dashboard" className="text-[13px] px-3 py-1.5 rounded-sm hover:bg-card transition-colors">
                My listings
              </Link>
              <Link to="/messages" className="text-[13px] px-3 py-1.5 rounded-sm hover:bg-card transition-colors">
                Messages
              </Link>
            </>
          )}

          {isAdmin && (
            <Link
              to="/admin"
              className="flex items-center gap-1.5 text-[13px] px-3 py-1.5 rounded-sm bg-ink text-paper hover:bg-[#2A2F38] transition-colors"
            >
              Admin
            </Link>
          )}

          {user ? (
            <button
              onClick={handleSignOut}
              className="text-[13px] px-3 py-1.5 rounded-sm border border-line hover:border-ink transition-colors"
              title={profile?.full_name || user.email}
            >
              Sign out
            </button>
          ) : (
            <Link
              to="/login"
              className="text-[13px] px-3 py-1.5 rounded-sm border border-line hover:border-ink transition-colors"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
