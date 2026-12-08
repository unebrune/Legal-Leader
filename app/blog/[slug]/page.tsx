import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import CTASection from "@/components/CTASection";
import RichText from "@/components/RichText";
import ParchmentScroll from "@/components/ParchmentScroll";
import { getPosts, getPost } from "@/lib/posts";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = await getPost(params.slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      ...(post.image ? { images: [{ url: post.image }] } : {}),
    },
  };
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: { slug: string };
}) {
  const post = await getPost(params.slug);
  if (!post) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    author: { "@type": "Organization", name: "LegalLeader" },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Article écrit sur un parchemin qui se déroule, posé sur le papier peint bordeaux */}
      <section
        className="relative overflow-hidden bg-[#3a0a14] pb-28 pt-32 md:pb-36 md:pt-40"
        style={{ backgroundImage: "url(/papier-peint-bordeaux-v2.jpg)", backgroundRepeat: "repeat", backgroundSize: "592px auto" }}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(20,4,8,0.35)_0%,rgba(20,4,8,0.75)_75%)]" />

        <div className="relative mx-auto w-full max-w-[900px] px-6 sm:px-10">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/20 px-4 py-2 text-sm text-[#F5ECDF]/85 backdrop-blur-sm transition-colors hover:bg-black/35 hover:text-white"
          >
            <ArrowLeft size={15} />
            Retour aux actualités
          </Link>

          <article className="mt-12">
            <ParchmentScroll>
              <div className="relative px-8 pb-24 pt-20 sm:px-14 md:px-[11%] md:pb-28 md:pt-24">
                <header className="text-center">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#400A16]">{post.category}</p>
                  <div className="parch-rule mx-auto mt-5 max-w-xs text-sm" aria-hidden>
                    <span>❦</span>
                  </div>
                  <h1 className="parch-ink mt-6 text-balance font-heading text-[2rem] font-semibold leading-[1.15] tracking-tight md:text-[2.75rem]">
                    {post.title}
                  </h1>
                  <p className="mt-6 text-[13px] uppercase tracking-[0.2em] text-[#5a3a22]/80">
                    {formatDate(post.date)} <span className="mx-2" aria-hidden>✦</span> {post.readingTime} de lecture
                  </p>
                </header>

                {post.image && (
                  <figure className="parch-figure mx-auto mt-12">
                    <div className="relative aspect-[16/9] w-full overflow-hidden">
                      <img src={post.image} alt={post.title} className="h-full w-full object-cover" />
                    </div>
                  </figure>
                )}

                <div className="parch-body mt-12">
                  <RichText text={post.content} headingClassName="font-heading" />
                </div>

                <footer className="mt-16 flex flex-col items-center text-center">
                  <div className="parch-rule w-full max-w-sm text-sm" aria-hidden>
                    <span>✦</span>
                  </div>
                  <span className="mp-wax mt-8 h-16 w-16 rotate-[-8deg] text-base">LL</span>
                  <p className="mt-4 font-heading text-sm font-semibold uppercase tracking-[0.3em] text-[#400A16]">LegalLeader</p>
                  <p className="mt-1 text-xs tracking-[0.18em] text-[#5a3a22]/75">Droit des affaires · Paris</p>
                </footer>
              </div>
            </ParchmentScroll>
          </article>
        </div>
      </section>

      <CTASection />
    </>
  );
}
