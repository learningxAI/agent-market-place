import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../supabaseClient";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let isMounted = true;
    (async () => {
      const [{ count: total }, { count: live }, { count: pending }, { count: users }, { count: reports }] = await Promise.all([
        supabase.from("listings").select("*", { count: "exact", head: true }),
        supabase.from("listings").select("*", { count: "exact", head: true }).eq("status", "live"),
        supabase.from("listings").select("*", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("reports").select("*", { count: "exact", head: true }).eq("status", "open"),
      ]);
      if (!isMounted) return;
      setStats({ total: total ?? 0, live: live ?? 0, pending: pending ?? 0, users: users ?? 0, reports: reports ?? 0 });
    })().catch((err) => setErrorMsg(err.message));
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main className="max-w-5xl mx-auto px-5 py-8">
      <h1 className="text-xl font-semibold text-ink mb-1">Admin overview</h1>
      <p className="text-[13px] text-muted mb-6">Marketplace health at a glance.</p>

      {errorMsg && (
        <div className="text-[13px] text-bad border border-[#E9C9C4] bg-[#F7E9E7] rounded-sm p-3 mb-6">{errorMsg}</div>
      )}

      {!stats ? (
        <p className="text-[13px] text-muted font-mono">Loading…</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono mb-8">
          <div className="bg-card border border-line rounded-sm p-4">
            <div className="text-2xl">{stats.total}</div>
            <div className="text-[10px] uppercase tracking-wide text-muted mt-1">Listings</div>
          </div>
          <div className="bg-card border border-line rounded-sm p-4">
            <div className="text-2xl">{stats.live}</div>
            <div className="text-[10px] uppercase tracking-wide text-muted mt-1">Live</div>
          </div>
          <div className="bg-card border border-line rounded-sm p-4">
            <div className="text-2xl text-signal">{stats.pending}</div>
            <div className="text-[10px] uppercase tracking-wide text-muted mt-1">Pending</div>
          </div>
          <div className="bg-card border border-line rounded-sm p-4">
            <div className="text-2xl">{stats.users}</div>
            <div className="text-[10px] uppercase tracking-wide text-muted mt-1">Users</div>
          </div>
          <div className="bg-card border border-line rounded-sm p-4">
            <div className="text-2xl text-bad">{stats.reports}</div>
            <div className="text-[10px] uppercase tracking-wide text-muted mt-1">Open reports</div>
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <Link to="/admin/listings" className="text-[13px] px-4 py-2 rounded-sm border border-line hover:border-ink transition-colors">
          Review listings →
        </Link>
        <Link to="/admin/users" className="text-[13px] px-4 py-2 rounded-sm border border-line hover:border-ink transition-colors">
          Manage users →
        </Link>
      </div>
    </main>
  );
}
