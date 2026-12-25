import { describe, expect, it } from "vitest";
import { chronologicalPosts, plannedSlot, socialCaption } from "@/lib/socialQueue";
import { socialArtworkSvg } from "@/lib/socialArtwork";
import { blogPosts } from "@/data/posts";

describe("fila social combinada com Marcos", () => {
  it("começa no primeiro artigo do site e inclui todos uma única vez", () => {
    const queue = chronologicalPosts(blogPosts);
    expect(queue).toHaveLength(blogPosts.length);
    expect(queue[0].title).toContain("AC Rogue");
    expect(queue[0].date).toBe("2026-01-19");
    for (let i = 1; i < queue.length; i++) expect(queue[i].date >= queue[i - 1].date).toBe(true);
  });
  it("planeja dois antigos por dia às 12h e às 19h", () => {
    expect(plannedSlot(0)).toEqual({ day: 1, time: "12:00" });
    expect(plannedSlot(1)).toEqual({ day: 1, time: "19:00" });
    expect(plannedSlot(2)).toEqual({ day: 2, time: "12:00" });
    expect(plannedSlot(3)).toEqual({ day: 2, time: "19:00" });
  });
  it("recusa duplicatas e desempata datas pelo ID, não pela ordem do arquivo", () => {
    const base = { date: "2026-01-19", id: "2", slug: "segundo" };
    expect(chronologicalPosts([base, { ...base, id: "1", slug: "primeiro" }]).map(p => p.id)).toEqual(["1", "2"]);
    expect(() => chronologicalPosts([base, base])).toThrow("Artigo duplicado");
  });
  it("usa o resumo real e o endereço do artigo sem inventar alegações", () => {
    const post = blogPosts[0];
    expect(socialCaption(post)).toContain(post.excerpt);
    expect(socialCaption(post)).toContain(`https://viciocode.com/post/${post.slug}`);
  });
  it("não permite capas externas no arquivo da arte", () => {
    expect(() => socialArtworkSvg(blogPosts[0], "instagram", "https://example.com/image.jpg")).toThrow("Capa inválida");
  });
});