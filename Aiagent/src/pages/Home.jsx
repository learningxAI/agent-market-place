import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import AgentCard from "../components/AgentCard";

const CATEGORIES = ["All", "Finance Ops", "Support", "Sales", "Operations", "Scheduling"];

export default function Home() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  useEffect(() => {
    let isMounted = true;
    (async () => {
      const { data, error } = await supabase
        .from("listings")
        .select("*")
        .eq("status", "live")
        .order("created_at", { ascending: false });

      if (!isMounted) return;
      if (error) {
        setErrorMsg(error.message);
      } else {
        setAgents(data || []);
      }
      setLoading(false);
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  const visible = agents.filter((a) => {
    if (category !== "All" && a.category !== category) return false;
    if (search && !`${a.name} ${a.tagline} ${a.category}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <main className="max-w-5xl mx-auto px-5 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Requisition an agent for the work you don't want to do</h1>
        <p className="text-[13.5px] text-muted mt-1.5">
          {loading ? "Loading…" : `${visible.length} agents on duty · vetted before they go live`}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex items-center gap-2 border border-line rounded-sm px-3 py-2 flex-1 bg-card">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search agents…"
            className="bg-transparent outline-none text-[13.5px] w-full"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`text-[12px] px-3 py-2 rounded-sm border transition-colors ${
                category === c ? "bg-ink text-paper border-ink" : "border-line text-ink/80 hover:border-ink"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="text-[13px] text-bad border border-[#E9C9C4] bg-[#F7E9E7] rounded-sm p-3 mb-6">
          Couldn't load listings: {errorMsg}
        </div>
      )}

      {!loading && visible.length === 0 && !errorMsg && (
        <div className="text-center py-16 text-muted text-[13.5px]">No agents match that search yet.</div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visible.map((a) => (
          <AgentCard key={a.id} agent={a} />
        ))}
      </div>
    </main>
  );
}
