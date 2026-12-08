import { redirect } from "next/navigation";
import Link from "next/link";
import { FolderOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import DossierCard from "@/components/DossierCard";
import LogoutButton from "@/components/LogoutButton";
import EspaceShell from "@/components/EspaceShell";

export const dynamic = "force-dynamic";

export default async function TableauDeBordPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/espace-client");

  const [{ data: client }, { data: dossiers }] = await Promise.all([
    supabase.from("ec_clients").select("full_name").eq("id", user.id).maybeSingle(),
    supabase
      .from("ec_dossiers")
      .select("id, title, service_type, status, created_at, updated_at, ec_messages(id, sender_type, read_by_client)")
      .eq("client_id", user.id)
      .order("updated_at", { ascending: false }),
  ]);

  const name = client?.full_name ?? user.user_metadata?.full_name ?? user.email;
  const firstName = String(name).split(" ")[0];

  return (
    <EspaceShell>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#E9C9B0]">Espace client</p>
          <h1 className="font-heading text-4xl font-medium tracking-tight text-white [text-shadow:0_2px_20px_rgba(0,0,0,0.5)] md:text-5xl">
            Bonjour {firstName}
          </h1>
          <p className="mt-3 text-[#F5ECDF]/75">Retrouvez ici vos dossiers, vos documents et vos échanges avec votre juriste.</p>
        </div>
        <LogoutButton />
      </div>

      <div className="mt-12">
        {!dossiers || dossiers.length === 0 ? (
          <div className="contact-panel mx-auto flex max-w-xl flex-col items-center gap-4 p-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#400A16] text-[#F3ECE2]">
              <FolderOpen size={24} />
            </span>
            <h2 className="font-heading text-xl font-semibold text-ink-950">Aucun dossier pour le moment</h2>
            <p className="max-w-sm text-sm leading-relaxed text-ink-950/65">
              Vos dossiers apparaîtront ici dès que votre juriste LegalLeader les aura ouverts.
            </p>
            <Link href="/contact#devis" className="mt-2 inline-flex items-center rounded-full bg-[#400A16] px-6 py-3 text-sm font-medium text-[#F5ECDF] transition-colors hover:bg-[#230F08]">
              Demander un devis
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {dossiers.map((d) => (
              <DossierCard
                key={d.id}
                dossier={d}
                unread={(d.ec_messages ?? []).filter((m: { sender_type: string; read_by_client: boolean }) => m.sender_type === "cabinet" && !m.read_by_client).length}
              />
            ))}
          </div>
        )}
      </div>
    </EspaceShell>
  );
}
