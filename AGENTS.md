# Architecture Rules

- Keep dynamic and authenticated features on Hostinger PHP/MySQL; do not introduce another backend because production depends on `public/api.php` and the Hostinger database.
- Keep authentication in Secure, HttpOnly, SameSite cookies and derive user identity server-side because client-provided identities are forgeable.
- Keep provider credentials in Hostinger `/public_html/.env.php`; store only its cron caller secret in GitHub Actions secrets, never in source or browser storage, because both callers must stay private.
- Serve public market history from an atomically published validated snapshot, including partial real series with explicit gaps; only the protected Hostinger cron may call providers, because missing dates must not hide valid prices.
- Run history recovery inside the protected cron before responding, inspect missing dates rather than only counts, and share the budget across provider groups so interrupted background work and stale rows cannot silently stop recovery.
- Register each new editorial post in `posts.ts` and `App.tsx`, then derive SEO, sitemaps and feeds from that single post record to prevent metadata drift.
- Public snapshot reads never create schemas or assemble snapshots; validate all expected asset identities and every available price, retaining previous valid points because gaps must not erase history.
- Release PHP API changes through a controlled Hostinger upload with private rollback backups alongside matching frontend revisions because the automated FTP deployment deliberately preserves `api.php`.
- Prepare Hostinger releases with Node.js 22 and npm install in GitHub Actions, then upload only validated dist output; this tolerates the environment's stale npm lockfile without publishing source files.
- Upload Hostinger releases with `scripts/deploy-hostinger-ftp.sh` (lftp over FTPS, size verification, curl repair of incomplete files), because the FTP deploy action dropped connections mid-transfer.
- Generate sharing JPEGs with the project Sharp dependency, not external ImageMagick commands, so clean GitHub runners can prepare the release.
- Keep weekly ranking failures distinct from empty results and retain validated rankings with a stale notice because service outages must not erase real reading counts.
- Start Google OAuth before database initialization; keep account lookup and session issuance database-backed because authorization URL generation must not depend on unrelated MySQL availability.- Article heading/body/box font sizes come from the unlayered "Padrão tipográfico" block at the end of `src/index.css` (CSS variables); do not size article h2/h3 per post, because one site-wide standard must override per-article utilities.

- Generate crawlable editorial HTML from the same TSX and post registry, preserving literal data, links and references; fail on missing article text to prevent empty Hostinger pages.
- Keep analytics/advertising consent per purpose in `src/lib/consent.ts`, before external tags; use the AdSense ownership meta tag during review and keep ad units disabled until approval.
- Generate redirect rules in the `vite.config.ts` htaccess plugin, because it overwrites `public/.htaccess` in `dist/`.

- Populate the Star Wars portal from post slugs beginning with `star-wars-`, including its static listing, so new articles appear without duplicating records.
- Keep Star Wars films, series and animations in `src/data/starWarsCatalog.ts` as the single literal-data source for both React and static HTML, with an official URL per title so dates and credits stay verifiable.

- Let GitHub schedule the protected Hostinger refresh and a public daily health check, and embed only validated public history at release time with cached fallback, because visitors must never initiate recovery or wait for providers.
- Derive the social campaign manifest from literal post metadata and exact imported covers; share queue/artwork helpers between the panel and Sharp release generator, keeping planning separate from future MySQL delivery states to prevent fabricated publication status.
- Persist Instagram delivery and campaign activation in Hostinger MySQL, require admin or cron authentication, and block ambiguous publish results instead of retrying; an opt-in real test gates automation to prevent duplicates and accidental posts.

- Generate eight-second H.264/AAC vertical Reels with an original procedural soundtrack, selecting the next archive batch from authenticated Hostinger states and all new registry posts; require a separate Reel test before activation so image-test success cannot enable untested video delivery.

- Track the soundtrack version per Instagram container and preserve confirmed delivery history before an explicit admin test repeat; older audio must not certify a new audio test or be retried ambiguously.
