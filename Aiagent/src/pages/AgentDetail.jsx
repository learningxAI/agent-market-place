import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";

export default function AgentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [agent, setAgent] = useState(null);
  const [seller, setSeller] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [contacting, setContacting] = useState(false);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      const { data, error } = await supabase.from("listings").select("*").eq("id", id).single();
      if (!isMounted) return;
      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
        return;
      }
      setAgent(data);

      const { data: sellerProfile } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url")
        .eq("id", data.seller_id)
        .single();
      if (isMounted) setSeller(sellerProfile);
      setLoading(false);
    })();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleMessageSeller = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (user.id === agent.seller_id) return;

    setContacting(true);
    // Reuse an existing conversation for this listing + buyer pair if one exists.
    const { data: existing } = await supabase
      .from("conversations")
      .select("id")
      .eq("listing_id", agent.id)
      .eq("buyer_id", user.id)
      .maybeSingle();

    let conversationId = existing?.id;

    if (!conversationId) {
      const { data: created, error } = await supabase
        .from("conversations")
        .insert({ listing_id: agent.id, buyer_id: user.id, seller_id: agent.seller_id })
        .select("id")
        .single();
      if (error) {
        setErrorMsg(error.message);
        setContacting(false);
        return;
      }
      conversationId = created.id;
    }

    setContacting(false);
    navigate(`/messages/${conversationId}`);
  };

  if (loading) {
    return <div className="max-w-3xl mx-auto px-5 py-16 text-center text-muted font-mono text-sm">Loading…</div>;
  }

  if (errorMsg || !agent) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-16 text-center">
        <p className="text-bad text-sm mb-3">{errorMsg || "Listing not found."}</p>
        <Link to="/" className="text-sm underline">
          Back to marketplace
        </Link>
      </div>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-5 py-10">
      <Link to="/" className="text-[12px] text-muted hover:text-ink">
        ← Back to marketplace
      </Link>

      <div className="mt-4 flex items-start gap-4">
        <div className="h-14 w-14 rounded-sm bg-ink text-paper flex items-center justify-center font-mono text-lg shrink-0">
          {agent.name.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <h1 className="text-xl font-semibold text-ink">{agent.name}</h1>
          <p className="text-[13px] text-muted mt-0.5">
            {agent.category} · listed by {seller?.full_name || "a seller"}
          </p>
        </div>
      </div>

      <p className="text-[14.5px] leading-relaxed text-ink/90 mt-6">{agent.description}</p>

      <div className="grid grid-cols-3 gap-3 font-mono text-center mt-6">
        <div className="bg-card border border-line rounded-sm py-3">
          <div className="text-[16px]">{agent.rating ?? "—"}</div>
          <div className="text-[10px] uppercase tracking-wide text-muted mt-1">Rating</div>
        </div>
        <div className="bg-card border border-line rounded-sm py-3">
          <div className="text-[16px]">{agent.deployments ?? 0}</div>
          <div className="text-[10px] uppercase tracking-wide text-muted mt-1">Deployments</div>
        </div>
        <div className="bg-card border border-line rounded-sm py-3">
          <div className="text-[12.5px] leading-tight pt-0.5">{agent.throughput || "Not reported"}</div>
          <div className="text-[10px] uppercase tracking-wide text-muted mt-1">Throughput</div>
        </div>
      </div>

      <div className="flex items-center justify-between mt-8 pt-6 border-t border-line">
        <div className="font-mono text-xl">
          ${agent.price}
          <span className="text-sm text-muted">/mo</span>
        </div>
        {user?.id === agent.seller_id ? (
          <Link
            to="/dashboard"
            className="bg-ink text-paper px-5 py-2.5 rounded-sm text-[13px] font-medium hover:bg-[#2A2F38] transition-colors"
          >
            Manage this listing
          </Link>
        ) : (
          <button
            onClick={handleMessageSeller}
            disabled={contacting}
            className="bg-ink text-paper px-5 py-2.5 rounded-sm text-[13px] font-medium hover:bg-[#2A2F38] transition-colors disabled:opacity-60"
          >
            {contacting ? "Starting chat…" : "Message seller"}
          </button>
        )}
      </div>
    </main>
  );
}
