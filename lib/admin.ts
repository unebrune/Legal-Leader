import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Vérifie que la personne connectée est bien administratrice
 * (son email figure dans la table `admins`). Sinon, retour à la connexion.
 */
export async function requireAdmin() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/connexion");

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect("/admin/connexion?erreur=acces");

  return { supabase, user };
}

export const REQUEST_STATUSES = [
  { value: "new", label: "Nouvelle", tone: "bg-gold-500/15 text-gold-400 border-gold-500/30" },
  { value: "in_progress", label: "En cours", tone: "bg-sky-400/10 text-sky-300 border-sky-400/30" },
  { value: "done", label: "Traitée", tone: "bg-emerald-400/10 text-emerald-300 border-emerald-400/30" },
  { value: "archived", label: "Archivée", tone: "bg-beige-100/5 text-beige-100/50 border-beige-100/15" },
] as const;

export function statusMeta(value: string | null) {
  return REQUEST_STATUSES.find((s) => s.value === value) ?? REQUEST_STATUSES[0];
}
