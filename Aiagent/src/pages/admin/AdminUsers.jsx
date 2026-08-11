import { useEffect, useState, useCallback } from "react";
import { supabase } from "../../supabaseClient";
import { useAuth } from "../../context/AuthContext";

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
    if (error) setErrorMsg(error.message);
    else setUsers(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleAdmin = async (u) => {
    if (u.id === currentUser?.id) {
      window.alert("You can't change your own admin status here — ask another admin.");
      return;
    }
    const nextRole = u.role === "admin" ? "user" : "admin";
    if (!window.confirm(`Set ${u.full_name || u.email} to "${nextRole}"?`)) return;
    const { error } = await supabase.from("profiles").update({ role: nextRole }).eq("id", u.id);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setUsers((prev) => prev.map((p) => (p.id === u.id ? { ...p, role: nextRole } : p)));
  };

  const visible = users.filter(
    (u) => !search || `${u.full_name} ${u.email}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="max-w-5xl mx-auto px-5 py-8">
      <h1 className="text-xl font-semibold text-ink mb-1">Users</h1>
      <p className="text-[13px] text-muted mb-5">Promote trusted users to admin, or demote them.</p>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or email…"
        className="border border-line rounded-sm px-3 py-2 text-[13.5px] bg-card w-full max-w-sm mb-5"
      />

      {errorMsg && (
        <div className="text-[13px] text-bad border border-[#E9C9C4] bg-[#F7E9E7] rounded-sm p-3 mb-5">{errorMsg}</div>
      )}

      {loading && <p className="text-[13px] text-muted font-mono">Loading…</p>}

      <div className="flex flex-col gap-2">
        {visible.map((u) => (
          <div key={u.id} className="flex items-center justify-between border border-line bg-card rounded-sm p-3.5">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-ink truncate">{u.full_name || "Unnamed user"}</div>
              <div className="text-[12px] text-muted truncate">{u.email}</div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span
                className={`text-[11px] font-mono uppercase tracking-wide px-2 py-1 rounded-full ${
                  u.role === "admin" ? "bg-[#EDF4EC] text-good" : "bg-[#EFEDE6] text-muted"
                }`}
              >
                {u.role}
              </span>
              <button onClick={() => toggleAdmin(u)} className="text-[12.5px] text-ink hover:underline">
                {u.role === "admin" ? "Demote" : "Make admin"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
