import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CalendarDays, ListChecks, FolderLock, Upload, Activity, MapPin } from "lucide-react";
import { dossierProgress, dossierStatus, formatDate } from "@/lib/espace";
import {
  DOCUMENT_COLS,
  DOSSIER_COLS,
  REQUEST_COLS,
  requireClient,
  isUrgent,
  type PortalActivity,
  type PortalDocument,
  type PortalDossier,
  type PortalEvent,
  type PortalRequest,
} from "@/lib/portal";
import MessagesPanel from "@/components/MessagesPanel";
import EspaceShell from "@/components/EspaceShell";
import PortalNav from "@/components/portail/PortalNav";
import PortalLive from "@/components/portail/PortalLive";
import ProgressBar from "@/components/portail/ProgressBar";
import RequestItem from "@/components/portail/RequestItem";
import DocumentLibrary from "@/components/portail/DocumentLibrary";
import DocumentUploader from "@/components/portail/DocumentUploader";
import { activityIcon, timeAgo } from "@/components/portail/activity";

export const dynamic = "force-dynamic";

export default async function DossierDetailPage({ params }: { params: { id: string } }) {
  const { supabase, user } = await requireClient();

  // le dossier doit appartenir au client connecté (double contrôle : filtre + RLS)
  const { data: dossierData } = await supabase.from("ec_dossiers").select(DOSSIER_COLS).eq("id", params.id).eq("client_id", user.id).maybeSingle();
  if (!dossierData) notFound();
  const dossier = dossierData as PortalDossier;

  const [docsRes, msgRes, reqRes, evRes, actRes] = await Promise.all([
    supabase.from("ec_documents").select(DOCUMENT_COLS).eq("dossier_id", dossier.id).order("created_at", { ascending: false }),
    supabase.from("ec_messages").select("id, content, sender_type, created_at").eq("dossier_id", dossier.id).order("created_at", { ascending: true }),
    supabase.from("ec_requests").select(REQUEST_COLS).eq("dossier_id", dossier.id).order("created_at", { ascending: false }),
    supabase.from("ec_events").select("id, dossier_id, kind, title, starts_at, location, notes").eq("client_id", user.id).eq("dossier_id", dossier.id).gte("starts_at", new Date().toISOString()).order("starts_at"),
    supabase.from("ec_activity").select("id, dossier_id, kind, actor, title, detail, created_at").eq("client_id", user.id).eq("dossier_id", dossier.id).order("created_at", { ascending: false }).limit(15),
  ]);

  // messages du cabinet désormais lus
  await supabase.from("ec_messages").update({ read_by_client: true }).eq("dossier_id", dossier.id).eq("sender_type", "cabinet").eq("read_by_client", false);

  const documents = (docsRes.data ?? []) as PortalDocument[];
  const requests = (reqRes.data ?? []) as PortalRequest[];
  const openRequests = requests.filter((r) => r.status === "a_faire").sort((a, b) => Number(isUrgent(b)) - Number(isUrgent(a)));
  const doneRequests = requests.filter((r) => r.status !== "a_faire").slice(0, 5);
  const events = (evRes.data ?? []) as PortalEvent[];
  const activity = (actRes.data ?? []) as PortalActivity[];
  const s = dossierStatus(dossier.status);
  const progress = dossierProgress(dossier.status, dossier.progress);
  const dossierOption = { id: dossier.id, title: dossier.title, reference: dossier.reference };

  return (
    <EspaceShell>
      <PortalLive clientId={user.id} />
      <PortalNav />

      <div className="mt-8">
        <Link
          href="/espace-client/tableau-de-bord"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/20 px-4 py-2 text-sm text-[#F5ECDF]/85 backdrop-blur-sm transition-colors hover:bg-black/35 hover:text-white"
        >
          <ArrowLeft size={15} /> Retour au tableau de bord
        </Link>

        {/* En-tête du dossier */}
        <div className="contact-panel mt-6 p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="font-mono text-xs font-semibold tracking-wider text-[#400A16]/70">{dossier.reference}</p>
              <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight text-ink-950 md:text-4xl">{dossier.title}</h1>
              <p className="mt-2 text-sm text-ink-950/60">
                {dossier.service_type || "Prestation juridique"} · ouvert le {formatDate(dossier.created_at)}
              </p>
            </div>
            <span className="rounded-full bg-[#400A16] px-4 py-1.5 text-xs font-semibold text-[#F3ECE2]">{s.label}</span>
          </div>
          <div className="mt-6 max-w-xl">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#400A16]/75">Avancement du dossier</p>
            <ProgressBar value={progress} />
          </div>
          {dossier.description && (
            <div className="mt-6 rounded-2xl bg-[#F3ECE2]/80 p-5">
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#400A16]/80">Le mot de votre juriste</p>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-950/80">{dossier.description}</p>
            </div>
          )}
        </div>

        {/* Actions demandées */}
        {(openRequests.length > 0 || doneRequests.length > 0) && (
          <section id="actions" className="contact-panel mt-6 p-6 md:p-7">
            <h2 className="flex items-center gap-2 font-heading text-xl font-semibold text-ink-950">
              <ListChecks size={20} className="text-[#400A16]" /> Actions demandées par votre juriste
            </h2>
            {openRequests.length === 0 ? (
              <p className="mt-4 text-sm text-ink-950/60">Toutes les actions ont été traitées.</p>
            ) : (
              <ul className="mt-5 space-y-3">
                {openRequests.map((r) => (
                  <RequestItem key={r.id} request={r} userId={user.id} dossier={dossierOption} />
                ))}
              </ul>
            )}
            {doneRequests.length > 0 && (
              <details className="mt-5">
                <summary className="cursor-pointer text-xs font-semibold text-[#400A16]">Actions déjà traitées ({doneRequests.length})</summary>
                <ul className="mt-3 space-y-3">
                  {doneRequests.map((r) => (
                    <RequestItem key={r.id} request={r} userId={user.id} dossier={dossierOption} />
                  ))}
                </ul>
              </details>
            )}
          </section>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
          {/* Documents du dossier */}
          <section className="contact-panel min-w-0 p-6 md:p-7">
            <h2 className="flex items-center gap-2 font-heading text-xl font-semibold text-ink-950">
              <FolderLock size={20} className="text-[#400A16]" /> Documents du dossier
            </h2>
            <details className="group mt-5 rounded-2xl border border-[#400A16]/12 bg-[#FAF6F0]/60 p-4">
              <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-[#400A16]">
                <Upload size={15} /> Déposer un document
              </summary>
              <div className="mt-4">
                <DocumentUploader userId={user.id} dossiers={[dossierOption]} dossierId={dossier.id} />
              </div>
            </details>
            <div className="mt-5">
              <DocumentLibrary userId={user.id} documents={documents} dossiers={[dossierOption]} fixedDossierId={dossier.id} />
            </div>
          </section>

          <div className="min-w-0 space-y-6">
            <MessagesPanel dossierId={dossier.id} userId={user.id} initialMessages={msgRes.data ?? []} />

            {events.length > 0 && (
              <section className="contact-panel p-6">
                <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-ink-950">
                  <CalendarDays size={18} className="text-[#400A16]" /> Rendez-vous et échéances
                </h2>
                <ul className="mt-4 space-y-2">
                  {events.map((e) => (
                    <li key={e.id} className="rounded-xl bg-[#FAF6F0]/80 px-4 py-3 text-sm">
                      <p className="font-medium text-ink-950">
                        {e.kind === "rdv" ? "Rendez-vous" : "Échéance"} · {e.title}
                      </p>
                      <p className="text-xs text-ink-950/60">
                        {formatDate(e.starts_at, true)}
                        {e.location ? (
                          <>
                            {" "}
                            · <MapPin size={10} className="inline" /> {e.location}
                          </>
                        ) : null}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="contact-panel p-6">
              <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-ink-950">
                <Activity size={18} className="text-[#400A16]" /> Historique du dossier
              </h2>
              {activity.length === 0 ? (
                <p className="mt-4 text-sm text-ink-950/60">Aucune activité pour le moment.</p>
              ) : (
                <ol className="mt-4 space-y-3">
                  {activity.map((a) => {
                    const Icon = activityIcon(a.kind);
                    return (
                      <li key={a.id} className="flex gap-3">
                        <Icon size={15} className="mt-0.5 shrink-0 text-[#400A16]" />
                        <div className="min-w-0">
                          <p className="text-sm text-ink-950">{a.title}</p>
                          {a.detail && <p className="line-clamp-2 text-xs text-ink-950/60">{a.detail}</p>}
                          <p className="text-[11px] text-ink-950/45">{timeAgo(a.created_at)}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          </div>
        </div>
      </div>
    </EspaceShell>
  );
}
