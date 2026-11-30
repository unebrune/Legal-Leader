import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import PostForm from "@/components/admin/PostForm";

export default async function NouvelArticlePage() {
  await requireAdmin();
  return (
    <div className="mx-auto max-w-6xl">
      <Link href="/admin/actualites" className="inline-flex items-center gap-1.5 text-sm text-beige-100/60 hover:text-gold-400">
        <ArrowLeft size={15} /> Actualités
      </Link>
      <h1 className="admin-title mb-6 mt-4">Nouvel article</h1>
      <PostForm />
    </div>
  );
}
