import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";
import { StatusPill } from "../components/AgentCard";

export default function Dashboard() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const loadListings = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("listings")
      .select("*")
      .eq("seller_id", user.id)
      .order("created_at", { ascending: false });
    if (error) {
      setErrorMsg(error.message);
    } else {
      setListings(data || []);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const togglePause = async (listing) => {
    const nextStatus = listing.status === "paused" ? "live" : "paused";
    // Note: pausing a previously-pending listing just re-queues it as paused;
    // only "live" listings can be toggled to "paused" and back.
    const { error } = await supabase.from("listings").update({ status: nextStatus }).eq("id", listing.id);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setListings((prev) => prev.map((l) => (l.id === listing.id ? { ...l, status: nextStatus } : l)));
  };

  const deleteListing = async (id) => {
    if (!window.confirm("Delete this listing? This can't be undone.")) return;
    const { error } = await supabase.from("listings").delete().eq("id", id);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setListings((prev) => prev.filter((l) => l.id !== id));
  };

  return (
    <main className="max-w-5xl mx-auto px-5 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-ink">My listings</h1>
          <p className="text-[13px] text-muted mt-1">Manage what you're selling on Agent Depot.</p>
        </div>
        <Link
          to="/dashboard/new"
          className="bg-ink text-paper px-4 py-2 rounded-sm text-[13px] font-medium hover:bg-[#2A2F38] transition-colors"
        >
          + List an agent
        </Link>
      </div>

      {errorMsg && (
        <div className="text-[13px] text-bad border border-[#E9C9C4] bg-[#F7E9E7] rounded-sm p-3 mb-6">{errorMsg}</div>
      )}

      {loading && <p className="text-[13px] text-muted font-mono">Loading…</p>}

      {!loading && listings.length === 0 && (
        <div className="text-center py-16 text-muted text-[13.5px]">
          You haven't listed anything yet.{" "}
          <Link to="/dashboard/new" className="underline">
            List your first agent
          </Link>
          .
        </div>
      )}

      <div className="flex flex-col gap-2">
        {listings.map((listing) => (
          <div key={listing.id} className="flex items-center justify-between gap-4 border border-line bg-card rounded-sm p-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-ink text-[14px] truncate">{listing.name}</span>
                <StatusPill status={listing.status} />
              </div>
              <div className="text-[12.5px] text-muted truncate mt-0.5">
                {listing.category} · ${listing.price}/mo
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link to={`/dashboard/edit/${listing.id}`} className="text-[12.5px] text-ink hover:underline">
                Edit
              </Link>
              {(listing.status === "live" || listing.status === "paused") && (
                <button onClick={() => togglePause(listing)} className="text-[12.5px] text-ink hover:underline">
                  {listing.status === "paused" ? "Unpause" : "Pause"}
                </button>
              )}
              <button onClick={() => deleteListing(listing.id)} className="text-[12.5px] text-bad hover:underline">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
