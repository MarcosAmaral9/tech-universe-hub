/**
 * generate-post-html.mjs
 * Gera um .html estático por post com title/description/og corretos.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { buildRouteMap, extractArticleHtml, readStaticPosts, staticShell, staticShellHead, postListing } from "./lib-static-article.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT     = path.resolve(__dirname, "..");
const DIST = process.env.STATIC_OUTPUT_DIR ? path.resolve(process.env.STATIC_OUTPUT_DIR) : path.resolve(ROOT, "dist");
const BASE_URL = "https://viciocode.com";
const SITE     = "VICIO<CODE>";

const postsSource = fs.readFileSync(path.resolve(ROOT, "src/data/posts.ts"), "utf8");

// Limites de SERP: título ≤ 60 chars (com sufixo de marca) e descrição ≤ 160.
function clamp(text, max) {
  if (!text) return text;
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const sp = cut.lastIndexOf(" ");
  return (sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,;:.\-—|]+$/, "") + "…";
}

const posts = readStaticPosts(ROOT);
if (posts.length > 2000) throw new Error("Limite de páginas estáticas excedido");
console.log(`Found ${posts.length} posts`);
const routeMap = buildRouteMap(ROOT);
let withBody = 0;

const indexHtml = fs.readFileSync(path.join(DIST, "index.html"), "utf8");
const assetFiles = fs.readdirSync(path.join(DIST, "assets"));

// Strip ALL existing dynamic-per-page meta from index.html once
const stripped = indexHtml
  .replace(/<title>[\s\S]*?<\/title>/g, "")
  .replace(/<meta name="description"[^>]*>/g, "")
  .replace(/<link rel="canonical"[^>]*>/g, "")
  .replace(/<meta property="og:title"[^>]*>/g, "")
  .replace(/<meta property="og:description"[^>]*>/g, "")
  .replace(/<meta property="og:url"[^>]*>/g, "")
  .replace(/<meta property="og:type"[^>]*>/g, "")
  .replace(/<meta property="og:image:alt"[^>]*>/g, "")
  .replace(/<meta name="twitter:title"[^>]*>/g, "")
  .replace(/<meta name="twitter:description"[^>]*>/g, "")
  .replace(/<meta name="twitter:image"[^>]*>/g, "")
  .replace(/<meta name="twitter:image:alt"[^>]*>/g, "")
  .replace(/<meta name="twitter:card"[^>]*>/g, "")
  .replace(/<meta property="og:image"[^>]*>/g, "")
  .replace(/<meta property="og:image:width"[^>]*>/g, "")
  .replace(/<meta property="og:image:height"[^>]*>/g, "");

const e = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Cache critical CSS extraction
let _criticalCSS = null;
function extractCriticalCSS(cssHref) {
  if (_criticalCSS !== null) return _criticalCSS;
  try {
    const cssPath = path.join(DIST, cssHref);
    const fullCSS = fs.readFileSync(cssPath, "utf8");
    const parts = [];
    const reset = fullCSS.match(/\*,:before,:after\{[^}]+\}/);
    if (reset) parts.push(reset[0]);
    const root = fullCSS.match(/:root\{[^}]+\}/);
    if (root) parts.push(root[0]);
    for (const dm of fullCSS.matchAll(/\.dark\{[^}]+\}/g)) parts.push(dm[0]);
    const htmlBase = fullCSS.match(/(?:^|[\s,])html\{([^}]+)\}/);
    if (htmlBase) parts.push("html{" + htmlBase[1] + "}");
    const bodyBase = fullCSS.match(/(?:^|[\s,])body\{([^}]+)\}/);
    if (bodyBase) parts.push("body{" + bodyBase[1] + "}");
    parts.push("html{background-color:hsl(0 0% 98%)}html.dark{background-color:hsl(220 25% 6%)}");
    _criticalCSS = parts.join("").replace(/\s{2,}/g, " ").trim();
  } catch(e) {
    _criticalCSS = "";
  }
  return _criticalCSS;
}

for (const post of posts) {
  const dir  = path.join(DIST, "post");
  fs.mkdirSync(dir, { recursive: true });

  const url  = `${BASE_URL}/post/${post.slug}`;
  const CATEGORY_LABELS = { ia: "Inteligência Artificial", invest: "Investimentos", geek: "Geek & Games", otaku: "Otaku" };
  const categoryLabel = CATEGORY_LABELS[post.category] || post.category;
  // Find matching image asset
  const slug = post.slug.replace(/-2026$/, "");
  // Explicit slug→asset-prefix overrides for slugs whose prefix doesn't match the image name
  const SLUG_ASSET_OVERRIDES = {
    "crimson-desert-guia-iniciantes-dicas":         "crimson-desert-iniciantes",
    "crimson-desert-melhores-equipamentos-inicio":  "crimson-desert-equipamentos",
    "tsukimichi-moonlit-fantasy-guia-completo":     "tsukimichi",
    "mugen-gacha-level-9999-traicao-dungeon":       "mugen-gacha",
    "kizoku-tensei-noble-reincarnation-guia":       "kizoku-tensei",
    "hell-mode-gamer-isekai-guia-completo":         "hell-mode",
    "isekai-nonbiri-nouka-farming-life-guia":       "isekai-nonbiri-nouka",
    "maousama-retry-demon-lord-guia-completo":      "maousama-retry",
    "okiraku-ryoushu-territory-defense-guia":       "okiraku-ryoushu",
    "solo-leveling-guia-completo-temporadas":       "solo-leveling",
  };
  const assetPrefix = SLUG_ASSET_OVERRIDES[post.slug] || slug;
  // Match Vite-hashed asset to slug using LONGEST-MATCH semantics.
  // Strips Vite hash suffix (e.g. "crimson-desert-bosses-Cm-pQ51J.webp" → "crimson-desert-bosses")
  // then checks slug.startsWith(base). Longest match wins to prevent cross-matches like
  // "crimson-desert-builds" incorrectly matching "crimson-desert-bosses-guia-chefes".
  let img = undefined;
  let imgBestLen = 0;
  for (const f of assetFiles) {
    if (!/\.(webp|jpg|png)$/.test(f)) continue;
    if (f.startsWith(assetPrefix)) { img = f; break; }
    const parts = f.replace(/\.(webp|jpg|png)$/, "").split("-");
    for (let i = parts.length; i >= 1; i--) {
      const base = parts.slice(0, i).join("-");
      const endsWithNumber = /\d$/.test(base);
      const minLen = endsWithNumber ? 4 : 8;
      if (base.length >= minLen && slug.startsWith(base) && base.length > imgBestLen) {
        imgBestLen = base.length;
        img = f;
        break;
      }
    }
  }
  // Prefere o JPEG leve gerado por generate-og-images.mjs (WhatsApp e outros
  // crawlers de prévia não executam JS e ignoram WebP pesado).
  const ogLight = path.join(DIST, "assets", "og", `${post.slug}.jpg`);
  const ogImg = fs.existsSync(ogLight)
    ? `${BASE_URL}/assets/og/${post.slug}.jpg`
    : img
      ? `${BASE_URL}/assets/${img}`
      : `${BASE_URL}/og-image.png`;

  const inject = `
    <title>${e(clamp(post.title, 60 - " | VICIO<CODE>".length))} | VICIO&lt;CODE&gt;</title>
    <meta name="description" content="${e(clamp(post.excerpt, 160))}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:title" content="${e(post.title)}" />
    <meta property="og:description" content="${e(clamp(post.excerpt, 160))}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:type" content="article" />
    <meta property="og:image" content="${ogImg}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${e(post.title)}" />
    <link rel="alternate" type="application/rss+xml" title="VICIO&lt;CODE&gt; — feed RSS" href="${BASE_URL}/feed.xml" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${e(post.title)}" />
    <meta name="twitter:description" content="${e(post.excerpt)}" />
    <meta name="twitter:image" content="${ogImg}" />
    <meta name="twitter:image:alt" content="${e(post.title)}" />
    <meta property="article:published_time" content="${post.date}T00:00:00Z" />
    <link rel="preload" as="image" href="${ogImg}" fetchpriority="high" />
    <script type="application/ld+json">${JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "headline": post.title,
      "description": post.excerpt,
      "url": url,
      "datePublished": post.date + "T09:00:00-03:00",
      "dateModified": post.date + "T09:00:00-03:00",
      "image": { "@type": "ImageObject", "url": ogImg, "width": 1200, "height": 630 },
      "author": { "@type": "Person", "name": "Marcos Amaral", "url": "https://viciocode.com/autor/marcos-amaral" },
      "publisher": {
        "@type": "Organization",
        "name": "VICIO<CODE>",
        "url": "https://viciocode.com",
        "logo": { "@type": "ImageObject", "url": "https://viciocode.com/icon-192x192.png" }
      },
      "mainEntityOfPage": { "@type": "WebPage", "@id": url },
      "isAccessibleForFree": true,
      "articleSection": categoryLabel,
      "inLanguage": "pt-BR"
    }, null, 0)}</script>
    <script type="application/ld+json">${JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {"@type":"ListItem","position":1,"name":"VICIO<CODE>","item":{"@type":"Thing","@id":"${BASE_URL}"}},
        {"@type":"ListItem","position":2,"name":"${categoryLabel}","item":{"@type":"Thing","@id":"${BASE_URL}/${post.category}"}},
        {"@type":"ListItem","position":3,"name":"${e(post.title)}","item":{"@type":"Thing","@id":"${url}"}}
      ]
    }, null, 0)}</script>`;

  // Apply critical CSS: make full CSS non-blocking, inline critical styles
  let html = stripped.replace("</head>", `${inject}\n${staticShellHead}\n  </head>`);
  
  // Find the blocking CSS link Vite generated and make it non-blocking
  html = html.replace(
    /<link rel="stylesheet" crossorigin href="(\/assets\/index-[^"]+\.css)">/,
    (_, cssHref) => {
      const critical = extractCriticalCSS(cssHref);
      return [
        critical ? `<style id="critical-css">${critical}</style>` : "",
        `<link rel="preload" href="${cssHref}" as="style" onload="this.onload=null;this.rel='stylesheet'">`,
        `<noscript><link rel="stylesheet" href="${cssHref}"></noscript>`,
      ].filter(Boolean).join("\n    ");
    }
  );
  
  const body = extractArticleHtml(routeMap[`/post/${post.slug}`]);
  if (!body) throw new Error(`Texto estático ausente: ${post.slug}`);
  withBody++;
  const staticArticle = `<article id="static-article"><h1>${e(post.title)}</h1><p>${e(post.excerpt)}</p>${body}<section><h2>Leia também</h2>${postListing(posts.filter(p => p.category === post.category && p.slug !== post.slug).slice(0, 3))}</section><p>Por Marcos Amaral — VICIO&lt;CODE&gt;</p></article>`;
  html = html.replace('<div id="root"></div>', `<div id="root">${staticShell(staticArticle)}</div>`);
  fs.writeFileSync(path.join(dir, `${post.slug}.html`), html, "utf8");
}

console.log(`✅ Generated ${posts.length} post HTML files in dist/post/ (${withBody} com texto estático)`);

// ── Gera HTMLs estáticos para páginas de região (/regiao/<slug>) ──────────────
// Necessário para indexação correta pelo Googlebot (site é SPA, sem SSR)
const REGIONS = [
  {
    slug: "pailune",
    title: "Pailune — Guia Completo da Região Norte Gelada | Crimson Desert",
    description: "Guia completo de Pailune em Crimson Desert: mapa da região, bosses Saigord Staglord e White Horn, Skoghorn Tribe, Silver Wolf Mountain, clima ártico e dicas de exploração no norte de Pywel.",
    image: "/assets/crimson-desert-regiao-pailune.webp",
  },
  {
    slug: "hernand",
    title: "Hernand — Guia Completo da Área Inicial | Crimson Desert",
    description: "Guia completo de Hernand em Crimson Desert: cidades Calphade e Beighen, bosses Kearush, Reed Devil e Matthias, clã Greymane, Scholastone Institute e dicas de exploração.",
    image: "/assets/crimson-desert-regiao-hernand.webp",
  },
  {
    slug: "demeniss",
    title: "Demeniss — Guia Completo da Capital Política | Crimson Desert",
    description: "Guia completo de Demeniss em Crimson Desert: cidade de Caliburn, Fort Ironclad, Golden Plains, bosses Lucian Bastier, T'rukan e Ator Antumbra, Casas Thorel e Byron.",
    image: "/assets/crimson-desert-regiao-demeniss.webp",
  },
  {
    slug: "delesyia",
    title: "Delesyia — Guia Completo da Região Industrial | Crimson Desert",
    description: "Guia completo de Delesyia em Crimson Desert: Sky Fortress, Golden Star boss, Myurdin forma final, Hexe Marie, Porto de Gorthak, Steel Mountains e dicas endgame.",
    image: "/assets/crimson-desert-regiao-delesyia.webp",
  },
  {
    slug: "crimson-desert",
    title: "Crimson Desert (Região) — Guia do Deserto de Pywel",
    description: "Guia completo da região Crimson Desert: Forebearer's Barrens, Urdavah, Tashkalp, bosses Tarandus, Muskan, Priscus e Crookrock Walker, lore das civilizações extintas.",
    image: "/assets/crimson-desert-regiao-crimson-desert.webp",
  },
];

for (const region of REGIONS) {
  const dir = path.join(DIST, "regiao");
  fs.mkdirSync(dir, { recursive: true });

  const url       = `${BASE_URL}/regiao/${region.slug}`;
  // Resolve o asset com hash gerado pelo Vite (o caminho literal não existe no dist).
  const baseName  = region.image.replace(/^\/assets\//, "").replace(/\.(webp|jpg|png)$/, "");
  const hashed    = assetFiles.find((f) => f.startsWith(baseName + "-") || f === baseName + ".webp");
  const imgAbs    = region.image.startsWith("http")
    ? region.image
    : hashed
      ? `${BASE_URL}/assets/${hashed}`
      : `${BASE_URL}/og-image.png`;
  const titleSafe = e(clamp(region.title, 60));
  const descSafe  = e(clamp(region.description, 160));

  const html = stripped
    .replace("</head>", `  <title>${titleSafe}</title>
  <meta name="description" content="${descSafe}">
  <meta property="og:title" content="${titleSafe}">
  <meta property="og:description" content="${descSafe}">
  <meta property="og:url" content="${url}">
  <meta property="og:type" content="article">
  <meta property="og:image" content="${imgAbs}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${titleSafe}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${titleSafe}">
  <meta name="twitter:description" content="${descSafe}">
  <meta name="twitter:image" content="${imgAbs}">
  <meta name="twitter:image:alt" content="${titleSafe}">
  <link rel="canonical" href="${url}">
</head>`);

  fs.writeFileSync(path.join(dir, `${region.slug}.html`), html, "utf8");
}
console.log(`✅ Generated ${REGIONS.length} region HTML files in dist/regiao/`);
