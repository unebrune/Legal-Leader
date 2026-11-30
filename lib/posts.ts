import { createPublicClient, isSupabaseConfigured } from "@/lib/supabase/public";
import { blogPosts as staticPosts, type BlogPost } from "@/lib/data/blog";

export type { BlogPost };

export type BlogPostRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  reading_time: string;
  image: string | null;
  content: string;
  published: boolean;
  created_at?: string;
  updated_at?: string;
};

export function rowToPost(row: BlogPostRow): BlogPost {
  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    category: row.category,
    date: row.date,
    readingTime: row.reading_time,
    image: row.image ?? undefined,
    content: row.content.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
  };
}

/**
 * Articles publiés, du plus récent au plus ancien.
 * Si Supabase n'est pas encore configuré (ou la table pas encore créée),
 * le site affiche les articles de lib/data/blog.ts.
 */
export async function getPosts(): Promise<BlogPost[]> {
  if (!isSupabaseConfigured()) return staticPosts;
  try {
    const { data, error } = await createPublicClient()
      .from("blog_posts")
      .select("*")
      .eq("published", true)
      .order("date", { ascending: false })
      .order("created_at", { ascending: false });
    if (error || !data) return staticPosts;
    return (data as BlogPostRow[]).map(rowToPost);
  } catch {
    return staticPosts;
  }
}

export async function getPost(slug: string): Promise<BlogPost | undefined> {
  const posts = await getPosts();
  return posts.find((p) => p.slug === slug);
}

export { slugify } from "@/lib/text";
