"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { KeyRound, Loader2, AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

/**
 * Page ouverte depuis l'email « Créer votre mot de passe » :
 * le client choisit lui-même son mot de passe (personne d'autre ne le connaît).
 */
export default function DefinirMotDePassePage() {
  const [phase, setPhase] = useState<"checking" | "ready" | "invalid" | "saving" | "done">("checking");
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    (async () => {
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const query = new URLSearchParams(window.location.search);
      const access_token = hash.get("access_token");
      const refresh_token = hash.get("refresh_token");

      if (hash.get("error") || query.get("error")) {
        setPhase("invalid");
        return;
      }
      if (access_token && refresh_token) {
        const { error } = await supabase.auth.setSession({ access_token, refresh_token });
        window.history.replaceState(null, "", window.location.pathname);
        setPhase(error ? "invalid" : "ready");
        return;
      }
      const code = query.get("code");
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        window.history.replaceState(null, "", window.location.pathname);
        setPhase(error ? "invalid" : "ready");
        return;
      }
      const { data } = await supabase.auth.getUser();
      setPhase(data.user ? "ready" : "invalid");
    })();
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const password = String(f.get("password") || "");
    const confirm = String(f.get("confirm") || "");
    setError("");
    if (password.length < 8) return setError("Le mot de passe doit contenir au moins 8 caractères.");
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return setError("Utilisez au moins une lettre et un chiffre.");
    if (password !== confirm) return setError("Les deux mots de passe ne sont pas identiques.");
    setPhase("saving");
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setPhase("ready");
      setError(/same|different/i.test(error.message) ? "Choisissez un mot de passe différent de l'ancien." : "Impossible d'enregistrer : " + error.message);
      return;
    }
    setPhase("done");
    setTimeout(() => (window.location.href = "/espace-client/tableau-de-bord"), 1600);
  }

  return (
    <section
      className="relative flex min-h-[88vh] items-center overflow-hidden bg-[#3a0a14] pb-24 pt-36"
      style={{ backgroundImage: "url(/papier-peint-bordeaux-v2.jpg)", backgroundRepeat: "repeat", backgroundSize: "592px auto" }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(64,10,22,0.3)_0%,rgba(30,4,10,0.8)_75%)]" />
      <div className="container-xl relative">
        <div className="contact-panel mx-auto max-w-md p-8 md:p-10">
          <div className="mb-7 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#400A16] text-[#F3ECE2]">
              <KeyRound size={17} />
            </span>
            <div>
              <h1 className="font-heading text-lg font-semibold text-ink-950">Créer votre mot de passe</h1>
              <p className="text-xs text-ink-950/60">Vous seul le connaîtrez.</p>
            </div>
          </div>

          {phase === "checking" && (
            <p className="flex items-center gap-2 text-sm text-ink-950/70">
              <Loader2 size={16} className="animate-spin" /> Vérification du lien…
            </p>
          )}

          {phase === "invalid" && (
            <div className="space-y-4 text-sm text-ink-950/80">
              <p className="flex items-start gap-2 rounded-xl border border-red-700/30 bg-red-50 p-4 text-red-800">
                <AlertCircle size={16} className="mt-0.5 shrink-0" /> Ce lien n'est plus valide (il a expiré ou a déjà été utilisé).
              </p>
              <p>Demandez-en un nouveau depuis la page de connexion, avec « Première connexion ou mot de passe oublié ? ».</p>
              <Link href="/espace-client?mode=setup" className="inline-flex w-full items-center justify-center rounded-full bg-[#400A16] px-6 py-3 text-sm font-medium text-[#F5ECDF] hover:bg-[#230F08]">
                Recevoir un nouveau lien
              </Link>
            </div>
          )}

          {phase === "done" && (
            <p className="flex items-center gap-2 rounded-xl border border-emerald-700/25 bg-emerald-50 p-4 text-sm text-emerald-900">
              <CheckCircle2 size={16} /> Mot de passe enregistré. Ouverture de votre espace…
            </p>
          )}

          {(phase === "ready" || phase === "saving") && (
            <form onSubmit={onSubmit} className="space-y-5">
              <div>
                <label htmlFor="password" className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[#400A16]/80">Nouveau mot de passe</label>
                <div className="relative">
                  <input id="password" name="password" type={show ? "text" : "password"} required minLength={8} autoComplete="new-password" className="contact-input pr-11" />
                  <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-950/50 hover:text-ink-950" aria-label="Afficher le mot de passe">
                    {show ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] text-ink-950/55">8 caractères minimum, avec au moins une lettre et un chiffre.</p>
              </div>
              <div>
                <label htmlFor="confirm" className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[#400A16]/80">Confirmer le mot de passe</label>
                <input id="confirm" name="confirm" type={show ? "text" : "password"} required autoComplete="new-password" className="contact-input" />
              </div>
              {error && (
                <p className="flex items-start gap-2 rounded-xl border border-red-700/30 bg-red-50 p-3 text-sm text-red-800">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
                </p>
              )}
              <button
                type="submit"
                disabled={phase === "saving"}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#400A16] px-7 py-3.5 font-heading text-sm font-medium tracking-wide text-[#F5ECDF] shadow-[0_10px_25px_-10px_rgba(64,10,22,0.7)] transition-colors hover:bg-[#230F08] disabled:opacity-60"
              >
                {phase === "saving" && <Loader2 size={16} className="animate-spin" />}
                Enregistrer mon mot de passe
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
