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
    <div className="glass-panel w-full max-w-sm p-8">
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
    <div className="flex min-h-screen items-center justify-center bg-hero-gradient px-6">
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
