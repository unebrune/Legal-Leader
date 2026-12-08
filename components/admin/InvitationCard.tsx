"use client";

import { useState } from "react";
import { Check, Copy, MailCheck, Mail, MessageCircle, AlertTriangle } from "lucide-react";
import { SITE_URL } from "@/lib/espace";

/** Récapitulatif après création : le client choisit lui-même son mot de passe. */
export default function InvitationCard({ fullName, email, sent, error }: { fullName: string; email: string; sent: boolean; error?: string }) {
  const [copied, setCopied] = useState(false);
  const firstName = fullName.split(" ")[0] || fullName;
  const message = `Bonjour ${firstName},

Votre espace client LegalLeader est prêt. Vous y suivrez vos dossiers, déposerez vos documents en toute confidentialité et échangerez directement avec votre juriste.

Vous allez recevoir un email « Créer votre mot de passe » à l'adresse ${email} : cliquez sur le lien pour choisir vous-même votre mot de passe.

Vous ne le trouvez pas ? Rendez-vous sur ${SITE_URL}/espace-client, cliquez sur « Première connexion ou mot de passe oublié ? » et saisissez votre email.

À très bientôt,
LegalLeader — Droit des affaires`;

  return (
    <div className="admin-card p-6">
      <div className="flex items-center gap-3">
        <span className="admin-icon">{sent ? <MailCheck size={18} /> : <AlertTriangle size={18} />}</span>
        <div>
          <p className="font-heading text-lg text-white">{sent ? `Invitation envoyée à ${fullName}` : "Compte créé, email non envoyé"}</p>
          <p className="text-xs text-[#D7C9B8]/70">
            {sent
              ? `Un email « Créer votre mot de passe » est parti vers ${email}. Personne d'autre que le client ne connaîtra son mot de passe.`
              : `L'email automatique n'a pas pu partir (${error ?? "erreur inconnue"}). Envoyez le message ci-dessous : le client pourra demander lui-même son lien.`}
          </p>
        </div>
      </div>

      <p className="admin-label mt-6">Message de bienvenue à lui envoyer (facultatif)</p>
      <pre className="whitespace-pre-wrap rounded-2xl border border-white/10 bg-black/20 p-4 font-body text-sm leading-relaxed text-[#F3ECE2]/85">{message}</pre>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(message);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            } catch {}
          }}
          className="btn-primary"
        >
          {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? "Copié !" : "Copier le message"}
        </button>
        <a href={`mailto:${email}?subject=${encodeURIComponent("Votre espace client LegalLeader")}&body=${encodeURIComponent(message)}`} className="btn-secondary">
          <Mail size={16} /> Email
        </a>
        <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="btn-secondary">
          <MessageCircle size={16} /> WhatsApp
        </a>
      </div>
    </div>
  );
}
