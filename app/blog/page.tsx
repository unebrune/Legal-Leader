import type { Metadata } from "next";
import BlogCard from "@/components/BlogCard";
import { getPosts } from "@/lib/posts";
import { getContent } from "@/lib/content";
import RichText from "@/components/RichText";

export const metadata: Metadata = {
  title: "Actualités juridiques pour entrepreneurs",
  description:
    "Analyses et décryptages en droit des affaires : création d'entreprise, modifications statutaires, contrats commerciaux et propriété intellectuelle.",
};

export const revalidate = 300;

export default async function BlogPage() {
  const [t, posts] = await Promise.all([getContent(), getPosts()]);
  return (
    <>
      <section className="relative overflow-hidden bg-hero-gradient section-pad">
        <div className="pointer-events-none absolute inset-0 bg-noise opacity-[0.03]" />
        <div className="container-xl relative">
          <p className="eyebrow mb-5">{t("blog.hero.eyebrow")}</p>
          <h1 className="max-w-2xl text-balance font-heading text-4xl font-medium tracking-tight text-beige-50 md:text-5xl">
            {t("blog.hero.title")}
          </h1>
          <div className="mt-6 max-w-xl space-y-5 text-balance text-lg leading-relaxed text-beige-100/65">
            <RichText text={t("blog.hero.text")} />
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-xl grid gap-6 md:grid-cols-3">
          {posts.length === 0 && (
            <p className="text-beige-100/55 md:col-span-3">Aucune actualité pour le moment.</p>
          )}
          {posts.map((post, i) => (
            <BlogCard key={post.slug} post={post} index={i} />
          ))}
        </div>
      </section>
    </>
  );
}
