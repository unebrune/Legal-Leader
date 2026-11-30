import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { deletePost } from "@/app/admin/actions";
import PostForm from "@/components/admin/PostForm";
import ConfirmButton from "@/components/admin/ConfirmButton";
import type { BlogPostRow } from "@/lib/posts";

export default async function ModifierArticlePage({ params }: { params: { id: string } }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("blog_posts").select("*").eq("id", params.id).single();
  if (!data) notFound();
  const post = data as BlogPostRow;

  return (
    <div className="mx-auto max-w-6xl">
      <Link href="/admin/actualites" className="inline-flex items-center gap-1.5 text-sm text-beige-100/60 hover:text-gold-400">
        <ArrowLeft size={15} /> Actualités
      </Link>
      <h1 className="admin-title mb-6 mt-4">Modifier l'article</h1>
      <PostForm post={post} />

      <form action={deletePost} className="mt-10 flex justify-end">
        <input type="hidden" name="id" value={post.id} />
        <ConfirmButton message="Supprimer définitivement cet article ? Il disparaîtra du site.">
          <Trash2 size={15} /> Supprimer l'article
        </ConfirmButton>
      </form>
    </div>
  );
}
