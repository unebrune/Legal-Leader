import { requireAdmin } from "@/lib/admin";
import { CONTENT_FIELDS } from "@/lib/content";
import ContentForm from "@/components/admin/ContentForm";

export default async function TextesPage({ searchParams }: { searchParams: { page?: string } }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("site_content").select("key, value");
  const saved: Record<string, string> = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));

  const pages = Array.from(new Set(CONTENT_FIELDS.map((f) => f.page)));
  const current = pages.includes(searchParams.page ?? "") ? searchParams.page! : pages[0];
  const fields = CONTENT_FIELDS.filter((f) => f.page === current).map((f) => ({
    ...f,
    value: saved[f.key] ?? f.defaultValue,
    modified: f.key in saved,
  }));

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="admin-title">Textes du site</h1>
      <p className="mt-2 text-sm text-beige-100/55">
        Modifiez un texte puis cliquez sur « Enregistrer ». Le site est mis à jour immédiatement.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {pages.map((p) => (
          <a
            key={p}
            href={`/admin/textes?page=${encodeURIComponent(p)}`}
            className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
              p === current ? "border-gold-500/50 bg-gold-500/10 text-gold-400" : "border-beige-100/15 text-beige-100/60 hover:text-beige-50"
            }`}
          >
            {p}
          </a>
        ))}
      </div>

      <ContentForm key={current} fields={fields} />
    </div>
  );
}
