import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Phone, Building2, Trash2, MessageCircle } from "lucide-react";
import { requireAdmin, REQUEST_STATUSES } from "@/lib/admin";
import { updateRequest, deleteRequest } from "@/app/admin/actions";
import SubmitButton from "@/components/admin/SubmitButton";
import ConfirmButton from "@/components/admin/ConfirmButton";

export default async function DemandePage({ params }: { params: { id: string } }) {
  const { supabase } = await requireAdmin();
  const { data: r } = await supabase.from("quote_requests").select("*").eq("id", params.id).single();
  if (!r) notFound();

  const date = new Date(r.created_at).toLocaleDateString("fr-FR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
  const phoneDigits = (r.phone ?? "").replace(/[^\d+]/g, "");
  const whatsapp = phoneDigits.replace(/^\+/, "").replace(/^0/, "33");

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/admin/demandes" className="inline-flex items-center gap-1.5 text-sm text-beige-100/60 hover:text-gold-400">
        <ArrowLeft size={15} /> Toutes les demandes
      </Link>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="admin-title">{r.full_name}</h1>
          <p className="mt-1 text-sm text-beige-100/50">Reçue le {date}</p>
        </div>
        <form action={updateRequest} className="flex items-center gap-2">
          <input type="hidden" name="id" value={r.id} />
          <select name="status" defaultValue={r.status ?? "new"} className="input-field w-auto py-2">
            {REQUEST_STATUSES.map((s) => (
              <option key={s.value} value={s.value} className="bg-brown-900">{s.label}</option>
            ))}
          </select>
          <SubmitButton small>Mettre à jour</SubmitButton>
        </form>
      </div>

      <div className="admin-card mt-6 grid gap-4 p-6 sm:grid-cols-2">
        <a href={`mailto:${r.email}?subject=${encodeURIComponent("Votre demande — LegalLeader")}`} className="flex items-center gap-3 text-sm text-beige-100/75 hover:text-gold-400">
          <Mail size={17} className="text-gold-500" /> {r.email}
        </a>
        {r.phone && (
          <a href={`tel:${phoneDigits}`} className="flex items-center gap-3 text-sm text-beige-100/75 hover:text-gold-400">
            <Phone size={17} className="text-gold-500" /> {r.phone}
          </a>
        )}
        {r.company && (
          <p className="flex items-center gap-3 text-sm text-beige-100/75">
            <Building2 size={17} className="text-gold-500" /> {r.company}
          </p>
        )}
        <p className="text-sm text-beige-100/75">
          <span className="text-beige-100/45">Service : </span>
          {r.service_interest || "Demande générale"}
        </p>
      </div>

      <div className="admin-card mt-4 p-6">
        <p className="admin-label">Message</p>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-beige-100/80">{r.message}</p>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <a href={`mailto:${r.email}?subject=${encodeURIComponent("Votre demande — LegalLeader")}`} className="btn-primary">
          <Mail size={16} /> Répondre par email
        </a>
        {r.phone && (
          <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="btn-secondary">
            <MessageCircle size={16} /> WhatsApp
          </a>
        )}
      </div>

      <form action={updateRequest} className="admin-card mt-6 p-6">
        <input type="hidden" name="id" value={r.id} />
        <label htmlFor="notes" className="admin-label">Notes internes (visibles uniquement par vous)</label>
        <textarea id="notes" name="notes" rows={4} defaultValue={r.notes ?? ""} className="input-field" placeholder="Ex. : rappelée le 2 décembre, devis envoyé…" />
        <div className="mt-3 flex justify-end">
          <SubmitButton small>Enregistrer la note</SubmitButton>
        </div>
      </form>

      <form action={deleteRequest} className="mt-8 flex justify-end">
        <input type="hidden" name="id" value={r.id} />
        <ConfirmButton message="Supprimer définitivement cette demande ? Cette action est irréversible.">
          <Trash2 size={15} /> Supprimer la demande
        </ConfirmButton>
      </form>
    </div>
  );
}
