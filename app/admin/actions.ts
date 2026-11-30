"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { CONTENT_FIELDS } from "@/lib/content";
import { slugify } from "@/lib/posts";

function refreshSite() {
  revalidateTag("cms");
  revalidatePath("/", "layout");
}

export type ActionResult = { ok: boolean; message: string };

// ---------------------------------------------------------------- Actualités

export async function savePost(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  const id = String(formData.get("id") || "");
  const title = String(formData.get("title") || "").trim();
  const slugInput = String(formData.get("slug") || "").trim();
  const slug = slugify(slugInput || title);

  if (!title) return { ok: false, message: "Le titre est obligatoire." };
  if (!slug) return { ok: false, message: "L'adresse de l'article est invalide." };

  const post = {
    title,
    slug,
    excerpt: String(formData.get("excerpt") || "").trim(),
    category: String(formData.get("category") || "").trim(),
    date: String(formData.get("date") || new Date().toISOString().slice(0, 10)),
    reading_time: String(formData.get("reading_time") || "5 min").trim(),
    image: String(formData.get("image") || "").trim() || null,
    content: String(formData.get("content") || "").replace(/\r\n/g, "\n").trim(),
    published: formData.get("published") === "on",
    updated_at: new Date().toISOString(),
  };

  const query = id
    ? supabase.from("blog_posts").update(post).eq("id", id)
    : supabase.from("blog_posts").insert(post);

  const { error } = await query;
  if (error) {
    if (error.code === "23505") {
      return { ok: false, message: "Un autre article utilise déjà cette adresse. Modifiez le champ « Adresse de l'article »." };
    }
    return { ok: false, message: "Enregistrement impossible : " + error.message };
  }

  refreshSite();
  redirect("/admin/actualites?ok=1");
}

export async function deletePost(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  await supabase.from("blog_posts").delete().eq("id", id);
  refreshSite();
  redirect("/admin/actualites?supprime=1");
}

export async function togglePublished(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  const published = formData.get("published") === "true";
  await supabase.from("blog_posts").update({ published: !published }).eq("id", id);
  refreshSite();
  revalidatePath("/admin/actualites");
}

// ---------------------------------------------------------------- Textes

export async function saveContent(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  const rows: { key: string; value: string; updated_at: string }[] = [];
  const resetKeys: string[] = [];

  for (const field of CONTENT_FIELDS) {
    if (!formData.has(field.key)) continue;
    const value = String(formData.get(field.key) ?? "").replace(/\r\n/g, "\n").trim();
    if (!value || value === field.defaultValue) resetKeys.push(field.key);
    else rows.push({ key: field.key, value, updated_at: new Date().toISOString() });
  }

  if (rows.length) {
    const { error } = await supabase.from("site_content").upsert(rows);
    if (error) return { ok: false, message: "Enregistrement impossible : " + error.message };
  }
  if (resetKeys.length) {
    await supabase.from("site_content").delete().in("key", resetKeys);
  }

  refreshSite();
  return { ok: true, message: "Textes enregistrés. Le site est à jour." };
}

// ---------------------------------------------------------------- Demandes

export async function updateRequest(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  const update: Record<string, string> = {};
  if (formData.has("status")) update.status = String(formData.get("status"));
  if (formData.has("notes")) update.notes = String(formData.get("notes"));
  await supabase.from("quote_requests").update(update).eq("id", id);
  revalidatePath("/admin", "layout");
}

export async function deleteRequest(formData: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from("quote_requests").delete().eq("id", String(formData.get("id")));
  revalidatePath("/admin", "layout");
  redirect("/admin/demandes");
}

// ---------------------------------------------------------------- Session

export async function signOut() {
  const { supabase } = await requireAdmin();
  await supabase.auth.signOut();
  redirect("/admin/connexion");
}
