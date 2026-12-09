"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/** Rafraîchit la page dès qu'un nouveau message arrive dans ce dossier. */
export default function LiveRefresh({ dossierId }: { dossierId: string }) {
  const router = useRouter();
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`admin-dossier-${dossierId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "ec_messages", filter: `dossier_id=eq.${dossierId}` }, () => router.refresh())
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "ec_documents", filter: `dossier_id=eq.${dossierId}` }, () => router.refresh())
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "ec_activity", filter: `dossier_id=eq.${dossierId}` }, () => router.refresh())
      .subscribe();
    const t = setInterval(() => router.refresh(), 60000);
    return () => {
      clearInterval(t);
      supabase.removeChannel(channel);
    };
  }, [dossierId, router]);
  return null;
}
