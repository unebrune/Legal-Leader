"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import EspaceShell from "@/components/EspaceShell";

/** Affiché si une page du portail rencontre une erreur inattendue. */
export default function PortalErrorView({ reset }: { reset: () => void }) {
  return (
    <EspaceShell>
      <div className="contact-panel mx-auto mt-6 flex max-w-xl flex-col items-center gap-3 p-10 text-center">
        <AlertTriangle size={26} className="text-[#7a1616]" />
        <h1 className="font-heading text-xl font-semibold text-ink-950">Une erreur est survenue</h1>
        <p className="text-sm text-ink-950/65">Vos données sont en sécurité. Réessayez ; si le problème persiste, contactez votre juriste.</p>
        <button onClick={reset} className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#400A16] px-6 py-3 text-sm font-medium text-[#F5ECDF] hover:bg-[#230F08]">
          <RotateCcw size={15} /> Réessayer
        </button>
      </div>
    </EspaceShell>
  );
}
