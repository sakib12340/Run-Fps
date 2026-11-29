PHASE 0 REPORT

Done:
- Verified clean baseline on `main`: Node v24.18.0, `npm ci` OK, build 2,753 pages / 9.92s, dist 259M, check 0 errors.
- Created `scripts/audit-dist.mjs` with zero dependencies (node:fs, node:path only); checks a-i and `--strict`.
- Added `npm run audit` and `npm run audit:strict`; strict exits 1 on the unmodified site as expected.
- Recorded real baseline audit output (2,808 errors, 801 warnings, per-template word counts and similarity).
- Verified all six Lighthouse URLs return HTTP 200 under `astro preview`; stopped the preview server.
- Recorded Lighthouse as NOT MEASURED (no Chrome/sudo) with exact manual PageSpeed steps.
- Wrote `docs/upgrade/BASELINE.md` and `docs/upgrade/PROGRESS.md`.
- Updated CI: `permissions: contents: read`, Node from `.nvmrc`, build + check + `npm run audit` (no strict).
- No site behavior changed.

Files changed:
- `scripts/audit-dist.mjs` (new)
- `package.json`
- `.github/workflows/build.yml`
- `docs/upgrade/BASELINE.md` (new)
- `docs/upgrade/PROGRESS.md` (new)

Gate results:
- `npm run build` -> PASS: `[build] 2753 page(s) built in 7.31s` / `[build] Complete!`
- `npm run check` -> PASS: `Result (43 files): - 0 errors - 0 warnings - 41 hints`
- `npm run audit` -> PASS (end to end): `RunFps dist audit — 2753 HTML pages`; `game pages= 332 words min/median/max = 250/274/478 similarity=0.394`
- `docs/upgrade/BASELINE.md` + `PROGRESS.md` exist and are committed -> PASS
- `git status --short | wc -l` -> PASS: `0`

NOT VERIFIED / needs human:
- Lighthouse mobile/desktop for all six URLs: NOT MEASURED here (no Chrome binary, no sudo). Manual: run PageSpeed Insights on `https://runfps.com/` plus `/en/`, `/en/calculator/`, `/en/optimizer/`, `/en/games/cyberpunk-2077/`, `/en/benchmarks/gpu/rtx-4070/`, `/en/blog/why-is-my-fps-so-low/` (mobile median of 3, desktop 1) and paste numbers into BASELINE.md.
- CI workflow change not executed on GitHub here; it is a plain YAML edit and no push was made.

Risks and follow-ups:
- Strict audit currently fails (pre-existing issues): duplicate game titles, 404/500 hreflang, Google Analytics, hardcoded month-year text, short localized descriptions. Phases 1, 3, 4, 5, 8 own these fixes.
- Lighthouse reference numbers in BASELINE.md came from the upgrade brief, not from a session measurement; do not report them as measured.
- `astro check` hint count moved 40 -> 41; errors and warnings remain 0.
- No HI input was used in Phase 0; later phases must use the master prompt's HI DEFAULTS and log them.

Commits:
- `0255ef9` phase-0.2: add zero-dependency dist audit script
- `93164ce` phase-0.3: add audit npm scripts
- `99fb20f` phase-0.5: record baseline and phase ledger
- `547c2a4` phase-0.6: add least-privilege permissions and audit to CI
