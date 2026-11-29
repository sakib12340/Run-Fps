PHASE 4 REPORT

Done:
- Replaced "Benchmarks" labels with Rankings/Clasificaciones etc. in all 5 locales; hero stat now shows the real data-change date instead of a settings count mislabelled as benchmarks.
- `meta.json` is the single source for freshness; all cadence promises and month-year strings removed from translations and footer; audit rule h now also scans translations.js.
- Added game-specific / class-based confidence labels on 332 game pages and in calculator results (35 unique curves, 66 distinct curves total).
- Created empty `measured.json`, `scripts/validate-measured.mjs` and `npm run validate:measured`; game pages contain a client-side overlay that will show measured date/tool and percentage difference when rows exist.
- Rewrote the methodology page from the real engine formulas (Catmull-Rom curve, CPU/RAM/storage/resolution/preset/RT/upscale/res-scale/VRAM/OS multipliers, frame cap last, 1%/0.1% low derivation) with the exact HI-5 source paragraph.
- About page now states one person runs the site as "The RunFps editor"; no Person JSON-LD added.
- Removed the mismatched aria-label and aria-hidden attributes from the home popular-game cards so visible text is the accessible name.

Files changed:
- `src/i18n/translations.js`, `src/components/{HeroSection,Footer}.astro`, `src/pages/[locale]/{index,methodology,about}.astro`
- `src/pages/[locale]/games/[slug].astro`, `src/pages/[locale]/calculator.astro`
- `src/data/meta.json`, `src/data/measured.json` (new), `scripts/validate-measured.mjs` (new), `scripts/audit-dist.mjs`, `package.json`
- `docs/upgrade/{OPEN-QUESTIONS.md,PROGRESS.md}`

Gate results:
- `npm run audit` -> `Summary: 10 error(s), 26 warning(s)`; no ERROR [h] and no TODO(HI- in dist
- `npm run validate:measured` -> `measured.json: PASS (0 rows)`
- `npm run build` -> `2753 page(s) built`; `npm run check` -> `0 errors, 0 warnings, 44 hints`
- `grep -o 'aria-label="..."' dist/en/index.html` -> only Switch language / Toggle dark mode / Open menu; no game-card label

NOT VERIFIED / needs human:
- Lighthouse label-content-name-mismatch and before/after screenshots: NOT VERIFIED (no Chrome). Manual step: run Lighthouse Accessibility on `/en/`, `/en/calculator/`, `/en/methodology/`, one `/en/games/<slug>/`.
- CSP and overall Lighthouse scores remain NOT VERIFIED.

Risks and follow-ups:
- Blog post titles legitimately contain month-year literals; audit rule h now skips `/blog/` pages while still scanning translations.js.
- Measured overlay is client-side and will only appear when Phase 7 imports human data.
- FAQ answers still use the phrase "real game performance data" in translations; they describe inputs to the model, not published benchmarks, and should be reviewed by the human.
- No screenshots of the new hero or methodology page were possible.

Commits:
- `c214605` phase-4.1: replace benchmark labels and false hero stat
- `0e40235` phase-4.2: read freshness from meta.json and remove cadence promises
- `3a54d38` phase-4.3: show game-specific vs class-based estimate labels
- `148d02f` phase-4.4: add measured-data validator and overlay mechanism
- `9f89717` phase-4.5: document the real estimation formulas on methodology
- `b9d3be6` phase-4.6-7: state single-author ownership and fix card accessible names
- `a8fb6c1` phase-4.report: save Phase 4 report and ledger
