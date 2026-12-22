import { defineConfig, type Plugin } from "vite";
import { componentTagger } from "lovable-tagger";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";
import { VitePWA } from "vite-plugin-pwa";
import { validSnapshot } from "./scripts/lib-history-data.mjs";
import { ViteImageOptimizer } from "vite-plugin-image-optimizer";

// ── LCP preload images ────────────────────────────────────────────────────────
// Source asset names (without hash) for the 4 carousel slides (one per category).
// The plugin finds the hashed filename at build time and injects <link rel="preload">
// so the browser fetches them before parsing JS — critical for LCP score.
const LCP_IMAGE_PATTERNS = [
  "ia-brasil-adocao-2026",          // ia   (latest: 03 Abr 2026)
  "fiis-defensivos-abril-2026",     // invest (latest: 03 Abr 2026)
  "crimson-desert-personagens",     // geek  (latest: 04 Abr 2026)
  "solo-leveling",                  // otaku (latest: 29 Mar 2026)
  "cotacoes-tempo-real",            // /cotacoes page hero
  "historico-cotacoes",             // /historico-cotacoes page hero
];

function lcpPreloadPlugin(): Plugin {
  return {
    name: "lcp-preload",
    apply: "build",
    closeBundle() {
      const distPath = path.resolve(__dirname, "dist");
      const indexPath = path.join(distPath, "index.html");
      if (!fs.existsSync(indexPath)) return;

      const assetsDir = path.join(distPath, "assets");
      const allAssets = fs.readdirSync(assetsDir);

      const preloadTags = LCP_IMAGE_PATTERNS
        .map((pattern) => allAssets.find((f) => f.startsWith(pattern) && f.endsWith(".webp")))
        .filter(Boolean)
        .map((f) => `  <link rel="preload" as="image" href="/assets/${f}" fetchpriority="high" type="image/webp">`)
        .join("\n");

      if (!preloadTags) return;

      let html = fs.readFileSync(indexPath, "utf8");
      // Inject just before </head>
      html = html.replace("</head>", `${preloadTags}\n</head>`);
      fs.writeFileSync(indexPath, html);
      console.log(`✅ LCP preload tags injected (${LCP_IMAGE_PATTERNS.length} images)`);
    },
  };
}

// Rollup chunk grouping: this project has many article routes loaded with
// React.lazy. Leaving every route as its own JS file creates hundreds of small
// assets and can make the preview uploader hit S3 request throttling. Grouping
// route chunks keeps lazy loading, but drastically reduces concurrent uploads.
function groupedManualChunks(id: string): string | undefined {
  const normalizedId = id.replace(/\\/g, "/");

  if (normalizedId.includes("/node_modules/")) {
    if (normalizedId.includes("framer-motion")) return "vendor-motion";
    if (normalizedId.includes("@tanstack/react-query")) return "vendor-query";
    if (normalizedId.includes("@radix-ui/")) return "vendor-ui";
    if (normalizedId.includes("lucide-react")) return "vendor-icons";
    if (
      normalizedId.includes("/react/") ||
      normalizedId.includes("/react-dom/") ||
      normalizedId.includes("/react-router-dom/")
    ) {
      return "vendor-react";
    }
    return "vendor";
  }

  const postMatch = normalizedId.match(/\/src\/pages\/posts\/([^/?]+)\.(tsx|ts|jsx|js)$/);
  if (postMatch) {
    const firstLetter = postMatch[1].charAt(0).toLowerCase();
    if (firstLetter >= "a" && firstLetter <= "f") return "posts-a-f";
    if (firstLetter >= "g" && firstLetter <= "m") return "posts-g-m";
    if (firstLetter >= "n" && firstLetter <= "s") return "posts-n-s";
    return "posts-t-z";
  }

  if (normalizedId.includes("/src/pages/regions/")) return "pages-regions";
  if (/\/src\/pages\/[^/]+\.(tsx|ts|jsx|js)$/.test(normalizedId)) return "pages-core";

  return undefined;
}


// Plugin: inline critical CSS + make full CSS non-blocking
function criticalCSSPlugin(): Plugin {
  return {
    name: "critical-css",
    apply: "build",
    closeBundle() {
      const distPath = path.resolve(__dirname, "dist");
      if (!fs.existsSync(distPath)) return;

      const indexPath = path.join(distPath, "index.html");
      if (!fs.existsSync(indexPath)) return;

      // Read the generated CSS
      const assetsDir = path.join(distPath, "assets");
      const cssFile = fs.readdirSync(assetsDir).find(f => f.match(/^index-.*\.css$/));
      if (!cssFile) return;

      const fullCSS = fs.readFileSync(path.join(assetsDir, cssFile), "utf8");

      // Extract critical above-fold CSS
      const criticalParts: string[] = [];
      // Tailwind reset
      const reset = fullCSS.match(/\*,:before,:after\{[^}]+\}/);
      if (reset) criticalParts.push(reset[0]);
      // :root variables
      const root = fullCSS.match(/:root\{[^}]+\}/);
      if (root) criticalParts.push(root[0]);
      // .dark overrides
      const darkMatches = fullCSS.matchAll(/\.dark\{[^}]+\}/g);
      for (const dm of darkMatches) criticalParts.push(dm[0]);
      // html/body base
      const html = fullCSS.match(/(?:^|[\s,])html\{([^}]+)\}/);
      if (html) criticalParts.push("html{" + html[1] + "}");
      const body = fullCSS.match(/(?:^|[\s,])body\{([^}]+)\}/);
      if (body) criticalParts.push("body{" + body[1] + "}");
      // Anti-FOUC backgrounds
      criticalParts.push("html{background-color:hsl(0 0% 98%)}html.dark{background-color:hsl(220 25% 6%)}");

      const criticalCSS = criticalParts.join("").replace(/\s{2,}/g, " ").trim();

      // Transform index.html: inline critical + make full CSS non-blocking
      let html_content = fs.readFileSync(indexPath, "utf8");
      const cssLink = `<link rel="stylesheet" crossorigin href="/assets/${cssFile}">`;
      const nonBlockingCSS = [
        `<style id="critical-css">${criticalCSS}</style>`,
        `<link rel="preload" href="/assets/${cssFile}" as="style" onload="this.onload=null;this.rel='stylesheet'">`,
        `<noscript><link rel="stylesheet" href="/assets/${cssFile}"></noscript>`,
      ].join("\n    ");

      html_content = html_content.replace(cssLink, nonBlockingCSS);
      fs.writeFileSync(indexPath, html_content);
      console.log("✅ Critical CSS inlined, full CSS non-blocking");
    },
  };
}

// Plugin to generate .htaccess in dist folder for Apache (Hostinger)
function htaccessPlugin(): Plugin {
  return {
    name: "generate-htaccess",
    apply: "build",
    closeBundle() {
      const htaccess = `# Force correct MIME types (required for ES modules on Hostinger)
<IfModule mod_mime.c>
  AddType application/javascript .js .mjs
  AddType text/css .css
  AddType image/webp .webp
  AddType font/woff2 .woff2
</IfModule>

# Security headers
<IfModule mod_headers.c>
  Header set X-Content-Type-Options "nosniff"
  Header set X-Frame-Options "SAMEORIGIN"
  Header set Cross-Origin-Opener-Policy "same-origin-allow-popups"
  Header set Cross-Origin-Resource-Policy "cross-origin"
  Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()"
  Header always set Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' https://*.googlesyndication.com https://pagead2.googlesyndication.com https://partner.googleadservices.com https://www.googletagservices.com https://tpc.googlesyndication.com https://www.gstatic.com https://www.googletagmanager.com https://*.googletagmanager.com https://www.google-analytics.com https://ssl.google-analytics.com https://fundingchoicesmessages.google.com; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob: https:; connect-src 'self' https://*.googlesyndication.com https://www.googletagmanager.com https://*.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://region1.google-analytics.com https://*.analytics.google.com https://stats.g.doubleclick.net https://*.doubleclick.net https://fundingchoicesmessages.google.com; frame-src 'self' https://googleads.g.doubleclick.net https://*.doubleclick.net https://*.googlesyndication.com https://tpc.googlesyndication.com https://www.googletagmanager.com https://fundingchoicesmessages.google.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; upgrade-insecure-requests"
</IfModule>

<FilesMatch "^\.env\.php$|composer\.(json|lock)$|package(-lock)?\.json$|bun\.lockb?$">
  Require all denied
</FilesMatch>

# Processar arquivos PHP antes de qualquer reescrita
<FilesMatch "^(api|google-auth)\\.php$">
  SetHandler application/x-httpd-php
</FilesMatch>

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # Canonicalização: www e http → https://viciocode.com em um único 301
  RewriteCond %{HTTP_HOST} ^www\\.viciocode\\.com\\.?(:\\d+)?$ [NC,OR]
  RewriteCond %{SERVER_NAME} ^www\\.viciocode\\.com$ [NC]
  RewriteRule ^ https://viciocode.com%{REQUEST_URI} [R=301,L,NE]
  RewriteCond %{HTTPS} !=on
  RewriteCond %{HTTP:X-Forwarded-Proto} !https
  RewriteCond %{HTTP_HOST} !^localhost [NC]
  RewriteRule ^ https://viciocode.com%{REQUEST_URI} [R=301,L,NE]

  # Excluir arquivos PHP do SPA fallback (com ou sem query string)
  RewriteRule ^api\\.php$ - [L,QSA]
  RewriteRule ^google-auth\\.php$ - [L,QSA]

  # Bloquear acesso direto ao diretório de cache do PHP
  RewriteRule ^cache/ - [F,L]

  # Serve index.html file directly (avoid 403 on Hostinger when folder exists)
  RewriteCond %{REQUEST_FILENAME}.html -f
  RewriteRule ^(.+?)/?$ $1.html [L]

  # SPA fallback — redirect all non-file/non-dir requests to index.html
  RewriteRule ^index\\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>

# ── Cache: hashed assets (JS/CSS/fonts/images) → 1 year immutable
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/jpeg "access plus 1 year"
  ExpiresByType image/png "access plus 1 year"
  ExpiresByType image/webp "access plus 1 year"
  ExpiresByType image/svg+xml "access plus 1 year"
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType font/woff2 "access plus 1 year"
  ExpiresByType font/woff "access plus 1 year"
  # HTML — short cache so new deploys propagate fast
  ExpiresByType text/html "access plus 0 seconds"
</IfModule>

# Cache-Control: immutable for hashed Vite assets (never revalidate)
<IfModule mod_headers.c>
  <FilesMatch "\\.(js|css|woff2|woff)$">
    Header append Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  <FilesMatch "\\.(webp|jpg|jpeg|png|svg|ico)$">
    Header append Cache-Control "public, max-age=31536000"
  </FilesMatch>
  # HTML must revalidate on every request
  <FilesMatch "\\.html$">
    Header set Cache-Control "no-cache, must-revalidate"
  </FilesMatch>
  # Service Worker / manifest — nunca cachear
  <FilesMatch "^(sw|service-worker|push-handler|registerSW)\\.js$">
    Header set Cache-Control "no-cache, no-store, must-revalidate"
  </FilesMatch>
  <FilesMatch "^(manifest\\.webmanifest|manifest\\.json)$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
</IfModule>

# Brotli compression (preferred, ~20% better than gzip)
<IfModule mod_brotli.c>
  AddOutputFilterByType BROTLI_COMPRESS text/html text/css application/javascript application/json image/svg+xml font/woff2
</IfModule>

# Gzip compression (fallback when Brotli unavailable)
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml font/woff2
</IfModule>
`;
      const distPath = path.resolve(__dirname, "dist/.htaccess");
      if (fs.existsSync(path.resolve(__dirname, "dist"))) {
        fs.writeFileSync(distPath, htaccess);
      }
    },
  };
}

function historyBootstrapDefine(): string {
  try {
    const file = process.env.HISTORY_BOOTSTRAP_FILE;
    const value = file ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
    return JSON.stringify(validSnapshot(value) ? value : null);
  } catch { return "null"; }
}

export default defineConfig(({ mode }) => ({
  define: { __HISTORY_BOOTSTRAP__: historyBootstrapDefine() },
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
    ViteImageOptimizer({
      // JPEG: qualidade 82% — bom balanço visual/tamanho
      jpg: { quality: 82 },
      jpeg: { quality: 82 },
      // WebP: qualidade 82% — formato moderno, ~30% menor que JPEG
      webp: { quality: 82 },
      // PNG: só comprime assets grandes, não os ícones PWA (já são pequenos e ficariam maiores)
      png: { quality: 90 },
      // SVG: usa svgo para limpar SVGs
      svg: {
        plugins: [
          { name: "removeComments" },
          { name: "removeEmptyAttrs" },
          { name: "removeUselessDefs" },
        ],
      },
      // Exclui arquivos que ficam maiores após otimização ou que não devem ser alterados
      exclude: [
        "icon-192x192.png",
        "icon-512x512.png",
        "favicon.ico",
        "og-image.jpg",
      ],
      includePublic: true,
    }),
    VitePWA({
      // "prompt" allows us to show a custom notification before applying the update
      registerType: "prompt",
      // Inject the virtual module so we can use useRegisterSW in the app
      injectRegister: "auto",
      // Nunca registrar um Service Worker na prévia: o Vite/HMR deve sempre
      // mostrar a versão mais recente após cada alteração feita no projeto.
      devOptions: {
        enabled: false,
      },
      workbox: {
        // Importa handlers customizados de Web Push (push + notificationclick)
        importScripts: ["/push-handler.js"],
        // Precache shell assets — JS/CSS/fonts/SVG bundles (hashed → safe to cache long-term)
        // Inclui offline.html para servir como fallback quando rota não cacheada é acessada offline
        globPatterns: ["**/*.{js,css,woff2,woff,svg,ico}", "index.html", "offline.html"],
        // Increase precache file size limit to 5 MB (default is 2 MB) — our bundle has multiple chunks
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        skipWaiting: false,   // Controlled via PWAUpdatePrompt — user confirms update
        clientsClaim: false,  // CRITICAL: false prevents new SW claiming tabs with old HTML
                              // clientsClaim:true + skipWaiting:false = removeChild crash
                              // (new SW claims tab, but tab has HTML from old SW → DOM mismatch)
        // Routes that should NEVER be served from cache (must always hit network)
        navigateFallback: "index.html",
        navigateFallbackDenylist: [/^\/api\.php/, /^\/google-auth\.php/, /^\/auth\/google/],
        // Runtime caching — makes the app work offline
        runtimeCaching: [
          {
            // HTML pages (navigation requests) — network-first, fallback to cache, then offline.html
            // maxEntries: 300 cobre 125 posts + estáticas + margem para novos posts
            // maxAgeSeconds: 365 dias — posts escolhidos pelo usuário devem persistir
            // até ele limpar manualmente via /configuracoes/offline
            urlPattern: ({ request }) => request.mode === "navigate",
            handler: "NetworkFirst",
            options: {
              cacheName: "pages-cache",
              // 10s: evita servir HTML antigo (com hashes de JS já removidos do
              // servidor após deploy) só porque a rede móvel está lenta → tela preta
              networkTimeoutSeconds: 10,
              expiration: { maxEntries: 300, maxAgeSeconds: 365 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [0, 200] },
              // Shell do SPA: garante que o React sempre inicializa offline e
              // consegue redirecionar para /leitura-offline
              precacheFallback: { fallbackURL: "index.html" },
            },

          },
          {
            // Images (WebP/PNG/JPG) — cache-first, long TTL
            // 500 entradas, 365 dias — imagens de posts escolhidos pelo usuário
            // devem persistir até limpeza manual via /configuracoes/offline
            urlPattern: /\.(?:webp|png|jpg|jpeg|svg|ico|gif)$/i,
            handler: "CacheFirst",
            options: {
              cacheName: "images-cache",
              expiration: { maxEntries: 500, maxAgeSeconds: 365 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // Fonts — cache-first, very long TTL
            urlPattern: /\/fonts\//i,
            handler: "CacheFirst",
            options: {
              cacheName: "fonts-cache",
              expiration: { maxEntries: 20, maxAgeSeconds: 365 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // PHP API — apenas dados PÚBLICOS e de leitura entram em cache.
            // Dados de usuário (favoritos, alertas, perfil, comentários) NUNCA
            // são cacheados: SWR devolvia a lista antiga e dava a impressão de
            // que favoritar não funcionava.
            urlPattern: ({ url, request }) => {
              if (!url.pathname.endsWith("/api.php")) return false;
              if (request.method !== "GET") return false;
              const action = url.searchParams.get("action") ?? "";
              return ["rates", "crypto", "b3", "all", "history", "history_multi", "top_posts"].includes(action);
            },
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "php-api-cache",
              expiration: { maxEntries: 80, maxAgeSeconds: 24 * 60 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // Demais chamadas ao api.php (usuário/mutações) — sempre rede
            urlPattern: /\/api\.php/i,
            handler: "NetworkOnly",
          },

          {
            // External APIs (cotações fallback) — stale-while-revalidate
            urlPattern: /^https:\/\/(api\.coingecko\.com|brapi\.dev|query1\.finance\.yahoo\.com)/i,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "external-api-cache",
              expiration: { maxEntries: 30, maxAgeSeconds: 10 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      manifest: {
        name: "VICIO<CODE> - IA, Investimentos, Geek & Otaku",
        short_name: "VICIO<CODE>",
        description: "Seu portal definitivo para IAs, investimentos, cultura geek e o mundo otaku.",
        theme_color: "#0a0a0a",
        background_color: "#0a0a0a",
        display: "standalone",
        start_url: "/",
        scope: "/",
        lang: "pt-BR",
        launch_handler: {
          client_mode: "navigate-new",
        },
        icons: [
          { src: "/favicon.ico",      sizes: "64x64",      type: "image/x-icon" },
          { src: "/icon-192x192.png", sizes: "192x192",    type: "image/png",   purpose: "any" },
          { src: "/icon-512x512.png", sizes: "512x512",    type: "image/png",   purpose: "any" },
          { src: "/icon-512x512.png", sizes: "512x512",    type: "image/png",   purpose: "maskable" },
        ],
      },
    }),
    criticalCSSPlugin(),
    lcpPreloadPlugin(),
    htaccessPlugin(),
    mode === "development" && componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime"],
  },
  build: {
    target: "es2020",
    chunkSizeWarningLimit: 1000,
    minify: "esbuild",
    cssCodeSplit: true,
    // NOTE: manual chunking removed — it caused TDZ errors ("Cannot access 'A'
    // before initialization") on production builds due to circular deps between
    // vendor/vendor-react/vendor-ui chunks. Let Rollup auto-split.
    rollupOptions: {
      output: {},
    },
  },
}));
