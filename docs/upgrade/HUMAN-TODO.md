# Manual steps for the human

## Phase 1.5 — CSP tightening (NOT VERIFIED here)

No Chrome/Chromium binary is available in this environment, so the required browser test could not be run. The old CSP was kept (script-src still contains `'unsafe-inline'`); no policy that could break a tool was shipped.

Installed Astro 7.4.0 does support `security.csp` in `astro.config.mjs` (verified in `node_modules/astro/dist/core/config/schemas/base.js:267`), so hash mode is available.

Manual verification, on a machine with Chrome:

1. `npm ci && npm run build && npx astro preview --port 4321`
2. Open `/en/`, `/en/calculator/`, `/en/optimizer/`, `/en/bottleneck/`, `/en/compare/`, `/en/games/`, `/en/benchmarks/gpu/`, and one `/en/games/<slug>/` in Chrome DevTools.
3. Check the Console shows **zero** CSP violations and that every tool still works.
4. If clean, enable `security.csp: { script: 'inline' }` (hash mode) in `astro.config.mjs`, rebuild, and repeat the check before removing `'unsafe-inline'` from `script-src` in `public/_headers`.
5. Turn off Cloudflare's "JavaScript Detections" setting in the dashboard; its injected inline script would be blocked by a hash-only policy.

## Phase 5.7 — CSS delivery experiment (NOT VERIFIED)

No Chrome, so the 3-run mobile comparison of `inlineStylesheets: 'always'` vs `'auto'` could not be run. On a machine with Chrome: set `inlineStylesheets: 'auto'` in `astro.config.mjs`, build, run Lighthouse mobile 3 times on `/en/`, `/en/calculator/`, `/en/games/cyberpunk-2077/`, record scores plus repeat-view transfer size, and keep the better setting. The current file keeps `'always'`.

## Phase 5.9 / Phase 6 — Lighthouse (partially measured)

Chromium is now available. Single mobile runs in Phase 6 measured home 100/100/100/100, calculator 99/100/100/100, game page 99/100/100/100; calculator CLS 0, DOM 342. The full Phase 0 protocol (mobile median of 3 plus desktop) over all six URLs is still required for the Phase 9 before/after table.

## Phase 5.1 — font subsetting (NOT VERIFIED)

See the Phase 5.1 note below; pyftsubset is absent and was not installed.

## Phase 3 — after deploy

Resubmit `/sitemap-index.xml` in Google Search Console. Do NOT use the Removals tool; Google needs weeks to recrawl. Watch English detail pages for impressions before considering `INDEX_NON_EN_DETAIL = true`.

## Phase 2.8 — social preview image (NOT VERIFIED here)

`npm ls sharp` is empty, so no 1200x630 PNG was generated and the existing 512x512 manifest icon remains as `og:image`. Generate a 1200x630 `public/og/default.png` with a wordmark and tagline using a local image tool, then update `og:image`, `og:image:width=1200`, `og:image:height=630`, `og:image:alt` and `twitter:card=summary_large_image` in `src/layouts/Layout.astro`.

## Phase 5.1 — font subsetting (NOT VERIFIED here)

`pyftsubset` is not installed and installing system packages is forbidden by the run rules. On a machine with fonttools, subset the retained Inter, Space Grotesk and JetBrains Mono files to Basic Latin + Latin-1 + Latin Extended-A, rename the resulting files, and update `src/styles/global.css` and the preload links in `Layout.astro`.
