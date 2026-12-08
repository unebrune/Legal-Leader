import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { dossierStatus } from "@/lib/espace";
import DocumentsPanel from "@/components/DocumentsPanel";
import MessagesPanel from "@/components/MessagesPanel";
import EspaceShell from "@/components/EspaceShell";

export const dynamic = "force-dynamic";

export default async function DossierDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/espace-client");

  const { data: dossier } = await supabase
    .from("ec_dossiers")
    .select("*")
    .eq("id", params.id)
    .eq("client_id", user.id)
    .single();
  if (!dossier) notFound();

  const [{ data: documents }, { data: messages }] = await Promise.all([
    supabase.from("ec_documents").select("id, file_name, storage_path, uploaded_by, created_at").eq("dossier_id", dossier.id).order("created_at", { ascending: false }),
    supabase.from("ec_messages").select("id, content, sender_type, created_at").eq("dossier_id", dossier.id).order("created_at", { ascending: true }),
  ]);

  // les messages du cabinet sont désormais lus
  await supabase.from("ec_messages").update({ read_by_client: true }).eq("dossier_id", dossier.id).eq("sender_type", "cabinet").eq("read_by_client", false);

  const s = dossierStatus(dossier.status);

  return (
    <EspaceShell>
      <div className="mx-auto max-w-6xl">
        <Link
          href="/espace-client/tableau-de-bord"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/20 px-4 py-2 text-sm text-[#F5ECDF]/85 backdrop-blur-sm transition-colors hover:bg-black/35 hover:text-white"
        >
          <ArrowLeft size={15} /> Retour à mes dossiers
        </Link>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            {dossier.service_type && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-[#E9C9B0]">{dossier.service_type}</p>}
            <h1 className="font-heading text-3xl font-medium tracking-tight text-white [text-shadow:0_2px_20px_rgba(0,0,0,0.5)] md:text-4xl">{dossier.title}</h1>
          </div>
          <span className="rounded-full bg-[#D7C9B8] px-4 py-1.5 text-xs font-semibold text-[#400A16] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]">{s.label}</span>
        </div>

        {dossier.description && (
          <div className="contact-panel mt-8 p-6">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#400A16]/80">Le mot de votre juriste</p>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-950/80">{dossier.description}</p>
          </div>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <MessagesPanel dossierId={dossier.id} userId={user.id} initialMessages={messages ?? []} />
          <DocumentsPanel dossierId={dossier.id} userId={user.id} initialDocuments={documents ?? []} />
        </div>
      </div>
    </EspaceShell>
  );
}
