"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/espace-client");
    router.refresh();
  }

  return (
    <button onClick={handleLogout} className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/20 bg-black/20 px-5 py-2.5 text-xs text-[#F5ECDF] backdrop-blur-sm transition-colors hover:bg-black/35">
      <LogOut size={14} />
      Déconnexion
    </button>
  );
}