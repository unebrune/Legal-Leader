"use server";

import { sendPasswordSetupEmail } from "@/lib/password-setup";

/** Première connexion ou mot de passe oublié : on envoie le lien sans dire si le compte existe. */
export async function requestPasswordSetup(email: string) {
  const clean = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return { ok: false, message: "Adresse email invalide." };
  const err = await sendPasswordSetupEmail(clean);
  if (err && /rate|limit|seconds/i.test(err)) {
    return { ok: false, message: "Trop de demandes d'affilée. Patientez quelques minutes puis réessayez." };
  }
  return { ok: true, message: "" };
}
