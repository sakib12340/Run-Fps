PHASE 6 REPORT

Done:
- 6.1 Opt-in "Detect my PC" reads WebGL ANGLE renderer locally, parses via `src/lib/detect.js`, shows detected parts and lets the visitor correct any selection; 24 synthetic ANGLE renderer tests.
- 6.2 Storage-safe My PC profile (save/reset/export/import), restored on load, with "On your PC: about N FPS" on game and GPU pages in reserved space; storage-blocked test passes.
- 6.3 URL query state already existed; added Copy link and a Canvas 2D 1200x630 result image with wordmark, "Estimate" label and localized data date.
- 6.4 One derived iGPU entry per distinct (brand, igpuScore) pair present in cpus.json, using the existing score and a "derived from CPU data" label; 64 CPUs produce a smaller set of families, no family invented.
- 6.5 Reduced-motion guard for the FPS count-up, confirmation before destructive reset, Intl-localized date, visible focus from existing tokens, aria-live status regions.
- Fixed a Phase 5 regression: four stale `window.RunFpsEngine` references silently disabled client scripts; a failing regression test was added before the fix.

Files changed:
- `src/lib/detect.js`, `src/lib/profile.js` (new), `src/lib/client-data.js`, `tests/detect.test.mjs`, `tests/profile.test.mjs`, `tests/engine.test.mjs` (new/updated)
- `src/pages/[locale]/calculator.astro`, `games/[slug].astro`, `benchmarks/gpu/[slug].astro`, `benchmarks/cpu/[slug].astro`, `compare/index.astro`
- `src/i18n/translations.js`, `docs/upgrade/{OPEN-QUESTIONS.md,PROGRESS.md,HUMAN-TODO.md}`

Web Interface Guidelines review (fresh guidelines fetched, new UI files only):
- `src/pages/[locale]/calculator.astro:96` - detect/reset/export/import buttons are `<button type="button">`, min-h-12 (48px), hover states, visible focus via existing `:focus-visible`; status regions use `aria-live="polite"` ✓
- `src/pages/[locale]/calculator.astro:112` - file input wrapped in a labeled `<label>` ✓
- `src/pages/[locale]/calculator.astro:577` - count-up animation now honors `prefers-reduced-motion` (fixed)
- `src/pages/[locale]/calculator.astro:897` - destructive reset now confirms (fixed)
- `src/pages/[locale]/games/[slug].astro:118` and `benchmarks/gpu/[slug].astro:65` - reserved `min-h-6` on-your-PC region with aria-live ✓
- `src/pages/[locale]/calculator.astro:416` - 531 native `<option>` elements remain a large list; mitigated by building on first focus (native selects cannot be virtualized); deferred
- `src/pages/[locale]/calculator.astro:103` - search inputs still lack `name`/`autocomplete` attributes; pre-existing pattern, deferred

Gate results:
- `npm test` -> `tests 10 / pass 10 / fail 0`
- Lighthouse mobile (1 run, `CHROME_PATH=/usr/bin/chromium-browser`, no Chrome MCP): home `performance=100 accessibility=100 best-practices=100 seo=100`; calculator `99/100/100/100`; game page `99/100/100/100`
- Lighthouse network entries for `/en/calculator/`: `hosts: localhost:4321` (same origin only); CLS 0; DOM 342 elements
- `npm run audit` -> `[g] hosts: runfps.com`; `Summary: 10 error(s), 26 warning(s)` (pre-existing 404/500 hreflang only)
- `npm run build` -> 2753 pages; `npm run check` -> 0 errors

NOT VERIFIED / needs human:
- "Lighthouse within 2 points of Phase 5" could not be compared: Phase 5 was NOT MEASURED. These Phase 6 numbers are the first real measurements.
- Median-of-3 mobile and desktop runs over all six URLs remain for Phase 9.
- Manual click-through of the four pages affected by the stale engine-global fix.
- Firefox/Brave masked-renderer behavior was tested only through the synthetic `isMasked()` unit test, not a real browser.

Risks and follow-ups:
- Derived iGPU entries use the calculator's pre-existing VRAM heuristic; no family absent from cpus.json was added.
- Canvas export uses computed CSS colors; no hex code was added.
- `audit:strict` still fails on the 404/500 hreflang errors.

Commits:
- `03546c5` phase-6.1: add opt-in PC detection with synthetic renderer tests
- `192124f` phase-6.2: add storage-safe My PC profile and on-your-PC estimates
- `b81dfc1` phase-6.3: add copy-link and canvas result download
- `d5b6a2a` phase-6.4: derive integrated-GPU options from CPU data
- `6dbc802` phase-6.5: polish inputs for motion, confirmation and dates
- `4929a75` fix: remove stale engine globals from client scripts
- `8eb2444` phase-6.report: save Phase 6 report and ledger
