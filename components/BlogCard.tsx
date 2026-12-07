import Link from "next/link";
import { ArrowRight, ImageIcon } from "lucide-react";
import Reveal from "./ScrollReveal";
import type { BlogPost } from "@/lib/data/blog";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function BlogCard({
  post,
  index = 0,
}: {
  post: BlogPost;
  index?: number;
}) {
  return (
    <Reveal delay={index * 90} className="h-full">
      <Link
        href={`/blog/${post.slug}`}
        className="news-glass group flex h-full flex-col p-3 md:p-3.5"
      >
        {/* Grande image, arrondie à l'intérieur de la carte */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[22px] bg-gradient-to-br from-brown-700 to-brown-900">
          {post.image ? (
            <img
              src={post.image}
              alt={post.title}
              className="h-full w-full object-cover transition-transform duration-[1200ms] ease-fluid group-hover:scale-[1.06]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <ImageIcon size={30} strokeWidth={1.5} className="text-beige-100/30" />
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/35 to-transparent" />
          {/* Catégorie en bulle de verre posée sur l'image */}
          <span className="absolute left-3 top-3 max-w-[85%] truncate rounded-full border border-white/35 bg-ink-950/40 px-3 py-1.5 text-[11px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-md">
            {post.category}
          </span>
        </div>

        <div className="flex flex-1 flex-col px-3 pb-3 pt-5 md:px-4">
          <p className="text-[11px] uppercase tracking-[0.18em] text-brown-500">
            {formatDate(post.date)} · {post.readingTime} de lecture
          </p>
          <h3 className="mt-2.5 line-clamp-2 font-heading text-lg font-medium leading-snug tracking-tight text-ink-950 md:text-xl">
            {post.title}
          </h3>
          <div className="mt-auto flex items-center justify-between pt-5">
            <span className="text-sm font-medium text-[#400A16]">Lire l'article</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#6a1a2a]/60 bg-[#400A16] text-[#F5ECDF] shadow-[inset_0_1px_0_rgba(255,220,225,0.25),0_4px_12px_rgba(64,10,22,0.35)] transition-all duration-300 group-hover:border-[#6b4a33]/60 group-hover:bg-[#230F08]">
              <ArrowRight size={16} />
            </span>
          </div>
        </div>
      </Link>
    </Reveal>
  );
}
