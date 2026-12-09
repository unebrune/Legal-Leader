"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { PortalActivity } from "@/lib/portal-types";
import { activityIcon, timeAgo } from "./activity";

/** Notifications : actions récentes du cabinet ; non lues depuis la dernière consultation. */
export default function NotificationsPanel({ items, seenAt }: { items: PortalActivity[]; seenAt: string | null }) {
  const [seen, setSeen] = useState(seenAt);
  const [busy, setBusy] = useState(false);
  const isUnread = (a: PortalActivity) => !seen || a.created_at > seen;
  const unread = items.filter(isUnread).length;

  async function markAll() {
    setBusy(true);
    const { error } = await createClient().rpc("ec_mark_notifications_seen");
    setBusy(false);
    if (!error) setSeen(new Date().toISOString());
  }

  return (
    <section className="contact-panel p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-ink-950">
          <span className="relative">
            <Bell size={18} className="text-[#400A16]" />
            {unread > 0 && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[#7a1616] ring-2 ring-[#E6DACB]" />}
          </span>
          Notifications
          {unread > 0 && <span className="rounded-full bg-[#400A16] px-2 py-0.5 text-[11px] font-semibold text-[#F3ECE2]">{unread}</span>}
        </h2>
        {unread > 0 && (
          <button type="button" onClick={markAll} disabled={busy} className="inline-flex items-center gap-1 text-xs font-medium text-[#400A16] hover:underline disabled:opacity-50">
            {busy ? <Loader2 size={12} className="animate-spin" /> : <CheckCheck size={13} />} Tout marquer comme lu
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-ink-950/60">Aucune notification pour le moment.</p>
      ) : (
        <ul className="mt-4 space-y-1">
          {items.map((a) => {
            const Icon = activityIcon(a.kind);
            const body = (
              <div className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors ${isUnread(a) ? "bg-[#400A16]/[0.06]" : ""} hover:bg-[#400A16]/[0.08]`}>
                <Icon size={15} className="mt-0.5 shrink-0 text-[#400A16]" />
                <div className="min-w-0 flex-1">
                  <p className={`text-sm ${isUnread(a) ? "font-semibold text-ink-950" : "text-ink-950/80"}`}>{a.title}</p>
                  <p className="text-[11px] text-ink-950/50" suppressHydrationWarning>{timeAgo(a.created_at)}</p>
                </div>
                {isUnread(a) && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#7a1616]" aria-label="Non lue" />}
              </div>
            );
            return <li key={a.id}>{a.dossier_id ? <Link href={`/espace-client/tableau-de-bord/${a.dossier_id}`}>{body}</Link> : body}</li>;
          })}
        </ul>
      )}
    </section>
  );
}
