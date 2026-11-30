import Link from "next/link";
import { Plus, ImageIcon, Eye, EyeOff, Pencil, ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { togglePublished } from "@/app/admin/actions";
import type { BlogPostRow } from "@/lib/posts";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

export default async function ActualitesAdminPage({ searchParams }: { searchParams: { ok?: string; supprime?: string } }) {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("blog_posts")
    .select("*")
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });
  const posts = (data ?? []) as BlogPostRow[];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="admin-title">Actualités</h1>
          <p className="mt-2 text-sm text-beige-100/55">Les articles affichés sur la page Actualités et sur l'accueil.</p>
        </div>
        <Link href="/admin/actualites/nouveau" className="btn-primary">
          <Plus size={16} /> Nouvel article
        </Link>
      </div>

      {searchParams.ok && <p className="admin-success mt-6">Article enregistré. Il est en ligne sur le site.</p>}
      {searchParams.supprime && <p className="admin-success mt-6">Article supprimé.</p>}
      {error && <p className="admin-error mt-6">Impossible de charger les articles : {error.message}</p>}

      {posts.length === 0 && !error ? (
        <div className="admin-card mt-6 p-12 text-center text-sm text-beige-100/60">
          Aucun article pour le moment. Cliquez sur « Nouvel article » pour commencer.
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {posts.map((post) => (
            <li key={post.id} className="admin-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              <div className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-lg bg-brown-800 sm:w-32">
                {post.image ? (
                  <img src={post.image} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-beige-100/25"><ImageIcon size={22} /></div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {post.published ? (
                    <span className="admin-badge border-emerald-400/30 bg-emerald-400/10 text-emerald-300">En ligne</span>
                  ) : (
                    <span className="admin-badge border-beige-100/15 bg-beige-100/5 text-beige-100/50">Masqué</span>
                  )}
                  {post.category && <span className="text-xs text-gold-400">{post.category}</span>}
                </div>
                <p className="mt-1.5 truncate font-medium text-beige-50">{post.title}</p>
                <p className="text-xs text-beige-100/45">{formatDate(post.date)} · {post.reading_time} de lecture</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <form action={togglePublished}>
                  <input type="hidden" name="id" value={post.id} />
                  <input type="hidden" name="published" value={String(post.published)} />
                  <button className="admin-icon-btn" title={post.published ? "Masquer du site" : "Remettre en ligne"}>
                    {post.published ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </form>
                {post.published && (
                  <a href={`/blog/${post.slug}`} target="_blank" className="admin-icon-btn" title="Voir sur le site">
                    <ExternalLink size={16} />
                  </a>
                )}
                <Link href={`/admin/actualites/${post.id}`} className="btn-secondary px-4 py-2 text-xs">
                  <Pencil size={14} /> Modifier
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
