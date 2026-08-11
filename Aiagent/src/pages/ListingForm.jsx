import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = ["Finance Ops", "Support", "Sales", "Operations", "Scheduling"];

const EMPTY_FORM = {
  name: "",
  tagline: "",
  category: CATEGORIES[0],
  price: "",
  description: "",
  throughput: "",
};

export default function ListingForm() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!isEditing) return;
    let isMounted = true;
    (async () => {
      const { data, error } = await supabase.from("listings").select("*").eq("id", id).single();
      if (!isMounted) return;
      if (error) {
        setErrorMsg(error.message);
      } else if (data.seller_id !== user?.id) {
        setErrorMsg("You can only edit your own listings.");
      } else {
        setForm({
          name: data.name,
          tagline: data.tagline,
          category: data.category,
          price: String(data.price),
          description: data.description || "",
          throughput: data.throughput || "",
        });
      }
      setLoading(false);
    })();
    return () => {
      isMounted = false;
    };
  }, [id, isEditing, user]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    if (!form.name || !form.tagline || !form.price) {
      setErrorMsg("Name, tagline, and price are required.");
      return;
    }

    setSaving(true);
    setErrorMsg("");

    const payload = {
      name: form.name,
      tagline: form.tagline,
      category: form.category,
      price: Number(form.price),
      description: form.description,
      throughput: form.throughput,
    };

    let error;
    if (isEditing) {
      // Edits go back to pending review so re-listed content gets re-checked.
      ({ error } = await supabase.from("listings").update({ ...payload, status: "pending" }).eq("id", id));
    } else {
      ({ error } = await supabase.from("listings").insert({ ...payload, seller_id: user.id, status: "pending" }));
    }

    setSaving(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    navigate("/dashboard");
  };

  if (loading) {
    return <div className="max-w-xl mx-auto px-5 py-16 text-center text-muted font-mono text-sm">Loading…</div>;
  }

  return (
    <main className="max-w-xl mx-auto px-5 py-10">
      <h1 className="text-xl font-semibold text-ink mb-1">{isEditing ? "Edit listing" : "List an agent"}</h1>
      <p className="text-[13px] text-muted mb-6">
        {isEditing ? "Changes go back into review before they're visible again." : "New listings enter review before they go live."}
      </p>

      {errorMsg && (
        <div className="text-[13px] text-bad border border-[#E9C9C4] bg-[#F7E9E7] rounded-sm p-3 mb-5">{errorMsg}</div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5 text-[12px] font-mono uppercase tracking-wide text-muted">
            Agent name
            <input
              value={form.name}
              onChange={set("name")}
              required
              className="border border-line rounded-sm px-3 py-2 text-[14px] font-sans text-ink bg-card"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[12px] font-mono uppercase tracking-wide text-muted">
            Category
            <select
              value={form.category}
              onChange={set("category")}
              className="border border-line rounded-sm px-3 py-2 text-[14px] font-sans text-ink bg-card"
            >
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-1.5 text-[12px] font-mono uppercase tracking-wide text-muted">
          One-line tagline
          <input
            value={form.tagline}
            onChange={set("tagline")}
            required
            className="border border-line rounded-sm px-3 py-2 text-[14px] font-sans text-ink bg-card"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-[12px] font-mono uppercase tracking-wide text-muted">
          Description
          <textarea
            value={form.description}
            onChange={set("description")}
            rows={4}
            className="border border-line rounded-sm px-3 py-2 text-[14px] font-sans text-ink bg-card resize-none"
          />
        </label>

        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5 text-[12px] font-mono uppercase tracking-wide text-muted">
            Price (USD / mo)
            <input
              value={form.price}
              onChange={set("price")}
              type="number"
              min="0"
              step="1"
              required
              className="border border-line rounded-sm px-3 py-2 text-[14px] font-sans text-ink bg-card"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[12px] font-mono uppercase tracking-wide text-muted">
            Throughput (optional)
            <input
              value={form.throughput}
              onChange={set("throughput")}
              placeholder="e.g. ~400 tickets / mo"
              className="border border-line rounded-sm px-3 py-2 text-[14px] font-sans text-ink bg-card"
            />
          </label>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="bg-ink text-paper px-5 py-2.5 rounded-sm text-[13px] font-medium hover:bg-[#2A2F38] transition-colors disabled:opacity-60"
          >
            {saving ? "Saving…" : "Submit for review"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="px-5 py-2.5 rounded-sm text-[13px] font-medium text-muted hover:text-ink transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </main>
  );
}
