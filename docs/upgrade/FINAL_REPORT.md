# RunFps upgrade — final report

Branch: `upgrade/all`, fast-forwarded to `main` and pushed to `origin/main` on 2026-11-30 at the human's request (no force push). Date: 2026-11-30 (final QA pass).

## What changed

- Phase 0: zero-dependency `audit-dist.mjs`, `audit` / `audit:strict`, CI audit, baseline ledger.
- Phase 1: removed Cloudflare `functions/`, Google Analytics and the consent banner; escaped all `innerHTML` interpolations; tightened CSP hosts; dependabot + security.txt.
- Phase 2: trailing slashes everywhere, static root chooser + 301, all listing cards server-rendered, honest sitemap dates, cleaned JSON-LD, truthful titles/descriptions in 5 locales, self-removing service worker, generated `llms.txt`.
- Phase 3: non-English detail pages noindex; sitemap 2,751 → 627 locs; index policy documented.
- Phase 4: "benchmarks" vocabulary replaced; freshness from `meta.json`; confidence labels; measured-data pipeline; real-formula methodology; single-author about page; accessibility label fix.
- Phase 5: golden engine snapshot; one Inter file; no typewriter; IntersectionObserver; single bundled engine (golden outputs unchanged); shared bundled data; lazy options.
- Phase 6: opt-in Detect my PC, storage-safe My PC profile, copy link + canvas image, derived iGPU entries, input polish.
- Phase 7: blog to content collection; CSV importer; similarity gate; 150 English answer pages; deterministic detail links; root/404/500 hreflang fix.
- Phase 8: this final QA, weekly audit workflow.

## Before / after (all numbers measured in this run)

| Metric | Phase 0 baseline | Final |
| --- | --- | --- |
| Built pages | 2,753 | 2,903 |
| `du -sh dist` | 259M | 257M |
| Audit errors / warnings | 2,808 / 801 | 0 / 26 |
| `audit:strict` | FAIL | PASS |
| Sitemap locs | 2,751 | 776 |
| Internal links without `/` | 2,753 pages | 0 pages |
| Duplicate titles | 30 | 0 |
| JSON-LD FAQPage | 2,660 | 5 (FAQ page only) |
| Organization per page | 2 | 1 |
| `/en/calculator/` HTML | 392,918 bytes | 101,034 bytes |
| Calculator DOM | 868 elements (brief estimate) | 342 (Lighthouse) |
| Game words min/median | 250 / 274 | 291 / 317 |
| Game sibling similarity | 0.394 | 0.400 |
| GPU words min/median | 176 / 176 | 218 / 254 |
| CPU words min/median | 164 / 170 | 176 / 186 |
| Blog words min/median | 333 / 406 | 385 / 477 |
| Generated answer pages | none | 150, similarity 0.367, min 368 words, gate PASS |
| Lighthouse (mobile perf) | NOT MEASURED in Phase 0; brief reference home 98 / calc 99 / game 99 / gpu 99 / blog 97 | see table below |
| Lighthouse (desktop home) | NOT MEASURED; brief reference 100 | 100 |

The Phase 0 Lighthouse reference came from the upgrade brief, not from a command in this run, so it is not presented as a measured baseline.

## Lighthouse (final, Chromium, mobile median of 3 + desktop 1)

Order: Performance / Accessibility / Best Practices / SEO.

| URL | Mobile median | Desktop | LCP (mobile median) | CLS |
| --- | --- | --- | --- | --- |
| `/en/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 1.9 s | 0.000 |
| `/en/calculator/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 2.0 s | 0.000 |
| `/en/optimizer/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 2.0 s | 0.000 |
| `/en/games/cyberpunk-2077/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 2.0 s | 0.000 |
| `/en/benchmarks/gpu/rtx-4070/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 2.0 s | 0.000 |
| `/en/blog/why-is-my-fps-so-low/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 1.9 s | 0.000 |

375px overflow check (same-origin iframes at 375px): all six pages `scrollWidth 360 <= 375`, no overflow.

## Final gate commands

- `npm ci` -> clean install
- `npm run build` -> `2903 page(s) built in 13.27s`
- `npm run check` -> `0 errors, 0 warnings, 63 hints`
- `npm test` -> `tests 10 / pass 10 / fail 0`
- `npm run audit:strict` -> `innerHTML escape lint: PASS`, `Summary: 0 error(s), 26 warning(s)`, `STRICT: PASS` (exit 0)
- `npm run similarity` -> `answer pages=150 words min/med=368/409 similarity=0.367 thin=0 generic=0 PASS`

## Post-review fixes (final pass)

- `scripts/golden.mjs` still imported the deleted `public/engine.js`; now imports `src/lib/engine.js`. Regenerating `tests/golden.json` produced a byte-identical file.
- GPU/CPU detail SSR tables used a partial copy of the FPS formula and disagreed with the client table in 528/3,040 cells. Both now call `calculateFPS` with one shared `DEFAULT_CONFIG`; verified all 32 cells on `/en/benchmarks/gpu/rtx-4070/` match the engine.
- Extracted duplicated `fuzzyMatch()` (3 copies) to `src/lib/ui.js`, and duplicated GPU/CPU filter-and-sort logic to `src/lib/benchmark-filter.js`. Browser check: GPU 95→5 (Intel)→0 (Intel+Ultra)→95; CPU 104→39 (AMD)→8 (AMD+legacy)→104, no console errors.
- Removed dead `localeLabels` import and `getLocaleFromUrl()` from `i18n/utils.js`; removed the identity `tierName()` helper.
- Article pages now emit `og:type="article"`; answer hub links use readable labels; root chooser honors dark preference; `INDEXING.md` noindex count corrected; blog date mirror is now guarded by a test.

## Decisions and flags

- `INDEX_NON_EN_DETAIL = false` in `src/config/indexing.ts`: only English game/GPU/CPU detail pages are indexable. See `docs/upgrade/INDEXING.md`.
- `meta.json.cadence = "none"`: no update schedule is promised.
- `meta.json.dataUpdated = "2026-10-19"` is labeled "data last changed", never "reviewed".
- HI defaults used: HI-1 no, HI-2 git-derived date, HI-3 none, HI-4 no CSV, HI-5 exact paragraph, HI-6 "The RunFps editor", HI-7 yes (derived iGPUs), HI-8 keep both duplicates, HI-9 remove GA. Each is logged in `docs/upgrade/OPEN-QUESTIONS.md`.
- Rulings and deviations are recorded in `docs/upgrade/PROGRESS.md`.

## Open HUMAN INPUT items (defaults used; confirm)

- HI-1: was Cloudflare Web Analytics enabled? If yes, add the beacon hosts back.
- HI-2 / HI-3: confirm the data-change date and that no cadence should be published.
- HI-4: supply your own measured CSV via `docs/MEASURING.md` when you have test runs.
- HI-5: publish real sources for the per-game reference points if you have them.
- HI-6: supply a named byline/bio if you want one; none was invented.
- HI-7: confirm derived iGPU entries; HI-8: confirm distinct duplicate titles.
- Blog posts have empty `sources[]` and say so; add real sources where they exist.
- "30 most popular games" uses the first 30 maintained entries; no popularity metric exists in the data.

## Human checklist after deploy

- Resubmit `/sitemap-index.xml` in Search Console; request indexing for 10 key pages; do NOT use the Removals tool.
- Import the site into Bing Webmaster Tools; run PageSpeed Insights on the live URLs; review again after 14 days.
- On the Cloudflare preview: every tool works, no console errors, CSP quiet, language switch, dark mode, share image, Detect my PC.
- Confirm the Cloudflare "JavaScript Detections" setting is off before enabling a hash-only CSP (Phase 1.5 was deliberately left unchanged).

## Rollback notes

Revert in reverse phase order. Each phase is a contiguous commit range on `upgrade/all`:

1. UI fixes after Phase 7: `66fab5c`, `12c1930`, `249a124`, `0cfb953` (filter chips, root stylesheet, empty tier headings).
2. Phase 7: `3815807`..`96d5781` (reverting the blog migration restores `src/data/blog.json`).
3. Phase 6: `58fa9f3`..`03546c5` (plus `4929a75` engine-global fix inside this range).
4. Phase 5: `f8f344a`..`534f65e`.
5. Phase 4: `442e391`..`c214605`.
6. Phase 3: `d835a6b`..`d0c40fd`.
7. Phase 2: `ef72bab`..`fd2a36a`.
8. Phase 1: `77a94a1`..`6e939dc`.
9. Phase 0: `4eb12db`..`0255ef9`.

Command pattern: `git revert --no-commit <newest>..<oldest>` (inclusive ranges must be reversed one commit at a time with `git revert <sha>`), then review and commit.

## Order to flip flags later

1. Add real measured rows using `docs/MEASURING.md`; confirm the overlay on matching pages.
2. Publish real sources for reference points; update the methodology paragraph.
3. Confirm English detail pages show impressions in Search Console; only then consider `INDEX_NON_EN_DETAIL = true`.
4. Generate the 1200x630 OG image and enable `summary_large_image` (HUMAN-TODO.md).
5. If Cloudflare JavaScript Detections is off, run the CSP hash-mode experiment from Phase 1.5.
6. Re-run the CSS `inlineStylesheets` experiment from Phase 5.7 with real browser runs.

## NOT VERIFIED

- Cloudflare Pages headers/redirects are not applied by `astro preview`; the production CSP and 301 must be checked after deploy.
- CSP browser test from Phase 1.5 was not run in this environment.
- Font subsetting (pyftsubset absent) and the 1200x630 OG image (sharp absent) were deferred with exact manual steps in `docs/upgrade/HUMAN-TODO.md`.
