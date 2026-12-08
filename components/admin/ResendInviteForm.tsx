"use client";

import { useFormState } from "react-dom";
import { Send } from "lucide-react";
import { resendInvitation, type ClientResult } from "@/app/admin/clients-actions";
import SubmitButton from "./SubmitButton";

export default function ResendInviteForm({ clientId }: { clientId: string }) {
  const [state, action] = useFormState<ClientResult | null, FormData>(resendInvitation, null);
  return (
    <div className="space-y-3">
      {state && <p className={state.ok ? "admin-success" : "admin-error"}>{state.ok ? `Lien envoyé à ${state.email}.` : state.message}</p>}
      <form action={action}>
        <input type="hidden" name="id" value={clientId} />
        <SubmitButton small>
          <Send size={14} /> Renvoyer le lien « Créer mon mot de passe »
        </SubmitButton>
      </form>
    </div>
  );
}
