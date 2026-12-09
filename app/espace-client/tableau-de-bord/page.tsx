import Link from "next/link";
import {
  FolderOpen,
  FolderCheck,
  FileUp,
  CalendarClock,
  ArrowUpRight,
  CalendarDays,
  MapPin,
  Activity,
  ListChecks,
  ShieldCheck,
  AlertTriangle,
  UserX,
} from "lucide-react";
import CountUp from "@/components/admin/CountUp";
import EspaceShell from "@/components/EspaceShell";
import PortalNav from "@/components/portail/PortalNav";
import PortalLive from "@/components/portail/PortalLive";
import ProgressBar from "@/components/portail/ProgressBar";
import RequestItem from "@/components/portail/RequestItem";
import NotificationsPanel from "@/components/portail/NotificationsPanel";
import { activityIcon, timeAgo } from "@/components/portail/activity";
import { dossierProgress, dossierStatus, formatDate } from "@/lib/espace";
import {
  DOSSIER_COLS,
  REQUEST_COLS,
  firstName,
  isUrgent,
  requireClient,
  type PortalActivity,
  type PortalDossier,
  type PortalEvent,
  type PortalRequest,
} from "@/lib/portal";

export const dynamic = "force-dynamic";

const STATUS_TONES: Record<string, string> = {
  nouveau: "bg-[#400A16] text-[#F3ECE2]",
  en_cours: "bg-[#F3ECE2] text-[#400A16] border border-[#400A16]/25",
  en_attente: "bg-[#E9C9B0] text-[#5a1222]",
  termine: "bg-[#d6e2cc] text-[#24401f]",
};

function greeting() {
  const h = Number(new Date().toLocaleString("fr-FR", { hour: "2-digit", hour12: false, timeZone: "Europe/Paris" }));
  return h >= 18 || h < 5 ? "Bonsoir" : "Bonjour";
}

export default async function TableauDeBordPage() {
  const { supabase, user, client, error: clientError } = await requireClient();

  if (clientError) return <PortalError />;
  if (!client) return <NotAClient email={user.email ?? ""} />;

  const { data: dossiersData, error: dErr } = await supabase
    .from("ec_dossiers")
    .select(DOSSIER_COLS)
    .eq("client_id", user.id)
    .order("updated_at", { ascending: false });
  if (dErr) return <PortalError />;

  const dossiers = (dossiersData ?? []) as PortalDossier[];
  const ids = dossiers.map((d) => d.id);
  const nowIso = new Date().toISOString();

  const [reqRes, evRes, actRes, notifRes] = await Promise.all([
    ids.length
      ? supabase.from("ec_requests").select(REQUEST_COLS).in("dossier_id", ids).eq("status", "a_faire").order("created_at", { ascending: false })
      : Promise.resolve({ data: [] as PortalRequest[], error: null }),
    supabase.from("ec_events").select("id, dossier_id, kind, title, starts_at, location, notes").eq("client_id", user.id).gte("starts_at", nowIso).order("starts_at").limit(20),
    supabase.from("ec_activity").select("id, dossier_id, kind, actor, title, detail, created_at").eq("client_id", user.id).order("created_at", { ascending: false }).limit(10),
    supabase.from("ec_activity").select("id, dossier_id, kind, actor, title, detail, created_at").eq("client_id", user.id).eq("actor", "cabinet").order("created_at", { ascending: false }).limit(8),
  ]);

  const requests = ((reqRes.data ?? []) as PortalRequest[]).sort(
    (a, b) => Number(isUrgent(b)) - Number(isUrgent(a)) || (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999")
  );
  const events = (evRes.data ?? []) as PortalEvent[];
  const activity = (actRes.data ?? []) as PortalActivity[];
  const notifications = (notifRes.data ?? []) as PortalActivity[];
  const partialError = !!(reqRes.error || evRes.error || actRes.error || notifRes.error);

  const enCours = dossiers.filter((d) => d.status !== "termine").length;
  const termines = dossiers.filter((d) => d.status === "termine").length;
  const docsATransmettre = requests.filter((r) => r.kind === "document").length;

  // prochaines échéances : échéances fixées par le cabinet + dates limite des actions demandées
  const today = new Date().toISOString().slice(0, 10);
  const deadlines = [
    ...events.filter((e) => e.kind === "echeance").map((e) => ({ date: e.starts_at, title: e.title })),
    ...requests.filter((r) => r.due_date && r.due_date >= today).map((r) => ({ date: r.due_date + "T12:00:00", title: r.title })),
  ].sort((a, b) => a.date.localeCompare(b.date));
  const rdvs = events.filter((e) => e.kind === "rdv");
  const urgentCount = requests.filter(isUrgent).length;
  const dossierById = new Map(dossiers.map((d) => [d.id, d]));
  const name = firstName(client.full_name, client.email);

  const kpis = [
    { label: "Dossiers en cours", value: enCours, icon: FolderOpen, hint: "suivis par votre juriste" },
    { label: "Dossiers terminés", value: termines, icon: FolderCheck, hint: "clôturés" },
    { label: "Documents à transmettre", value: docsATransmettre, icon: FileUp, hint: docsATransmettre ? "demandés par le cabinet" : "rien en attente" },
    {
      label: "Prochaines échéances",
      value: deadlines.length,
      icon: CalendarClock,
      hint: deadlines[0] ? `prochaine : ${formatDate(deadlines[0].date)}` : "aucune à venir",
    },
  ];

  return (
    <EspaceShell>
      <PortalLive clientId={user.id} />
      <PortalNav />

      {/* 1. Bienvenue */}
      <section className="mt-10">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#E9C9B0]">
          {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" })}
        </p>
        <h1 className="mt-3 font-heading text-4xl font-medium tracking-tight text-white [text-shadow:0_2px_20px_rgba(0,0,0,0.5)] md:text-5xl">
          {greeting()} {name}
        </h1>
        <p className="mt-3 max-w-2xl text-[#F5ECDF]/80">
          {requests.length > 0
            ? `Vous avez ${requests.length} action${requests.length > 1 ? "s" : ""} à effectuer${urgentCount ? `, dont ${urgentCount} urgente${urgentCount > 1 ? "s" : ""}` : ""}.`
            : dossiers.length > 0
              ? "Tout est à jour : aucune action n'est attendue de votre part pour le moment."
              : "Bienvenue dans votre espace client LegalLeader."}
        </p>
        {partialError && (
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-black/30 px-4 py-2 text-xs text-[#F5ECDF]">
            <AlertTriangle size={13} /> Certaines informations n'ont pas pu être chargées. Actualisez la page dans un instant.
          </p>
        )}
      </section>

      {/* 2. Récapitulatif */}
      <section className="mt-8 grid grid-cols-2 gap-3 md:gap-5 xl:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="contact-panel p-5 md:p-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#400A16] text-[#F3ECE2] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
              <k.icon size={18} />
            </span>
            <p className="mt-4 font-heading text-4xl font-semibold leading-none text-[#400A16] md:text-5xl">
              <CountUp value={k.value} />
            </p>
            <p className="mt-2 text-sm font-semibold text-ink-950">{k.label}</p>
            <p className="mt-0.5 text-xs text-ink-950/55">{k.hint}</p>
          </div>
        ))}
      </section>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0 space-y-6">
          {/* 3. Mes dossiers */}
          <section className="contact-panel p-6 md:p-7">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-heading text-xl font-semibold text-ink-950">Mes dossiers</h2>
              <span className="text-xs text-ink-950/55">{dossiers.length} au total</span>
            </div>
            {dossiers.length === 0 ? (
              <div className="mt-5 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[#400A16]/20 px-6 py-10 text-center">
                <FolderOpen size={26} className="text-[#400A16]/60" />
                <p className="font-heading text-base font-semibold text-ink-950">Aucun dossier pour le moment</p>
                <p className="max-w-sm text-sm text-ink-950/60">Vos dossiers apparaîtront ici dès que votre juriste les aura ouverts.</p>
              </div>
            ) : (
              <ul className="mt-5 grid gap-4 md:grid-cols-2">
                {dossiers.map((d) => {
                  const s = dossierStatus(d.status);
                  return (
                    <li
                      key={d.id}
                      className="flex flex-col rounded-2xl border border-[#400A16]/12 bg-[#FAF6F0]/80 p-5 shadow-[0_1px_0_rgba(255,255,255,0.7)_inset,0_10px_24px_-16px_rgba(35,15,8,0.5)]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-mono text-[11px] font-semibold tracking-wider text-[#400A16]/70">{d.reference ?? "—"}</span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_TONES[d.status] ?? STATUS_TONES.nouveau}`}>{s.label}</span>
                      </div>
                      <h3 className="mt-2 font-heading text-lg font-semibold leading-snug text-ink-950">{d.title}</h3>
                      <p className="mt-1 text-xs text-ink-950/60">
                        {d.service_type || "Prestation juridique"} · ouvert le {formatDate(d.created_at)}
                      </p>
                      <div className="mt-4">
                        <ProgressBar value={dossierProgress(d.status, d.progress)} />
                      </div>
                      <Link
                        href={`/espace-client/tableau-de-bord/${d.id}`}
                        className="mt-5 inline-flex items-center justify-center gap-1.5 self-start rounded-full bg-[#400A16] px-5 py-2.5 text-xs font-medium text-[#F5ECDF] shadow-[0_8px_20px_-10px_rgba(64,10,22,0.7)] transition-colors hover:bg-[#230F08]"
                      >
                        Accéder au dossier <ArrowUpRight size={14} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* 4. Mes actions à effectuer */}
          <section className="contact-panel p-6 md:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-heading text-xl font-semibold text-ink-950">
                <ListChecks size={20} className="text-[#400A16]" /> Mes actions à effectuer
              </h2>
              {urgentCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#7a1616] px-3 py-1 text-[11px] font-semibold text-white">
                  <AlertTriangle size={12} /> {urgentCount} urgente{urgentCount > 1 ? "s" : ""}
                </span>
              )}
            </div>
            {requests.length === 0 ? (
              <div className="mt-5 flex items-center gap-3 rounded-2xl bg-[#d6e2cc]/50 px-5 py-4 text-sm text-[#24401f]">
                <ShieldCheck size={18} className="shrink-0" /> Aucune action en attente : votre juriste vous préviendra ici si elle a besoin de vous.
              </div>
            ) : (
              <ul className="mt-5 space-y-3">
                {requests.map((r) => (
                  <RequestItem key={r.id} request={r} userId={user.id} dossier={dossierById.get(r.dossier_id)} showDossier />
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="min-w-0 space-y-6">
          {/* 7. Notifications */}
          <NotificationsPanel items={notifications} seenAt={client.notifications_seen_at} />

          {/* 6. Prochains rendez-vous */}
          <section className="contact-panel p-6">
            <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-ink-950">
              <CalendarDays size={18} className="text-[#400A16]" /> Mes prochains rendez-vous
            </h2>
            {rdvs.length === 0 ? (
              <p className="mt-4 text-sm text-ink-950/60">Aucun rendez-vous planifié.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {rdvs.slice(0, 5).map((e) => {
                  const dt = new Date(e.starts_at);
                  return (
                    <li key={e.id} className="flex gap-4 rounded-2xl border border-[#400A16]/12 bg-[#FAF6F0]/80 p-4">
                      <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-[#400A16] py-2 text-[#F3ECE2]">
                        <span className="text-[10px] uppercase tracking-wide">{dt.toLocaleDateString("fr-FR", { month: "short", timeZone: "Europe/Paris" })}</span>
                        <span className="font-heading text-xl font-semibold leading-none">{dt.toLocaleDateString("fr-FR", { day: "numeric", timeZone: "Europe/Paris" })}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-ink-950">{e.title}</p>
                        <p className="text-xs text-ink-950/60">
                          {dt.toLocaleDateString("fr-FR", { weekday: "long", timeZone: "Europe/Paris" })} à{" "}
                          {dt.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" })}
                        </p>
                        {e.location && (
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-950/60">
                            <MapPin size={11} /> {e.location}
                          </p>
                        )}
                        {e.notes && <p className="mt-1 text-xs text-ink-950/70">{e.notes}</p>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            {deadlines.length > 0 && (
              <div className="mt-5 border-t border-[#400A16]/12 pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#400A16]/75">Échéances à venir</p>
                <ul className="mt-2 space-y-1.5">
                  {deadlines.slice(0, 5).map((d, i) => (
                    <li key={i} className="flex items-center justify-between gap-3 text-sm">
                      <span className="truncate text-ink-950/80">{d.title}</span>
                      <span className="shrink-0 text-xs font-semibold text-[#400A16]">{formatDate(d.date)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* 5. Activité récente */}
          <section className="contact-panel p-6">
            <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-ink-950">
              <Activity size={18} className="text-[#400A16]" /> Activité récente
            </h2>
            {activity.length === 0 ? (
              <p className="mt-4 text-sm text-ink-950/60">Aucune activité pour le moment.</p>
            ) : (
              <ol className="relative mt-5 space-y-4 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-[#400A16]/15">
                {activity.map((a) => {
                  const Icon = activityIcon(a.kind);
                  const dos = a.dossier_id ? dossierById.get(a.dossier_id) : undefined;
                  return (
                    <li key={a.id} className="relative flex gap-3">
                      <span
                        className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                          a.actor === "cabinet" ? "bg-[#400A16] text-[#F3ECE2]" : "bg-[#F3ECE2] text-[#400A16] ring-1 ring-[#400A16]/20"
                        }`}
                      >
                        <Icon size={14} />
                      </span>
                      <div className="min-w-0 pt-0.5">
                        <p className="text-sm text-ink-950">{a.title}</p>
                        {a.detail && <p className="line-clamp-2 text-xs text-ink-950/60">{a.detail}</p>}
                        <p className="mt-0.5 text-[11px] text-ink-950/45">
                          {timeAgo(a.created_at)}
                          {dos ? ` · ${dos.reference ?? dos.title}` : ""}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        </div>
      </div>
    </EspaceShell>
  );
}

function PortalError() {
  return (
    <EspaceShell>
      <PortalNav />
      <div className="contact-panel mx-auto mt-12 flex max-w-xl flex-col items-center gap-3 p-10 text-center">
        <AlertTriangle size={26} className="text-[#7a1616]" />
        <h1 className="font-heading text-xl font-semibold text-ink-950">Votre espace est momentanément indisponible</h1>
        <p className="text-sm text-ink-950/65">Actualisez la page dans quelques instants. Si le problème persiste, contactez votre juriste.</p>
      </div>
    </EspaceShell>
  );
}

function NotAClient({ email }: { email: string }) {
  return (
    <EspaceShell>
      <PortalNav />
      <div className="contact-panel mx-auto mt-12 flex max-w-xl flex-col items-center gap-3 p-10 text-center">
        <UserX size={26} className="text-[#400A16]" />
        <h1 className="font-heading text-xl font-semibold text-ink-950">Aucun espace client associé</h1>
        <p className="text-sm text-ink-950/65">
          Le compte {email} n'est rattaché à aucun dossier client. Si vous êtes client LegalLeader, contactez votre juriste pour recevoir votre invitation.
        </p>
      </div>
    </EspaceShell>
  );
}
