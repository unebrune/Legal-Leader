import { createClient } from "@supabase/supabase-js";
import { SITE_URL } from "@/lib/espace";

/**
 * Envoie au client l'email « Créer / réinitialiser votre mot de passe ».
 * Flux « implicit » : le lien fonctionne sur n'importe quel appareil
 * (téléphone, autre navigateur), le client choisit lui-même son mot de passe.
 */
export async function sendPasswordSetupEmail(email: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return "Configuration Supabase manquante.";
  const supabase = createClient(url, key, { auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false } });
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${SITE_URL}/espace-client/definir-mot-de-passe`,
  });
  return error ? error.message : null;
}
