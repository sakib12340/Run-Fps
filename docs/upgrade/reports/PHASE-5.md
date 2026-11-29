PHASE 5 REPORT

Done:
- 5.0 Recorded 40 golden engine outputs from the untouched engine BEFORE any change; committed `tests/golden.json`.
- 5.1 Kept one Inter file for weights 400-500, added fallback @font-face metrics, removed duplicate preloads; subsetting deferred (no pyftsubset, no system installs).
- 5.2 Removed the typewriter; the complete hero text is now in server HTML.
- 5.3 Replaced the scroll listener and setTimeout calls with an IntersectionObserver on a sentinel; the script is bundled.
- 5.4 Moved `engine.js` to `src/lib/engine.js`, removed all duplicate interpolation math, imported the single implementation in every consumer, removed the `/engine.js` header rule, and added 4 `node:test` tests plus `npm test` in CI.
- 5.5 Moved games/GPU/CPU data out of inline JSON into a trimmed, hashed, shared bundled chunk on the four tool pages.
- 5.6 Calculator option lists are built on first focus, keeping the initial DOM small.
- 5.8 Confirmed `_astro/*` immutable and HTML max-age=0 remain in `_headers`; engine rule removed.

Files changed:
- `src/lib/engine.js` (moved from `public/engine.js`), `src/lib/client-data.js` (new), `scripts/golden.mjs` (new), `tests/golden.json` (new), `tests/engine.test.mjs` (new)
- `src/components/HeroSection.astro`, `src/layouts/Layout.astro`, `src/styles/global.css`, `public/_headers`, `public/fonts/Inter-500.woff2` (deleted)
- 8 page templates under `src/pages/[locale]/`, `scripts/lint-innerhtml.mjs`, `package.json`, `.github/workflows/build.yml`
- `docs/upgrade/{PROGRESS.md,HUMAN-TODO.md}`

Gate results:
- `npm test` -> `tests 4 / pass 4 / fail 0`, including `golden.json outputs are unchanged`
- `npm run build` -> `2753 page(s) built in 10.41s`; `npm run check` -> `0 errors, 0 warnings, 49 hints`
- `npm run audit` -> `Summary: 10 error(s), 26 warning(s)` (only the pre-existing 404/500 hreflang errors); `[g] hosts: runfps.com`
- `wc -c < dist/en/calculator/index.html` -> `101034` (was 392,918 before 5.5, target <= 120,000)

Lighthouse before/after: NOT MEASURED here (no Chrome). Table: every mobile/desktop cell for home, calculator, game, GPU and blog is NOT MEASURED; manual protocol in `docs/upgrade/HUMAN-TODO.md`.

NOT VERIFIED / needs human:
- Lighthouse performance/CLS/DOM after the changes.
- CSS `always` vs `auto` experiment (5.7): kept `always`; manual steps in HUMAN-TODO.md.
- Font subsetting (5.1): pyftsubset absent; exact command in HUMAN-TODO.md.
- Browser check that lazy option lists and bundled data behave identically for all five locales.

Risks and follow-ups:
- `npm test` uses `tests/*.test.mjs`; `node --test tests/` is treated as a module path by this Node build.
- Fallback font metrics are heuristic; verify CLS when Chrome is available.
- `audit:strict` still fails on the 404/500 hreflang errors until a later fix.
- Golden outputs are unchanged; no engine bug was fixed in this refactor.

Commits:
- `534f65e` phase-5.0: record golden engine outputs before refactor
- `8269551` phase-5.1: keep one Inter file and add font fallback metrics
- `9b429b3` phase-5.2: render complete hero text without typewriter delay
- `2a0ce5d` phase-5.3: replace scroll listener with IntersectionObserver
- `3f5c9cf` phase-5.4: consolidate engine and verify golden outputs
- `d3b5e50` phase-5.5: move client data into shared bundled scripts
- `1d32fde` phase-5.6: build calculator option lists lazily
- `1f9889c` phase-5.report: save Phase 5 report and ledger
