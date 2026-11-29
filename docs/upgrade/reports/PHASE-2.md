PHASE 2 REPORT

Done:
- Added trailing slashes to every internal page link (`[a]` counter 2753 -> 0).
- Root URL is now a 301 to `/en/`, served by a static noindex language chooser.
- All 332 games / 95 GPUs / 104 CPUs are server-rendered as real `<a href>` cards under H2 group headings; JS only filters/sorts by toggling `hidden`.
- Added 3 cyclic sibling links to every detail template: inbound links min 4, median 4.
- `meta.json` holds the git-derived data-change date; sitemap `lastmod` now uses real dates (4 distinct values).
- Removed SearchAction, duplicate Organization and templated FAQPage JSON-LD.
- Truthful titles/descriptions in 5 locales; duplicate game titles made distinct.
- Replaced the precaching service worker with a self-removing one and removed its registration.
- `llms.txt` is generated at build time from the data (332 games, no drift).

Files changed:
- `src/pages/index.astro`, `public/_redirects`, `public/sw.js`, `public/llms.txt` (deleted), `src/pages/llms.txt.ts` (new)
- `src/pages/[locale]/{games,benchmarks/gpu,benchmarks,cpu}/index.astro` and three `[slug].astro` detail templates
- `src/components/FeatureGrid.astro`, header/footer/hero components, `src/data/blog.json`, `src/data/games.json`, `src/data/meta.json` (new)
- `src/i18n/translations.js`, `src/layouts/Layout.astro`, `astro.config.mjs`, `scripts/lint-innerhtml.mjs`
- `docs/upgrade/{PROGRESS.md,HUMAN-TODO.md,OPEN-QUESTIONS.md}`

Gate results:
- `npm run audit` -> `[a] structure: 0 pages have non-slash-terminated internal page links`
- `grep -o '<lastmod>...' dist/sitemap-0.xml | sort -u | wc -l` -> `4`
- `npm run audit` -> `[c] JSON-LD @types: WebSite=2752, Organization=2752, BreadcrumbList=2675, VideoGame=1660, BlogPosting=20, FAQPage=5`
- Duplicate-title errors 30 -> 0; inbound detail links min 4 / median 4
- `grep -rn serviceWorker src` -> empty; `npm run build` -> `2753 page(s) built`; `npm run check` -> `0 errors`

NOT VERIFIED / needs human:
- 1200x630 og image: not generated (sharp absent); manual step in HUMAN-TODO.md.
- CSP and Lighthouse remain NOT VERIFIED from Phase 1.

Risks and follow-ups:
- Root chooser self-canonicals to `/` (ruling recorded) because canonical `/en/` collided with the real home.
- Templated FAQ is still visible on detail pages (JSON-LD removed only).
- `audit:strict` still fails on month-year literals until Phase 4.
- Screenshot-based visual check of the new listing layouts was not possible.

Commits:
- `fd2a36a` phase-2.1: make every internal page link end with a slash
- `841ad5e` phase-2.2: make root a 301 redirect with static language chooser
- `13be5e1` phase-2.3: server-render all listing cards with real links
- `62cadac` phase-2.4: emit real sitemap lastmod dates from meta.json
- `133e4c9` phase-2.5: remove SearchAction, duplicate Organization and templated FAQ JSON-LD
- `291d345` phase-2.6: use truthful titles and descriptions in all locales
- `b23de8d` phase-2.7: give duplicate game pages distinct titles
- `243ad83` phase-2.9: replace precaching service worker with a self-removing one
- `b48dfce` phase-2.10: generate llms.txt at build time from data
- 20dc854 phase-2.report: save Phase 2 report and ledger
