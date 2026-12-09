"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/**
 * Met le portail à jour en direct : dès que le cabinet agit (document validé,
 * nouvelle demande, message, rendez-vous…), la page se rafraîchit.
 * Les événements reçus sont filtrés par Supabase selon les droits du client.
 */
export default function PortalLive({ clientId }: { clientId: string }) {
  const router = useRouter();
  useEffect(() => {
    const supabase = createClient();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      clearTimeout(timer);
      timer = setTimeout(() => router.refresh(), 400);
    };
    const channel = supabase
      .channel(`portal-${clientId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "ec_activity", filter: `client_id=eq.${clientId}` }, refresh)
      .subscribe();
    return () => {
      clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [clientId, router]);
  return null;
}
