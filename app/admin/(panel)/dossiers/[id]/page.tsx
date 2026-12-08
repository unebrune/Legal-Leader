import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, Download, Trash2, Send, Building, User } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { DOSSIER_STATUSES } from "@/lib/espace";
import { SERVICE_NAMES } from "@/lib/service-names";
import { updateDossier, deleteDossier, sendCabinetMessage, deleteDocument } from "@/app/admin/clients-actions";
import SubmitButton from "@/components/admin/SubmitButton";
import ConfirmButton from "@/components/admin/ConfirmButton";
import CabinetUpload from "@/components/admin/CabinetUpload";
import LiveRefresh from "@/components/admin/LiveRefresh";

function when(iso: string) {
  return new Date(iso).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
}

export default async function AdminDossierPage({ params }: { params: { id: string } }) {
  const { supabase } = await requireAdmin();
  const { data: d } = await supabase.from("ec_dossiers").select("*, ec_clients(id, full_name, email)").eq("id", params.id).single();
  if (!d) notFound();
  const client = d.ec_clients as { id: string; full_name: string; email: string };

  const [{ data: documents }, { data: messages }] = await Promise.all([
    supabase.from("ec_documents").select("*").eq("dossier_id", d.id).order("created_at", { ascending: false }),
    supabase.from("ec_messages").select("*").eq("dossier_id", d.id).order("created_at", { ascending: true }),
  ]);

  // marquer les messages du client comme lus
  if ((messages ?? []).some((m) => m.sender_type === "client" && !m.read_by_admin)) {
    await supabase.from("ec_messages").update({ read_by_admin: true }).eq("dossier_id", d.id).eq("sender_type", "client").eq("read_by_admin", false);
  }

  const paths = (documents ?? []).map((doc) => doc.storage_path);
  const { data: signed } = paths.length
    ? await supabase.storage.from("client-documents").createSignedUrls(paths, 3600)
    : { data: [] as { path: string | null; signedUrl: string }[] };
  const urlFor = (p: string) => signed?.find((s) => s.path === p)?.signedUrl ?? undefined;

  return (
    <div className="mx-auto max-w-6xl">
      <LiveRefresh dossierId={d.id} />
      <Link href={`/admin/clients/${client.id}`} className="inline-flex items-center gap-1.5 text-sm text-[#F3ECE2]/60 hover:text-white">
        <ArrowLeft size={15} /> {client.full_name}
      </Link>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="admin-title">{d.title}</h1>
          <p className="mt-1 text-sm text-[#F3ECE2]/55">{d.service_type || "Sans prestation"} · ouvert le {new Date(d.created_at).toLocaleDateString("fr-FR")}</p>
        </div>
        <form action={updateDossier} className="flex items-center gap-2">
          <input type="hidden" name="id" value={d.id} />
          <select name="status" defaultValue={d.status} className="input-field w-auto py-2">
            {DOSSIER_STATUSES.map((s) => (
              <option key={s.value} value={s.value} className="bg-brown-900">{s.label}</option>
            ))}
          </select>
          <SubmitButton small>Mettre à jour</SubmitButton>
        </form>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        {/* Messagerie */}
        <section className="admin-card flex flex-col p-6">
          <h2 className="font-heading text-lg text-white">Messages</h2>
          <div className="mt-4 flex max-h-[520px] min-h-[240px] flex-1 flex-col gap-3 overflow-y-auto pr-1">
            {(messages ?? []).length === 0 && <p className="text-sm text-[#F3ECE2]/55">Aucun message. Écrivez le premier ci-dessous.</p>}
            {(messages ?? []).map((m) => {
              const mine = m.sender_type === "cabinet";
              return (
                <div key={m.id} className={`max-w-[85%] ${mine ? "self-end" : "self-start"}`}>
                  <div
                    className={`whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      mine ? "rounded-br-md bg-[#D7C9B8] text-[#230F08]" : "rounded-bl-md border border-white/10 bg-white/[0.07] text-[#F3ECE2]"
                    }`}
                  >
                    {m.content}
                  </div>
                  <p className={`mt-1 flex items-center gap-1 text-[10px] text-[#D7C9B8]/55 ${mine ? "justify-end" : ""}`}>
                    {mine ? <Building size={10} /> : <User size={10} />} {mine ? "Vous" : client.full_name} · {when(m.created_at)}
                  </p>
                </div>
              );
            })}
          </div>
          <form action={sendCabinetMessage} className="mt-4 flex items-end gap-2 border-t border-white/10 pt-4">
            <input type="hidden" name="dossier_id" value={d.id} />
            <textarea name="content" required rows={2} placeholder={`Répondre à ${client.full_name}…`} className="input-field flex-1 resize-none" />
            <SubmitButton small><Send size={14} /> Envoyer</SubmitButton>
          </form>
        </section>

        <div className="space-y-6">
          {/* Documents */}
          <section className="admin-card p-6">
            <h2 className="font-heading text-lg text-white">Documents</h2>
            <div className="mt-4"><CabinetUpload clientId={client.id} dossierId={d.id} /></div>
            <ul className="mt-4 space-y-2">
              {(documents ?? []).length === 0 && <p className="text-sm text-[#F3ECE2]/55">Aucun document pour l'instant.</p>}
              {(documents ?? []).map((doc) => (
                <li key={doc.id} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/10 px-3 py-2.5">
                  <FileText size={16} className="shrink-0 text-[#D7C9B8]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-white">{doc.file_name}</p>
                    <p className="text-[11px] text-[#D7C9B8]/55">{doc.uploaded_by === "cabinet" ? "Envoyé par vous" : "Envoyé par le client"} · {when(doc.created_at)}</p>
                  </div>
                  {urlFor(doc.storage_path) && (
                    <a href={urlFor(doc.storage_path)} target="_blank" rel="noreferrer" className="admin-icon-btn" aria-label="Télécharger">
                      <Download size={14} />
                    </a>
                  )}
                  <form action={deleteDocument}>
                    <input type="hidden" name="id" value={doc.id} />
                    <input type="hidden" name="dossier_id" value={d.id} />
                    <button type="submit" className="admin-icon-btn hover:!border-red-400/40 hover:!text-red-200" aria-label="Supprimer">
                      <Trash2 size={14} />
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          </section>

          {/* Infos dossier */}
          <form action={updateDossier} className="admin-card space-y-4 p-6">
            <input type="hidden" name="id" value={d.id} />
            <h2 className="font-heading text-lg text-white">Informations du dossier</h2>
            <div>
              <label className="admin-label" htmlFor="title">Titre</label>
              <input id="title" name="title" defaultValue={d.title} className="input-field" />
            </div>
            <div>
              <label className="admin-label" htmlFor="service_type">Prestation</label>
              <select id="service_type" name="service_type" defaultValue={d.service_type ?? ""} className="input-field">
                <option value="" className="bg-brown-900">—</option>
                {[...SERVICE_NAMES, "Autre"].map((s) => (
                  <option key={s} value={s} className="bg-brown-900">{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="admin-label" htmlFor="description">Description (visible par le client)</label>
              <textarea id="description" name="description" rows={4} defaultValue={d.description ?? ""} className="input-field" />
            </div>
            <div className="flex justify-end"><SubmitButton small>Enregistrer</SubmitButton></div>
          </form>

          <form action={deleteDossier} className="flex justify-end">
            <input type="hidden" name="id" value={d.id} />
            <input type="hidden" name="client_id" value={client.id} />
            <ConfirmButton message="Supprimer ce dossier, ses documents et ses messages ? Cette action est irréversible.">
              <Trash2 size={15} /> Supprimer le dossier
            </ConfirmButton>
          </form>
        </div>
      </div>
    </div>
  );
}
