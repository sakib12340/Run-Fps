# RunFps upgrade ledger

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

## 2026-11-29 — Phase 1: zero-backend and security hardening

Steps 1.1-1.4, 1.6 done; 1.5 kept old CSP (browser verification impossible here — see HUMAN-TODO.md).
Commits: `6e939dc` (1.1), `b246469` (1.2), `921dd6a` (1.3), `4d57ab8` (1.4).

Gate results (so far): `grep -rn 'googletagmanager\|gtag\|google-analytics' src public` -> empty; `npm run audit` -> `[g] hosts: runfps.com`; `npm run audit:strict` -> `innerHTML escape lint: PASS` then `STRICT: FAIL` on pre-existing Phase 0 issues; build 0 errors, check 0 errors.

1.6: actions kept at version tags (`gh` is not installed, so full SHAs could not be looked up); `.github/dependabot.yml` added; `security.txt` Expires set to 2027-06-01 with a README renewal reminder.

CSP decision: installed Astro 7.4.0 supports `security.csp` hash mode (`node_modules/astro/dist/core/config/schemas/base.js:267`), but with no Chrome the required 8-URL console check cannot be run. Per step 1.5d the old CSP stays; manual steps are in `docs/upgrade/HUMAN-TODO.md`.

Open questions (no HI input was needed for Phase 0):
- HI-1..HI-12: not used in Phase 0. Phase 1+ must use the HI DEFAULTS from the master prompt and log each use in `docs/upgrade/OPEN-QUESTIONS.md`.
- Human to supply real Lighthouse scores (Phase 8 gate) and confirm the HI defaults.
