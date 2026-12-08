"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Send, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Message = {
  id: string;
  content: string;
  sender_type: string;
  created_at: string;
};

function when(iso: string) {
  return new Date(iso).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function MessagesPanel({
  dossierId,
  userId,
  initialMessages,
}: {
  dossierId: string;
  userId: string;
  initialMessages: Message[];
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  // réponses du cabinet en direct
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`msgs-${dossierId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "ec_messages", filter: `dossier_id=eq.${dossierId}` }, (payload) => {
        const m = payload.new as Message;
        setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
        if (m.sender_type === "cabinet") {
          supabase.from("ec_messages").update({ read_by_client: true }).eq("id", m.id).then(() => {});
        }
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [dossierId]);

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    const text = content.trim();
    if (!text) return;
    setSending(true);
    setError("");
    const supabase = createClient();
    const { data, error } = await supabase
      .from("ec_messages")
      .insert({ dossier_id: dossierId, user_id: userId, sender_type: "client", content: text })
      .select("id, content, sender_type, created_at")
      .single();
    if (!error && data) {
      setMessages((prev) => (prev.some((x) => x.id === data.id) ? prev : [...prev, data as Message]));
      setContent("");
    } else {
      setError("Le message n'a pas pu être envoyé. Réessayez.");
    }
    setSending(false);
  }

  return (
    <div className="contact-panel flex flex-col p-7">
      <h2 className="font-heading text-lg font-semibold text-ink-950">Messages</h2>
      <p className="mt-1 text-xs text-ink-950/60">Échangez directement avec votre juriste.</p>

      <div ref={listRef} className="mt-5 flex min-h-[220px] flex-1 flex-col gap-3 overflow-y-auto pr-1" style={{ maxHeight: 420 }}>
        {messages.length === 0 && <p className="text-sm text-ink-950/55">Aucun message pour l'instant. Posez votre première question ci-dessous.</p>}
        {messages.map((m) => {
          const mine = m.sender_type === "client";
          return (
            <div key={m.id} className={`max-w-[85%] ${mine ? "self-end" : "self-start"}`}>
              <div
                className={`whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                  mine ? "rounded-br-md bg-[#400A16] text-[#F5ECDF]" : "rounded-bl-md border border-[#400A16]/15 bg-[#F3ECE2] text-ink-950"
                }`}
              >
                {m.content}
              </div>
              <p className={`mt-1 text-[10px] text-ink-950/45 ${mine ? "text-right" : ""}`}>
                {mine ? "Vous" : "Votre juriste"} · {when(m.created_at)}
              </p>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSend} className="mt-5 flex items-end gap-2 border-t border-[#400A16]/15 pt-4">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              (e.currentTarget.form as HTMLFormElement | null)?.requestSubmit();
            }
          }}
          rows={2}
          placeholder="Votre message…"
          className="contact-input flex-1 resize-none"
        />
        <button
          type="submit"
          disabled={sending || !content.trim()}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#400A16] text-[#F5ECDF] transition-colors hover:bg-[#230F08] disabled:opacity-50"
          aria-label="Envoyer"
        >
          {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        </button>
      </form>
      {error && <p className="mt-2 text-xs text-red-800">{error}</p>}
    </div>
  );
}
