"use client";

import Link from "next/link";
import { useFormState } from "react-dom";
import { createClientAccount, type ClientResult } from "@/app/admin/clients-actions";
import SubmitButton from "./SubmitButton";
import InvitationCard from "./InvitationCard";

export default function CreateClientForm({ services }: { services: string[] }) {
  const [state, action] = useFormState<ClientResult | null, FormData>(createClientAccount, null);

  if (state?.ok && state.email) {
    return (
      <div className="space-y-5">
        <p className="admin-success">Le compte de {state.fullName} est créé.</p>
        <InvitationCard fullName={state.fullName ?? ""} email={state.email} sent={!!state.inviteSent} error={state.inviteError} />
        <div className="flex flex-wrap gap-3">
          <Link href={`/admin/clients/${state.clientId}`} className="btn-primary">Ouvrir la fiche du client</Link>
          <Link href="/admin/clients" className="btn-secondary">Retour aux clients</Link>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="admin-card space-y-5 p-6 md:p-8">
      {state && !state.ok && <p className="admin-error">{state.message}</p>}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="full_name" className="admin-label">Nom complet *</label>
          <input id="full_name" name="full_name" required className="input-field" placeholder="Ex. : Marie Dupont" />
        </div>
        <div>
          <label htmlFor="email" className="admin-label">Email (identifiant de connexion) *</label>
          <input id="email" name="email" type="email" required className="input-field" placeholder="marie@entreprise.fr" />
        </div>
        <div>
          <label htmlFor="company" className="admin-label">Société</label>
          <input id="company" name="company" className="input-field" />
        </div>
        <div>
          <label htmlFor="phone" className="admin-label">Téléphone</label>
          <input id="phone" name="phone" className="input-field" />
        </div>
      </div>

      <div className="border-t border-white/10 pt-5">
        <p className="text-sm font-medium text-white">Premier dossier (facultatif)</p>
        <p className="mt-1 text-xs text-[#D7C9B8]/60">Vous pourrez en ouvrir d'autres plus tard depuis la fiche du client.</p>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="dossier_title" className="admin-label">Titre du dossier</label>
            <input id="dossier_title" name="dossier_title" className="input-field" placeholder="Ex. : Création de la SAS Dupont" />
          </div>
          <div>
            <label htmlFor="service_type" className="admin-label">Prestation</label>
            <select id="service_type" name="service_type" className="input-field" defaultValue="">
              <option value="" className="bg-brown-900">—</option>
              {services.map((s) => (
                <option key={s} value={s} className="bg-brown-900">{s}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <SubmitButton>Créer le compte client</SubmitButton>
      </div>
    </form>
  );
}
