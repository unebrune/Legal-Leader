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
      {/* Header : parchemin affiché sur la porte, texte centré */}
      <section className="relative flex min-h-[72vh] items-center overflow-hidden bg-ink-950 pb-20 pt-36 md:pb-28 md:pt-40">
        <div
          className="hero-zoom absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url(/actus-moine-parchemin.jpg)" }}
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(20,8,4,0.7)_0%,rgba(20,8,4,0.45)_55%,rgba(20,8,4,0.3)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/45 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-ink-950" />

        <div className="container-xl relative mx-auto flex max-w-3xl flex-col items-center text-center">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.28em] text-[#E9C9B0]">{t("blog.hero.eyebrow")}</p>
          <h1 className="text-balance font-heading text-4xl font-medium tracking-tight text-white [text-shadow:0_2px_30px_rgba(0,0,0,0.5)] md:text-6xl">
            {t("blog.hero.title")}
          </h1>
          <div className="mx-auto mt-6 max-w-2xl space-y-5 text-balance text-lg leading-relaxed text-[#F5ECDF]/85">
            <RichText text={t("blog.hero.text")} />
          </div>
        </div>
      </section>

      {/* Articles sur papier peint bordeaux */}
      <section
        className="section-pad relative overflow-hidden bg-[#3a0a14]"
        style={{ backgroundImage: "url(/papier-peint-bordeaux-v2.jpg)", backgroundRepeat: "repeat", backgroundSize: "592px auto" }}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(30,4,10,0.2)_0%,rgba(20,3,8,0.55)_100%)]" />
        <div className="container-xl relative grid gap-6 md:grid-cols-3">
          {posts.length === 0 && (
            <p className="text-[#F5ECDF]/70 md:col-span-3">Aucune actualité pour le moment.</p>
          )}
          {posts.map((post, i) => (
            <BlogCard key={post.slug} post={post} index={i} />
          ))}
        </div>
      </section>
    </>
  );
}
