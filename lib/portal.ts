import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Données du portail client.
 * Toutes les requêtes sont filtrées sur le compte connecté (en plus des règles
 * RLS de Supabase) : un client ne peut jamais lire les données d'un autre.
 */

export * from "./portal-types";

/** Session obligatoire + fiche client. */
export async function requireClient() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/espace-client");

  const { data: client, error } = await supabase
    .from("ec_clients")
    .select("id, full_name, email, company, notifications_seen_at")
    .eq("id", user.id)
    .maybeSingle();

  return { supabase, user, client, error };
}

