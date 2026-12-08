"use client";

import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Lock, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const params = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    params.get("erreur") === "acces"
      ? "Ce compte n'a pas accès à l'administration."
      : ""
  );

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const data = new FormData(e.currentTarget);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: String(data.get("email")),
        password: String(data.get("password")),
      });
      if (error) throw error;
      window.location.href = "/admin";
    } catch {
      setError("Email ou mot de passe incorrect.");
      setLoading(false);
    }
  }

  return (
    <div className="glass-panel relative w-full max-w-sm bg-[#230F08]/70 p-8 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]">
      <div className="mb-7 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-500/25 bg-gold-500/[0.06] text-gold-400">
          <Lock size={17} />
        </span>
        <div>
          <h1 className="font-heading text-lg font-medium text-beige-50">Administration</h1>
          <p className="text-xs text-beige-100/50">LegalLeader</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className="admin-label">Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" className="input-field" />
        </div>
        <div>
          <label htmlFor="password" className="admin-label">Mot de passe</label>
          <input id="password" name="password" type="password" required autoComplete="current-password" className="input-field" />
        </div>

        {error && (
          <p className="rounded-lg border border-red-400/30 bg-red-400/10 px-3 py-2 text-sm text-red-200">{error}</p>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
          {loading && <Loader2 size={16} className="animate-spin" />}
          Se connecter
        </button>
      </form>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink-950 px-6">
      <div
        className="hero-zoom absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url(/admin-salon-velours.jpg)" }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(20,6,4,0.55)_0%,rgba(20,6,4,0.3)_60%,rgba(20,6,4,0.5)_100%)]" />
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
