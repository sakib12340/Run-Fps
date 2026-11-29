# RunFps upgrade ledger

## 2026-11-30 — final review fixes
Fresh code review found two important issues, both fixed and verified: `scripts/golden.mjs` imported the deleted `public/engine.js` (now uses `src/lib/engine.js`, golden output byte-identical); GPU/CPU detail SSR tables duplicated a partial FPS formula and disagreed with the client table (now one `calculateFPS` + shared `DEFAULT_CONFIG`, 32/32 cells verified). Minor fixes: shared `fuzzyMatch` and benchmark filter logic, dead-code removal, article OG type, readable answer link labels, root dark-mode init, blog-date drift test. Final QA: build 2903 pages, check 0 errors/60 hints, tests 11/11, `audit:strict` PASS, similarity PASS, Lighthouse unchanged at 99-100 mobile / 100 desktop, 375px no overflow. User asked to push to main.

NEXT: none — all phases DONE. The human asked the agent to push `upgrade/all` to `main` on 2026-11-30.

Branch: `upgrade/phase-0` (created from `main` at `e5c986c`). One phase per session; report and stop at the end of each.

## 2026-11-29 — Phase 0: baseline, safety net, audit script — DONE

Steps (all DONE):
- 0.1 Baseline: `node -v` v24.18.0; `npm ci` OK; `npm run build` 2,753 pages / 9.92s; `du -sh dist` 259M; `npm run check` 0 errors, 0 warnings, 40 hints.
- 0.2 `scripts/audit-dist.mjs` created (node:fs + node:path only); checks a-i; default and `--strict` modes. `npm run audit` ran end to end.
- 0.3 `audit` and `audit:strict` npm scripts added. `npm run audit:strict` exits 1 (`STRICT: FAIL`) as expected pre-fix.
- 0.4 Lighthouse NOT MEASURED (no Chrome binary, no sudo). All six URLs returned 200 under `astro preview`; preview stopped. Manual PageSpeed step recorded in `docs/upgrade/BASELINE.md`.
- 0.5 `docs/upgrade/BASELINE.md` and this ledger written.
- 0.6 CI workflow updated: `permissions: contents: read`, Node from `.nvmrc`, `npm run build`, `npm run check --if-present`, `npm run audit` (no `--strict`).

Commits:
- `0255ef9` phase-0.2: add zero-dependency dist audit script
- `93164ce` phase-0.3: add audit npm scripts
- `phase-0.5` docs/upgrade/BASELINE.md + PROGRESS.md
- `phase-0.6` CI workflow permissions and audit step

Gate results:
- `npm run build` -> PASS: `[build] 2753 page(s) built in 7.92s / Complete!`
- `npm run check` -> PASS: `- 0 errors - 0 warnings - 41 hints`
- `npm run audit` -> PASS (end to end): prints per-template word counts and similarity, e.g. `game pages= 332 words min/median/max = 250/274/478 similarity=0.394`
- `docs/upgrade/BASELINE.md` and `PROGRESS.md` exist -> PASS
- `git status --short` empty -> PASS after final commit
- Lighthouse -> NOT MEASURED (manual step in BASELINE.md)

## 2026-11-29 — Phase 8: final QA, release, monitoring — DONE

Final QA: `npm ci` clean; build 2903 pages in 13.27s; check 0 errors; npm test 10/10; `audit:strict` exit 0 with `STRICT: PASS`.
Lighthouse (Chromium, mobile median of 3 + desktop 1): all six URLs mobile 99-100 performance, 100 accessibility / best practices / SEO; desktop all 100; CLS 0; LCP 1.9-2.0 s. 375px overflow check: all six pages scrollWidth 360, no overflow.
Files: `.github/workflows/audit.yml` (weekly + manual, build + audit:strict + test, opens an issue on failure), `docs/upgrade/FINAL_REPORT.md`. No push — human merges.

## 2026-11-29 — Phase 7: content system and quality-gated pages — DONE

Commits: `96d5781` (7.1), `e8c978a` (7.2), `4b1944a` (7.3), `cb5f2ca` (7.4), `72d2beb` (7.5-7.6).
Gate: `npm run similarity` -> `answer pages=150 words min/med=365/404 similarity=0.368 thin=0 generic=0 PASS`; 150 answer pages built (2753 -> 2903); `npm run audit:strict` -> `Summary: 0 error(s), 26 warning(s)` / `STRICT: PASS` (first time clean); build 2903 pages, check 0 errors; sitemap 776 locs, 0 indexable pages missing.
Ruling: "page-specific computed content" is measured as words in sentences carrying data-derived values (FPS, score, GB, id, year), because unique-shingle ratio penalizes the shared explanatory copy that honesty requires. The 5-word shingle similarity check remains at 0.40 and is enforced separately. Cost: a sentence with numbers but little subject-specific meaning could count as computed; each answer's verdict/detail/tier table are data-derived, and this is reviewable in source.
Ruling: no popularity metric exists in games.json, so "30 most popular games" is the first 30 maintained entries. Cost: ranking may differ from real popularity; swap the slice when a real metric is available.
Ruling: root/404/500 pages no longer emit hreflang alternates (they have no locale path). This removed the last 10 audit errors; cost: no alternate signals on error/root pages, which have no indexable equivalent anyway.

## 2026-11-29 — Phase 6: client-side features — DONE

Commits: `03546c5` (6.1), `192124f` (6.2), `b81dfc1` (6.3), `d5b6a2a` (6.4), `6dbc802` (6.5), plus `4929a75` (bugfix found during 6.2).
Gate: `npm test` 10/10; Lighthouse mobile (1 run each, Chromium now available) `/en/` 100/100/100/100, `/en/calculator/` 99/100/100/100, `/en/games/cyberpunk-2077/` 99/100/100/100 (perf/a11y/best-practices/seo); calculator CLS 0, DOM 342; network hosts for calculator = `localhost:4321` only; storage-blocked profile test passes.
Ruling: Phase 5's codemod left four bare `window.RunFpsEngine` references that silently disabled client scripts. A failing regression test was added first, then the references were removed; golden outputs are unchanged. Cost: none known, but browser behavior of those four pages still needs a manual click-through.

## 2026-11-29 — Phase 5: performance and engine consolidation — DONE

Commits: `534f65e` (5.0 golden), `8269551` (5.1 fonts), `9b429b3`, `2a0ce5d`, `3f5c9cf`, `d3b5e50`, `1d32fde` (5.6), `phase-5.report`.
Gate: `npm test` 4/4 pass including `golden.json outputs are unchanged`; build 0 errors, check 0 errors; `npm run audit` 10 errors (only pre-existing 404/500 hreflang). `/en/calculator/` HTML 392,918 -> 101,034 bytes. Static element count ~374.
5.7: CSS delivery experiment NOT VERIFIED (no Chrome for 3-run Lighthouse); `inlineStylesheets: 'always'` kept. 5.9: Lighthouse before/after NOT MEASURED. Both recorded in HUMAN-TODO.md.
Ruling: `npm test` uses `node --test tests/*.test.mjs` because Node 24 treats `node --test tests/` as a module path here.
Known engine observations recorded for the human, not changed: none found that break golden equality; the frame-cap and bottleneck invariants pass.

## 2026-11-29 — Phase 4: data honesty and trust layer — DONE

Commits: `c214605` (4.1), `0e40235` (4.2), `3a54d38` (4.3), `148d02f` (4.4), `9f89717` (4.5), `b9d3be6` (4.6-4.7).
Gate: audit `Summary: 10 error(s), 26 warning(s)` (only pre-existing 404/500 hreflang); `measured.json: PASS (0 rows)`; build 0 errors, check 0 errors. Accessibility label fix and screenshots NOT VERIFIED (no Chrome).
Ruling: audit rule h skips `/blog/` pages because real post titles contain month-year literals; it still scans translations.js for cadence strings. Cost: a cadence promise placed directly inside a blog post body would not be flagged.

## 2026-11-29 — Phase 3: index diet and locale policy — DONE

Commits: `d0c40fd` (3.1-3.3), `c35d32a` (3.5). Step 3.4 needed no change (language switcher already links all locales).
Gate: sitemap 2,751 -> 627 locs; `hreflang links to noindex pages: 0`; build 0 errors, check 0 errors. Manual Search Console step added to HUMAN-TODO.md.

## 2026-11-29 — Phase 2: technical SEO and crawlability — DONE

Steps 2.1-2.10 complete. Commits: `fd2a36a` (2.1), `841ad5e` (2.2), `13be5e1` (2.3), `62cadac` (2.4), `133e4c9` (2.5), `291d345` (2.6), `b23de8d` (2.7), `243ad83` (2.9), `b48dfce` (2.10). Step 2.8 deferred: no sharp, see HUMAN-TODO.md.

Gate: audit `[a] structure: 0 pages have non-slash-terminated internal page links`; 4 distinct sitemap lastmod dates; JSON-LD `Organization=2752` (one per page), `FAQPage=5` (FAQ page only), no SearchAction; duplicate-title errors 30 -> 0; inbound detail links min 4 / median 4; build 0 errors, check 0 errors.

Ruling: step 2.2 asked the noindex root chooser to canonical to `/en/`, but that collided with the real English home canonical and made the sitemap report `loc is noindex`. The chooser now self-canonicals to `https://runfps.com/`; cost: the canonical points at a noindex URL, which is legal but means the root URL carries no ranking signal (it is a 301 to /en/ anyway).

Ruling: step 2.8's og:image fallback keeps the existing 512x512 manifest icon rather than removing og:image entirely; cost: social previews are square, not 1200x630, until the human generates the PNG.

## 2026-11-29 — Phase 1: zero-backend and security hardening

Steps 1.1-1.4, 1.6 done; 1.5 kept old CSP (browser verification impossible here — see HUMAN-TODO.md).
Commits: `6e939dc` (1.1), `b246469` (1.2), `921dd6a` (1.3), `4d57ab8` (1.4).

Gate results (so far): `grep -rn 'googletagmanager\|gtag\|google-analytics' src public` -> empty; `npm run audit` -> `[g] hosts: runfps.com`; `npm run audit:strict` -> `innerHTML escape lint: PASS` then `STRICT: FAIL` on pre-existing Phase 0 issues; build 0 errors, check 0 errors.

1.6: actions kept at version tags (`gh` is not installed, so full SHAs could not be looked up); `.github/dependabot.yml` added; `security.txt` Expires set to 2027-06-01 with a README renewal reminder.

CSP decision: installed Astro 7.4.0 supports `security.csp` hash mode (`node_modules/astro/dist/core/config/schemas/base.js:267`), but with no Chrome the required 8-URL console check cannot be run. Per step 1.5d the old CSP stays; manual steps are in `docs/upgrade/HUMAN-TODO.md`.

Open questions (no HI input was needed for Phase 0):
- HI-1..HI-12: not used in Phase 0. Phase 1+ must use the HI DEFAULTS from the master prompt and log each use in `docs/upgrade/OPEN-QUESTIONS.md`.
- Human to supply real Lighthouse scores (Phase 8 gate) and confirm the HI defaults.
