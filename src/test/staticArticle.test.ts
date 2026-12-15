import { describe, expect, it } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildRouteMap, extractArticleHtml, readStaticPosts, staticShell, postListing } from "../../scripts/lib-static-article.mjs";

describe("texto editorial para visitantes sem JavaScript", () => {
  it("escapa conteúdo, preserva referências e não publica código", () => {
    const dir = mkdtempSync(join(tmpdir(), "static-article-"));
    const file = join(dir, "Article.tsx");
    try {
      writeFileSync(file, `export default () => <article><h2>Teste &amp; leitura</h2><p>Leia a <a href="https://example.org/fonte">fonte oficial</a>{" <script>alert(1)</script>"}{secret}</p><ul><li>Item real</li></ul></article>`);
      const html = extractArticleHtml(file);
      expect(html).toContain('href="https://example.org/fonte"');
      expect(html).toContain("&lt;script&gt;");
      expect(html).not.toContain("<script>");
      expect(html).not.toContain("secret");
      expect(html).toContain("<ul><li>Item real</li></ul>");
    } finally { rmSync(dir, { recursive: true }); }
  });
  it("cada artigo cadastrado tem texto e arquivo de origem", () => {
    const routes = buildRouteMap(process.cwd());
    const posts = readStaticPosts(process.cwd());
    expect(posts.length).toBeGreaterThan(200);
    for (const post of posts) {
      const html = extractArticleHtml(routes[`/post/${post.slug}`]);
      expect(html, post.slug).toContain("<p>");
      expect(html.replace(/<[^>]+>/g, "").length, post.slug).toBeGreaterThan(500);
    }
  });
  it("preserva valores de tabelas geradas por dados literais", () => {
    const dir = mkdtempSync(join(tmpdir(), "static-table-"));
    const file = join(dir, "Article.tsx");
    try {
      writeFileSync(file, `const rows = [{label:"Standard",price:"R$ 449,90"}]; export default () => <table><tbody>{rows.map(r => <tr><td>{r.label}</td><td>{r.price}</td></tr>)}</tbody></table>`);
      expect(extractArticleHtml(file)).toContain("<tr><td>Standard</td><td>R$ 449,90</td></tr>");
    } finally { rmSync(dir, { recursive: true }); }
  });
  it("inclui os quadros compartilhados usados no artigo", () => {
    const routes = buildRouteMap(process.cwd());
    const html = extractArticleHtml(routes["/post/gta-vi-precos-brasil-dolar-real-2026"]);
    expect(html).toContain("Protagonistas e ambientação");
    expect(html).toContain("Jason Duval");
    expect(html).toContain('href="https://www.rockstargames.com/VI/out-now"');
  });
  it("o HTML tem navegação utilizável sem scripts", () => {
    const html = staticShell("<article><h1>Guia</h1><p>Texto real</p></article>");
    expect(html).toContain('href="/arquivo"');
    expect(html).toContain('href="/privacidade"');
    expect(html).toContain('href="/contato"');
  });
});


describe("portal Star Wars", () => {
  it("lista os dois guias Star Wars sem incluir artigos de outras franquias", () => {
    const posts = readStaticPosts(process.cwd());
    const selection = posts.filter(post => post.slug.startsWith("star-wars-"));
    expect(selection.map(post => post.slug)).toEqual(expect.arrayContaining([
      "star-wars-a-guerra-dos-clones-guia-completo-temporadas-planetas-2026",
      "star-wars-outlaws-guia-precos-edicoes-requisitos-2026",
    ]));
    const html = postListing(selection);
    expect(html).toContain('href="/post/star-wars-outlaws-guia-precos-edicoes-requisitos-2026"');
    expect(html).not.toContain('href="/post/avatar-');
  });
});
