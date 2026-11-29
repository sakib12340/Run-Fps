PHASE 3 REPORT

Done:
- Added `src/config/indexing.ts` with `INDEX_NON_EN_DETAIL = false`, `templateFromPath()` and `isIndexable()`.
- Layout emits `noindex, follow` on de/fr/es/pt detail pages; en detail pages keep self + x-default hreflang; noindex detail pages emit no hreflang.
- Sitemap filter excludes all non-indexable URLs: 2,751 -> 627 locs.
- Language switcher unchanged, so translated detail pages remain linked and usable.
- Documented policy, evidence and the flip rule in `docs/upgrade/INDEXING.md`.

Files changed:
- `src/config/indexing.ts` (new), `src/layouts/Layout.astro`, `astro.config.mjs`
- `docs/upgrade/INDEXING.md` (new), `docs/upgrade/HUMAN-TODO.md`

Gate results:
- `grep -o '<loc>' dist/sitemap-0.xml | wc -l` -> `627` (before: 2751)
- `node /tmp/opencode/checkalt-noindex.cjs` -> `hreflang links to noindex pages: 0`
- `npm run audit` -> `Summary: 2775 error(s), 26 warning(s)`; hreflang errors stayed at 10 (pre-existing 404/500 pages)
- `npm run build` -> `2753 page(s) built`; `npm run check` -> `0 errors, 0 warnings, 42 hints`

NOT VERIFIED / needs human:
- Search Console resubmission of `/sitemap-index.xml` after deploy (manual step in HUMAN-TODO.md).
- Lighthouse and CSP remain NOT VERIFIED.

Risks and follow-ups:
- The 404/500 pages still have 10 hreflang reciprocity errors; they are not part of this phase's gate.
- Noindex translated detail pages stay crawlable via links; recrawl takes weeks.
- No visual screenshots were taken.

Commits:
- `d0c40fd` phase-3.1-3: noindex translated detail pages and trim sitemap
- `c35d32a` phase-3.5: document the indexing policy and flip rule
- `738953e` phase-3.report: save Phase 3 report and ledger
