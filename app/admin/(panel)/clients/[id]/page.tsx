import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Phone, Building2, Trash2, FolderPlus, ChevronRight, MessageSquare, FileText } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { dossierStatus } from "@/lib/espace";
import { SERVICE_NAMES } from "@/lib/service-names";
import { createDossier, updateClient, deleteClient } from "@/app/admin/clients-actions";
import SubmitButton from "@/components/admin/SubmitButton";
import ConfirmButton from "@/components/admin/ConfirmButton";
import ResendInviteForm from "@/components/admin/ResendInviteForm";

export default async function ClientPage({ params }: { params: { id: string } }) {
  const { supabase } = await requireAdmin();
  const { data: c } = await supabase.from("ec_clients").select("*").eq("id", params.id).single();
  if (!c) notFound();

  const { data: dossiers } = await supabase
    .from("ec_dossiers")
    .select("id, title, service_type, status, updated_at, ec_documents(id), ec_messages(id, sender_type, read_by_admin)")
    .eq("client_id", c.id)
    .order("updated_at", { ascending: false });

  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/admin/clients" className="inline-flex items-center gap-1.5 text-sm text-[#F3ECE2]/60 hover:text-white">
        <ArrowLeft size={15} /> Tous les clients
      </Link>

      <div className="mt-5">
        <h1 className="admin-title">{c.full_name}</h1>
        <p className="mt-1 text-sm text-[#F3ECE2]/55">
          Client depuis le {new Date(c.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Dossiers */}
        <section className="space-y-4">
          <div className="admin-card p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg text-white">Dossiers</h2>
              <span className="text-xs text-[#D7C9B8]/60">{dossiers?.length ?? 0} au total</span>
            </div>
            {!dossiers || dossiers.length === 0 ? (
              <p className="mt-4 text-sm text-[#F3ECE2]/55">Aucun dossier ouvert. Créez-en un ci-dessous : le client le verra dans son espace.</p>
            ) : (
              <ul className="mt-4 space-y-2">
                {dossiers.map((d) => {
                  const s = dossierStatus(d.status);
                  const unread = (d.ec_messages ?? []).filter((m: { sender_type: string; read_by_admin: boolean }) => m.sender_type === "client" && !m.read_by_admin).length;
                  return (
                    <li key={d.id}>
                      <Link href={`/admin/dossiers/${d.id}`} className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-black/10 px-4 py-3 transition-colors hover:bg-white/[0.06]">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-white">{d.title}</p>
                          <p className="truncate text-xs text-[#D7C9B8]/60">
                            {d.service_type || "Sans prestation"} · <FileText size={11} className="inline" /> {(d.ec_documents ?? []).length}
                          </p>
                        </div>
                        {unread > 0 && (
                          <span className="flex items-center gap-1 rounded-full bg-[#D7C9B8] px-2 py-0.5 text-[11px] font-semibold text-[#400A16]">
                            <MessageSquare size={11} /> {unread}
                          </span>
                        )}
                        <span className="admin-badge border-white/20 text-[#F3ECE2]/80">{s.label}</span>
                        <ChevronRight size={15} className="text-white/30 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <form action={createDossier} className="admin-card space-y-4 p-6">
            <input type="hidden" name="client_id" value={c.id} />
            <div className="flex items-center gap-3">
              <span className="admin-icon"><FolderPlus size={18} /></span>
              <h2 className="font-heading text-lg text-white">Ouvrir un dossier</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="title" className="admin-label">Titre *</label>
                <input id="title" name="title" required className="input-field" placeholder="Ex. : Transfert de siège" />
              </div>
              <div>
                <label htmlFor="service_type" className="admin-label">Prestation</label>
                <select id="service_type" name="service_type" className="input-field" defaultValue="">
                  <option value="" className="bg-brown-900">—</option>
                  {[...SERVICE_NAMES, "Autre"].map((s) => (
                    <option key={s} value={s} className="bg-brown-900">{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="description" className="admin-label">Description (visible par le client)</label>
              <textarea id="description" name="description" rows={3} className="input-field" placeholder="Ex. : Liste des pièces à fournir, prochaines étapes…" />
            </div>
            <div className="flex justify-end">
              <SubmitButton small>Créer le dossier</SubmitButton>
            </div>
          </form>
        </section>

        {/* Fiche client */}
        <aside className="space-y-4">
          <div className="admin-card space-y-3 p-6">
            <a href={`mailto:${c.email}`} className="flex items-center gap-3 break-all text-sm text-[#F3ECE2]/80 hover:text-white">
              <Mail size={16} className="shrink-0 text-[#D7C9B8]" /> {c.email}
            </a>
            {c.phone && (
              <a href={`tel:${c.phone}`} className="flex items-center gap-3 text-sm text-[#F3ECE2]/80 hover:text-white">
                <Phone size={16} className="text-[#D7C9B8]" /> {c.phone}
              </a>
            )}
            {c.company && (
              <p className="flex items-center gap-3 text-sm text-[#F3ECE2]/80">
                <Building2 size={16} className="text-[#D7C9B8]" /> {c.company}
              </p>
            )}
          </div>

          <div className="admin-card p-6">
            <h2 className="font-heading text-base text-white">Accès du client</h2>
            <p className="mb-4 mt-1 text-xs text-[#D7C9B8]/60">
              Le client choisit lui-même son mot de passe : vous ne le connaissez jamais. S'il n'a pas reçu l'email ou a oublié son mot de passe, renvoyez-lui le lien.
            </p>
            <ResendInviteForm clientId={c.id} />
          </div>

          <form action={updateClient} className="admin-card space-y-4 p-6">
            <input type="hidden" name="id" value={c.id} />
            <h2 className="font-heading text-base text-white">Modifier la fiche</h2>
            <div>
              <label className="admin-label" htmlFor="full_name">Nom complet</label>
              <input id="full_name" name="full_name" defaultValue={c.full_name} className="input-field" />
            </div>
            <div>
              <label className="admin-label" htmlFor="company">Société</label>
              <input id="company" name="company" defaultValue={c.company ?? ""} className="input-field" />
            </div>
            <div>
              <label className="admin-label" htmlFor="phone">Téléphone</label>
              <input id="phone" name="phone" defaultValue={c.phone ?? ""} className="input-field" />
            </div>
            <div>
              <label className="admin-label" htmlFor="notes">Notes internes (invisibles pour le client)</label>
              <textarea id="notes" name="notes" rows={3} defaultValue={c.notes ?? ""} className="input-field" />
            </div>
            <div className="flex justify-end">
              <SubmitButton small>Enregistrer</SubmitButton>
            </div>
          </form>

          <form action={deleteClient} className="flex justify-end">
            <input type="hidden" name="id" value={c.id} />
            <ConfirmButton message="Supprimer ce client, son compte de connexion, tous ses dossiers, documents et messages ? Cette action est irréversible.">
              <Trash2 size={15} /> Supprimer le client
            </ConfirmButton>
          </form>
        </aside>
      </div>
    </div>
  );
}
