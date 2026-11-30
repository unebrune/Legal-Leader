import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Client Supabase sans cookies, pour lire le contenu public du site
 * (actualités, textes). Les réponses sont mises en cache par Next.js et
 * rafraîchies dès que l'admin enregistre une modification (tag "cms").
 */
export function isSupabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && key && !url.includes("your-project-ref"));
}

export function createPublicClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: { persistSession: false },
      global: {
        fetch: (input: RequestInfo | URL, init?: RequestInit) =>
          fetch(input, { ...init, next: { revalidate: 300, tags: ["cms"] } } as RequestInit),
      },
    }
  );
}
