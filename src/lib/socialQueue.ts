import type { BlogPost } from "@/types/blog";

export const SOCIAL_TIMES = ["12:00", "19:00"] as const;
export const SOCIAL_TIMEZONE = "America/Sao_Paulo";
export const categoryLabel = (category: string) => ({ ia: "Inteligência Artificial", invest: "Finanças", geek: "Geek", otaku: "Otaku" }[category] || category);

export function chronologicalPosts<T extends Pick<BlogPost, "id" | "slug" | "date">>(posts: readonly T[]): T[] {
  const unique = new Map<string, T>();
  for (const post of posts) {
    if (unique.has(post.slug)) throw new Error(`Artigo duplicado: ${post.slug}`);
    unique.set(post.slug, post);
  }
  return [...unique.values()].sort((a, b) => a.date.localeCompare(b.date) || Number(a.id) - Number(b.id) || a.slug.localeCompare(b.slug));
}

export function plannedSlot(index: number) {
  return { day: Math.floor(index / 2) + 1, time: SOCIAL_TIMES[index % 2] };
}

export function socialCaption(post: Pick<BlogPost, "title" | "excerpt" | "slug" | "category">) {
  const tag = { ia: "InteligenciaArtificial", invest: "Financas", geek: "Geek", otaku: "Otaku" }[post.category];
  return `${post.title}\n\n${post.excerpt}\n\nLeia o artigo completo em viciocode.com (link na bio).\nhttps://viciocode.com/post/${post.slug}\n\n#Viciocode #${tag}`;
}

export const socialAssetPath = (slug: string, platform: "instagram" | "tiktok") => `/assets/social/${slug}-${platform}.jpg`;