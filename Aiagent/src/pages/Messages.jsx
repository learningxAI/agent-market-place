import { useEffect, useRef, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";

function ConversationList({ conversations, activeId, userId }) {
  return (
    <div className="border-r border-line w-full sm:w-64 shrink-0 overflow-y-auto">
      {conversations.length === 0 && <p className="text-[12.5px] text-muted p-4">No conversations yet.</p>}
      {conversations.map((c) => {
        const isBuyer = c.buyer_id === userId;
        const counterpartName = isBuyer ? c.seller_name : c.buyer_name;
        return (
          <Link
            key={c.id}
            to={`/messages/${c.id}`}
            className={`block px-4 py-3 border-b border-line text-[13px] hover:bg-card transition-colors ${
              c.id === activeId ? "bg-card" : ""
            }`}
          >
            <div className="font-medium text-ink truncate">{c.listing_name}</div>
            <div className="text-muted text-[12px] truncate">with {counterpartName || "user"}</div>
          </Link>
        );
      })}
    </div>
  );
}

export default function Messages() {
  const { conversationId } = useParams();
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const loadConversations = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("conversations")
      .select("id, listing_id, buyer_id, seller_id, listings(name), buyer:profiles!conversations_buyer_id_fkey(full_name), seller:profiles!conversations_seller_id_fkey(full_name)")
      .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setConversations(
      (data || []).map((c) => ({
        id: c.id,
        listing_name: c.listings?.name || "Deleted listing",
        buyer_id: c.buyer_id,
        seller_id: c.seller_id,
        buyer_name: c.buyer?.full_name,
        seller_name: c.seller?.full_name,
      }))
    );
  }, [user]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (!conversationId) {
      setMessages([]);
      return;
    }
    let isMounted = true;

    (async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });
      if (!isMounted) return;
      if (error) {
        setErrorMsg(error.message);
      } else {
        setMessages(data || []);
      }
    })();

    const channel = supabase
      .channel(`messages-${conversationId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` },
        (payload) => {
          setMessages((prev) => [...prev, payload.new]);
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, [conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!body.trim() || !user || !conversationId) return;
    setSending(true);
    const { error } = await supabase.from("messages").insert({
      conversation_id: conversationId,
      sender_id: user.id,
      body: body.trim(),
    });
    setSending(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setBody("");
  };

  return (
    <main className="max-w-5xl mx-auto px-5 py-8">
      <h1 className="text-xl font-semibold text-ink mb-4">Messages</h1>

      {errorMsg && (
        <div className="text-[13px] text-bad border border-[#E9C9C4] bg-[#F7E9E7] rounded-sm p-3 mb-4">{errorMsg}</div>
      )}

      <div className="flex border border-line rounded-sm bg-card min-h-[420px]">
        <ConversationList conversations={conversations} activeId={conversationId} userId={user?.id} />

        <div className="flex-1 flex flex-col">
          {!conversationId ? (
            <div className="flex-1 flex items-center justify-center text-muted text-[13px]">
              Select a conversation to view messages.
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
                {messages.map((m) => {
                  const mine = m.sender_id === user?.id;
                  return (
                    <div
                      key={m.id}
                      className={`max-w-[75%] px-3 py-2 rounded-sm text-[13.5px] ${
                        mine ? "self-end bg-ink text-paper" : "self-start bg-paper border border-line text-ink"
                      }`}
                    >
                      {m.body}
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>
              <form onSubmit={handleSend} className="flex gap-2 border-t border-line p-3">
                <input
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write a message…"
                  className="flex-1 border border-line rounded-sm px-3 py-2 text-[13.5px] bg-paper"
                />
                <button
                  type="submit"
                  disabled={sending || !body.trim()}
                  className="bg-ink text-paper px-4 py-2 rounded-sm text-[13px] font-medium disabled:opacity-60"
                >
                  Send
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
