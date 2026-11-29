PHASE 7 REPORT

Done:
- 7.1 The 4 blog posts moved from `blog.json` HTML strings to `src/content/blog/*.md` with frontmatter (title, description, published/modified dates, author, games, gpus, sources, draft). Body text migrated verbatim (checked byte-for-byte for the first post).
- Blog detail pages now show byline, published/last-updated dates, a table of contents, a Sources list and BlogPosting JSON-LD with the real author and dateModified. Drafts are not built.
- 7.2 `docs/MEASURING.md` documents a repeatable human method; `scripts/import-measured.mjs` converts a CSV to `measured.json` and runs the validator. No rows were created (HI-4).
- 7.3 `scripts/similarity.mjs` applies the 0.40 shingle-similarity / 300-word / 40%-computed gate and reports per template.
- 7.4 150 English answer pages: 30 "best GPU", 30 "vs", 90 "can it run". Verdicts are computed from real data; links go to 2+ hubs; no measured rows exist yet. Thin/failing pages get noindex and are excluded from the sitemap.
- 7.5 GPU detail pages now have 11 unique internal links (similar, upgrades, 60+ games).
- 7.6 Detail pages show "Data last changed" from `meta.json`; root/404/500 hreflang alternates removed, making the strict audit clean for the first time.

Files changed:
- `src/content/blog/*.md` (new), `src/content.config.ts` (new), `src/data/blog.json` (deleted), `src/data/blog-dates.json` (new)
- `src/pages/[locale]/blog/{index,[slug]}.astro`, `src/pages/llms.txt.ts`, `src/data/answers.js` (new), `src/pages/en/answers/[slug].astro` (new)
- `scripts/similarity.mjs` (new), `scripts/import-measured.mjs` (new), `docs/MEASURING.md` (new), `package.json`
- `src/components/{Footer,LanguageSwitcher}.astro`, `src/layouts/Layout.astro`, `src/config/indexing.ts`, `astro.config.mjs`, 3 detail templates, upgrade docs

Gate results:
- `npm run similarity` -> `answer pages=150 words min/med=365/404 similarity=0.368 thin=0 generic=0 PASS`
- `npm run build` -> `2903 page(s) built in 11.24s` (was 2753)
- `npm run check` -> `0 errors, 0 warnings, 63 hints`
- `npm run audit:strict` -> `Summary: 0 error(s), 26 warning(s)` / `STRICT: PASS`
- `npm run audit` -> `[f] sitemap: 776 locs, 0 indexable pages missing`
- GPU detail page internal links: `unique internal links 11`

NOT VERIFIED / needs human:
- Blog post sources[] are empty because the human supplied none; pages state that plainly. Human should add sources where real ones exist.
- "30 most popular games" uses the first 30 entries in `games.json`; no popularity metric exists in the data.
- Full Lighthouse median-of-3/desktop table for Phase 9; single mobile runs from Phase 6 remain the only measurements.
- Visual review of 150 new answer pages and the new blog byline/TOC layout.

Risks and follow-ups:
- Answer-page computed-content metric is sentence-based (values + data terms), documented as a ruling; the shingle-similarity threshold is still independently enforced.
- `blog-dates.json` is a metadata mirror of frontmatter; regenerate it if post dates change.
- Content collection posts keep `{locale}` placeholders, replaced at render time for all five locales.

Commits:
- `96d5781` phase-7.1: move posts to a content collection with real metadata
- `e8c978a` phase-7.2: add measured-data method and CSV importer
- `4b1944a` phase-7.3: add sibling similarity and thin-content gate
- `cb5f2ca` phase-7.4: generate 150 quality-gated English answer pages
- `72d2beb` phase-7.5-6: add detail links, real dates and fix root hreflang
- `5c3af71` phase-7.report: save Phase 7 report and ledger
