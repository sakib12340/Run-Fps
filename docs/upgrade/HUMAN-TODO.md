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

## Phase 3 — after deploy

Resubmit `/sitemap-index.xml` in Google Search Console. Do NOT use the Removals tool; Google needs weeks to recrawl. Watch English detail pages for impressions before considering `INDEX_NON_EN_DETAIL = true`.

## Phase 2.8 — social preview image (NOT VERIFIED here)

`npm ls sharp` is empty, so no 1200x630 PNG was generated and the existing 512x512 manifest icon remains as `og:image`. Generate a 1200x630 `public/og/default.png` with a wordmark and tagline using a local image tool, then update `og:image`, `og:image:width=1200`, `og:image:height=630`, `og:image:alt` and `twitter:card=summary_large_image` in `src/layouts/Layout.astro`.

## Phase 5.1 — font subsetting (NOT VERIFIED here)

`pyftsubset` is not installed and installing system packages is forbidden by the run rules. On a machine with fonttools, subset the retained Inter, Space Grotesk and JetBrains Mono files to Basic Latin + Latin-1 + Latin Extended-A, rename the resulting files, and update `src/styles/global.css` and the preload links in `Layout.astro`.
