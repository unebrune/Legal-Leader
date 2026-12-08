import { createClient } from "@supabase/supabase-js";

/**
 * Client Supabase avec la clé secrète (service role).
 * UNIQUEMENT côté serveur (actions admin) : sert à créer / supprimer
 * les comptes de connexion des clients. Ne jamais importer dans un composant client.
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}
