PHASE 1 REPORT

Done:
- Deleted `functions/_middleware.js`; preview noindex moved to `public/_headers` (both pages.dev forms).
- Removed unused `react-doctor` dependency; refreshed lockfile with `npm install` (no --force).
- Removed Google Analytics, its consent defaults, `ConsentBanner.astro` and the `runfps-consent` key; CSP third-party hosts removed.
- Rewrote privacy strings in all 5 locales: no cookies, no trackers, no personal data; removed hardcoded month-year text.
- Added `src/lib/dom.js` `esc()` and wrapped 128 innerHTML interpolations across 9 tool pages; added `scripts/lint-innerhtml.mjs`.
- `audit:strict` now runs the innerHTML lint first, then the dist audit.
- CSP tightened to same-origin only; hash-mode tightening deferred because no browser exists here.
- Added `.github/dependabot.yml`; renewed security.txt to 2027-06-01 with a README reminder.

Files changed:
- `functions/_middleware.js` (deleted), `src/components/ConsentBanner.astro` (deleted)
- `public/_headers`, `package.json`, `package-lock.json`, `README.md`, `.github/dependabot.yml`, `public/.well-known/security.txt`
- `src/layouts/Layout.astro`, `src/i18n/translations.js`, `src/lib/dom.js` (new), `scripts/lint-innerhtml.mjs` (new)
- 9 files under `src/pages/[locale]/`
- `docs/upgrade/PROGRESS.md`, `docs/upgrade/HUMAN-TODO.md` (new), `docs/upgrade/OPEN-QUESTIONS.md` (new)

Gate results:
- `test -d functions` -> `functions: No such file`; `ls dist | grep -E '_worker|_routes'` -> `worker artifacts: none`
- `grep -rn 'googletagmanager\|gtag\|google-analytics' src public` -> empty
- `npm run audit:strict` -> `innerHTML escape lint: PASS`; `[g] hosts: runfps.com`; overall `STRICT: FAIL` (exit 1) on pre-existing Phase 0 issues (duplicate titles, 404/500 hreflang, month-year text)
- `npm run build` -> PASS: `2753 page(s) built in 20.13s`; `npm run check` -> PASS: `0 errors, 0 warnings, 44 hints`
- `npm audit --omit=dev` -> `1 moderate severity vulnerability` (Astro image endpoint advisory)

NOT VERIFIED / needs human:
- CSP browser test on 8 URLs: NOT VERIFIED (no Chrome). Manual steps in `docs/upgrade/HUMAN-TODO.md`.
- Action SHA pinning: `gh` unavailable; version tags kept.
- Lighthouse: still NOT MEASURED.

Risks and follow-ups:
- `audit:strict` remains red until Phase 2 (duplicates), Phase 3 (hreflang) and Phase 4 (month-year) land.
- Cloudflare "JavaScript Detections" injects an inline script; a hash-only CSP will break it until the setting is turned off.
- Dependabot may open PRs that need review; no auto-merge configured.
- Astro advisory needs a dependency bump; not forced here (no --force).

Commits:
- `6e939dc` phase-1.1: replace Pages Function with static noindex headers
- `b246469` phase-1.2: remove unused react-doctor dependency
- `921dd6a` phase-1.3: remove Google Analytics and consent banner
- `4d57ab8` phase-1.4: escape innerHTML interpolations and lint them
- `0e25289` phase-1.5: keep current CSP pending browser verification
- `4ad52f0` phase-1.6: add dependabot and renew security contact
- `bda97a4` phase-1.report: save Phase 1 report
