"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import Link from "next/link";
import { savePost, type ActionResult } from "@/app/admin/actions";
import { slugify } from "@/lib/text";
import type { BlogPostRow } from "@/lib/posts";
import ImageUpload from "./ImageUpload";
import SubmitButton from "./SubmitButton";
import RichText from "@/components/RichText";

export default function PostForm({ post }: { post?: BlogPostRow }) {
  const [state, action] = useFormState<ActionResult | null, FormData>(savePost, null);
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(post));
  const [content, setContent] = useState(post?.content ?? "");
  const [tab, setTab] = useState<"edit" | "preview">("edit");

  return (
    <form action={action} className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      {post && <input type="hidden" name="id" value={post.id} />}

      <div className="min-w-0 space-y-5">
        <div className="admin-card space-y-5 p-6">
          <div>
            <label htmlFor="title" className="admin-label">Titre *</label>
            <input
              id="title"
              name="title"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
              className="input-field text-base"
            />
          </div>
          <div>
            <label htmlFor="excerpt" className="admin-label">Résumé (affiché sur la carte de l'article)</label>
            <textarea id="excerpt" name="excerpt" rows={3} defaultValue={post?.excerpt ?? ""} className="input-field" />
          </div>
        </div>

        <div className="admin-card p-6">
          <div className="mb-3 flex items-center justify-between">
            <span className="admin-label mb-0">Texte de l'article</span>
            <div className="flex rounded-full border border-beige-100/15 p-0.5 text-xs">
              {(["edit", "preview"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={`rounded-full px-3 py-1 ${tab === t ? "bg-beige-100/10 text-beige-50" : "text-beige-100/55"}`}
                >
                  {t === "edit" ? "Écrire" : "Aperçu"}
                </button>
              ))}
            </div>
          </div>

          <textarea
            name="content"
            rows={22}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className={`input-field font-mono text-[13px] leading-relaxed ${tab === "edit" ? "" : "hidden"}`}
            placeholder={"Premier paragraphe…\n\nDeuxième paragraphe…\n\n## Un sous-titre\n\n- un point\n- un autre point"}
          />
          {tab === "preview" && (
            <div className="min-h-[300px] space-y-5 rounded-xl border border-beige-100/10 p-5 text-sm leading-relaxed text-beige-100/75">
              {content.trim() ? <RichText text={content} /> : <p className="text-beige-100/40">Rien à afficher pour le moment.</p>}
            </div>
          )}

          <div className="mt-3 rounded-lg bg-white/[0.03] p-3 text-xs leading-relaxed text-beige-100/50">
            <strong className="text-beige-100/70">Mise en forme :</strong> laissez une <strong>ligne vide</strong> entre deux paragraphes ·
            commencez une ligne par <code className="text-gold-400">##</code> pour un sous-titre ·
            commencez les lignes par <code className="text-gold-400">-</code> pour une liste à puces.
          </div>
        </div>
      </div>

      <div className="min-w-0 space-y-5">
        <div className="admin-card space-y-4 p-6">
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span className="text-sm text-beige-50">Publié sur le site</span>
            <input type="checkbox" name="published" defaultChecked={post?.published ?? true} className="h-5 w-5 accent-[#d8b995]" />
          </label>
          {state && !state.ok && <p className="admin-error">{state.message}</p>}
          <SubmitButton>{post ? "Enregistrer les modifications" : "Publier l'article"}</SubmitButton>
          <Link href="/admin/actualites" className="block text-center text-xs text-beige-100/50 hover:text-beige-50">Annuler</Link>
        </div>

        <div className="admin-card p-6">
          <span className="admin-label">Image</span>
          <ImageUpload name="image" defaultValue={post?.image ?? ""} />
        </div>

        <div className="admin-card space-y-4 p-6">
          <div>
            <label htmlFor="category" className="admin-label">Catégorie</label>
            <input id="category" name="category" defaultValue={post?.category ?? ""} placeholder="Ex. : Droit des sociétés" className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="date" className="admin-label">Date</label>
              <input id="date" name="date" type="date" defaultValue={post?.date ?? new Date().toISOString().slice(0, 10)} className="input-field [color-scheme:dark]" />
            </div>
            <div>
              <label htmlFor="reading_time" className="admin-label">Lecture</label>
              <input id="reading_time" name="reading_time" defaultValue={post?.reading_time ?? "5 min"} className="input-field" />
            </div>
          </div>
          <div>
            <label htmlFor="slug" className="admin-label">Adresse de l'article</label>
            <div className="flex items-center rounded-xl border border-beige-100/15 bg-white/[0.03] pl-3 text-xs text-beige-100/40">
              /blog/
              <input
                id="slug"
                name="slug"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                className="w-full bg-transparent px-1 py-3 text-sm text-beige-50 focus:outline-none"
              />
            </div>
            {post && post.published && (
              <p className="mt-1.5 text-[11px] text-beige-100/40">Modifier l'adresse casse les liens déjà partagés.</p>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
