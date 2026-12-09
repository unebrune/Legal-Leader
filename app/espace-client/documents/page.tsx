import { FolderLock, ShieldCheck, Upload, Clock, AlertTriangle } from "lucide-react";
import EspaceShell from "@/components/EspaceShell";
import PortalNav from "@/components/portail/PortalNav";
import PortalLive from "@/components/portail/PortalLive";
import DocumentLibrary from "@/components/portail/DocumentLibrary";
import DocumentUploader from "@/components/portail/DocumentUploader";
import { DOCUMENT_COLS, requireClient, type PortalDocument } from "@/lib/portal";

export const dynamic = "force-dynamic";

export default async function DocumentsPage() {
  const { supabase, user, client } = await requireClient();

  const { data: dossiersData, error } = await supabase
    .from("ec_dossiers")
    .select("id, title, reference, status")
    .eq("client_id", user.id)
    .order("updated_at", { ascending: false });
  const dossiers = (dossiersData ?? []) as { id: string; title: string; reference: string | null; status: string }[];
  const ids = dossiers.map((d) => d.id);

  const { data: docsData, error: docsError } = ids.length
    ? await supabase.from("ec_documents").select(DOCUMENT_COLS).in("dossier_id", ids).order("created_at", { ascending: false })
    : { data: [], error: null };
  const documents = (docsData ?? []) as PortalDocument[];

  const latestOf = (rootId: string) =>
    documents.filter((d) => d.id === rootId || d.version_of === rootId).sort((a, b) => b.version - a.version)[0];
  const latest = documents.filter((d) => !d.version_of).map((d) => latestOf(d.id));
  const pending = latest.filter((d) => d.status === "recu" || d.status === "verification").length;
  const refused = latest.filter((d) => d.status === "refuse").length;
  const options = dossiers.map(({ id, title, reference }) => ({ id, title, reference }));
  const openDossiers = dossiers.filter((d) => d.status !== "termine");

  return (
    <EspaceShell>
      {client && <PortalLive clientId={user.id} />}
      <PortalNav />

      <section className="mt-10">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#E9C9B0]">Espace documentaire sécurisé</p>
        <h1 className="mt-3 font-heading text-4xl font-medium tracking-tight text-white [text-shadow:0_2px_20px_rgba(0,0,0,0.5)] md:text-5xl">Mes documents</h1>
        <p className="mt-3 max-w-2xl text-[#F5ECDF]/80">
          Vos pièces sont conservées dans un espace privé : elles ne sont accessibles qu'à vous et à votre juriste, via des liens de téléchargement temporaires.
        </p>
        <div className="mt-5 flex flex-wrap gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1.5 text-[#F5ECDF]">
            <ShieldCheck size={13} /> Stockage privé et chiffré
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1.5 text-[#F5ECDF]">
            <Clock size={13} /> {pending} en cours de traitement
          </span>
          {refused > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7a1616] px-3 py-1.5 text-white">
              <AlertTriangle size={13} /> {refused} à corriger
            </span>
          )}
        </div>
      </section>

      {error || docsError ? (
        <div className="contact-panel mt-8 p-8 text-center text-sm text-ink-950/70">
          Vos documents n'ont pas pu être chargés. Actualisez la page dans un instant.
        </div>
      ) : dossiers.length === 0 ? (
        <div className="contact-panel mx-auto mt-8 flex max-w-xl flex-col items-center gap-3 p-10 text-center">
          <FolderLock size={26} className="text-[#400A16]" />
          <h2 className="font-heading text-xl font-semibold text-ink-950">Aucun dossier ouvert</h2>
          <p className="text-sm text-ink-950/65">Vous pourrez déposer vos documents dès que votre juriste aura ouvert votre premier dossier.</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.7fr]">
          <section className="contact-panel h-fit p-6 md:p-7">
            <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-ink-950">
              <Upload size={18} className="text-[#400A16]" /> Déposer des documents
            </h2>
            <p className="mb-5 mt-1 text-xs text-ink-950/60">Choisissez le dossier et la catégorie, puis ajoutez vos fichiers.</p>
            <DocumentUploader userId={user.id} dossiers={(openDossiers.length ? openDossiers : dossiers).map(({ id, title, reference }) => ({ id, title, reference }))} />
          </section>
          <section className="contact-panel min-w-0 p-6 md:p-7">
            <h2 className="mb-5 flex items-center gap-2 font-heading text-lg font-semibold text-ink-950">
              <FolderLock size={18} className="text-[#400A16]" /> Tous mes documents
            </h2>
            <DocumentLibrary userId={user.id} documents={documents} dossiers={options} />
          </section>
        </div>
      )}
    </EspaceShell>
  );
}
