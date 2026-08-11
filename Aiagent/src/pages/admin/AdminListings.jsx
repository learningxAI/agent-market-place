import { useEffect, useState, useCallback } from "react";
import { supabase } from "../../supabaseClient";
import { StatusPill } from "../../components/AgentCard";

const FILTERS = ["pending", "live", "paused", "rejected", "all"];

export default function AdminListings() {
  const [listings, setListings] = useState([]);
  const [filter, setFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    let query = supabase.from("listings").select("*, profiles(full_name, email)").order("created_at", { ascending: false });
    if (filter !== "all") query = query.eq("status", filter);
    const { data, error } = await query;
    if (error) setErrorMsg(error.message);
    else setListings(data || []);
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (id, status) => {
    const { error } = await supabase.from("listings").update({ status }).eq("id", id);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setListings((prev) => {
      // If we're viewing a specific status filter and the item no longer
      // matches it, drop it from view; otherwise update it in place.
      if (filter !== "all" && status !== filter) {
        return prev.filter((l) => l.id !== id);
      }
      return prev.map((l) => (l.id === id ? { ...l, status } : l));
    });
  };

  const removeListing = async (id) => {
    if (!window.confirm("Permanently remove this listing?")) return;
    const { error } = await supabase.from("listings").delete().eq("id", id);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setListings((prev) => prev.filter((l) => l.id !== id));
  };

  return (
    <main className="max-w-5xl mx-auto px-5 py-8">
      <h1 className="text-xl font-semibold text-ink mb-1">Listing moderation</h1>
      <p className="text-[13px] text-muted mb-5">Approve, reject, or remove marketplace listings.</p>

      <div className="flex gap-1.5 mb-5">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-[12px] px-3 py-1.5 rounded-sm border capitalize transition-colors ${
              filter === f ? "bg-ink text-paper border-ink" : "border-line text-ink/80 hover:border-ink"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {errorMsg && (
        <div className="text-[13px] text-bad border border-[#E9C9C4] bg-[#F7E9E7] rounded-sm p-3 mb-5">{errorMsg}</div>
      )}

      {loading && <p className="text-[13px] text-muted font-mono">Loading…</p>}
      {!loading && listings.length === 0 && <p className="text-[13px] text-muted">Nothing here.</p>}

      <div className="flex flex-col gap-2">
        {listings.map((l) => (
          <div key={l.id} className="border border-line bg-card rounded-sm p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-ink text-[14px]">{l.name}</span>
                  <StatusPill status={l.status} />
                </div>
                <div className="text-[12.5px] text-muted mt-0.5">
                  {l.category} · ${l.price}/mo · seller: {l.profiles?.full_name || l.profiles?.email || l.seller_id}
                </div>
                <p className="text-[13px] text-ink/80 mt-1.5">{l.tagline}</p>
              </div>
              <div className="flex flex-col items-end gap-1.5 shrink-0 font-mono text-[11px] uppercase">
                {l.status !== "live" && (
                  <button onClick={() => updateStatus(l.id, "live")} className="text-good hover:underline">
                    Approve
                  </button>
                )}
                {l.status !== "rejected" && (
                  <button onClick={() => updateStatus(l.id, "rejected")} className="text-bad hover:underline">
                    Reject
                  </button>
                )}
                <button onClick={() => removeListing(l.id)} className="text-muted hover:underline">
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
