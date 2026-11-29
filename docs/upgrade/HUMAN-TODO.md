# Manual steps for the human

## Phase 1.5 — CSP tightening (NOT VERIFIED here)

No Chrome/Chromium binary is available in this environment, so the required browser test could not be run. The old CSP was kept (script-src still contains `'unsafe-inline'`); no policy that could break a tool was shipped.

Installed Astro 7.4.0 does support `security.csp` in `astro.config.mjs` (verified in `node_modules/astro/dist/core/config/schemas/base.js:267`), so hash mode is available.

Manual verification, on a machine with Chrome:

1. `npm ci && npm run build && npx astro preview --port 4321`
2. Open `/en/`, `/en/calculator/`, `/en/optimizer/`, `/en/bottleneck/`, `/en/compare/`, `/en/games/`, `/en/benchmarks/gpu/`, and one `/en/games/<slug>/` in Chrome DevTools.
3. Check the Console shows **zero** CSP violations and that every tool still works.
4. If clean, enable `security.csp: { script: 'inline' }` (hash mode) in `astro.config.mjs`, rebuild, and repeat the check before removing `'unsafe-inline'` from `script-src` in `public/_headers`.
5. Turn off Cloudflare's bot JavaScript injection in the dashboard; its injected inline script would be blocked by a hash-only policy. On the Free plan this means switching off **Bot Fight Mode** — "JavaScript Detections" has no separate toggle there. See the section below.

## Cloudflare Bot Fight Mode — pending human decision (2026-11-30)

Live Lighthouse on `https://runfps.com/en/` scored Best Practices **81** because Lighthouse 13.5.0 flags a deprecation in Cloudflare's injected `/cdn-cgi/challenge-platform/scripts/jsd/main.js?ray=...` (`StorageType.persistent`). The script is edge-injected by Bot Fight Mode; it is not in this repo, and our CSP allows it because it is same-origin.

Confirmed by the human: `runfps.com` is on Cloudflare **Free Website**. Per Cloudflare docs, JavaScript Detections is automatically enabled with Bot Fight Mode and cannot be disabled separately on Free (the independent toggle exists only with Super Bot Fight Mode on Pro/Business or Bot Management on Enterprise). The zone has no custom WAF or rate-limiting rules injecting the script.

Recommendation: switch Bot Fight Mode off. The site is 100% static — no backend, API, login, forms, user data or paid actions — so the free bot challenges protect very little here, while the injected JS is the only reason Best Practices is below 100 and conflicts with the no-third-party-scripts goal. Search engine crawlers are unaffected. If bandwidth abuse from scrapers appears later, revisit with a paid plan that permits JavaScript Detections to stay off.

Manual step (human, dashboard): **Security → Settings → filter "Bot traffic" → Bot Fight Mode → Off.** The credentials available to this agent lack Bot Management read/write permission, so this cannot be done from the repo.

After the switch: wait for the edge change to propagate, then re-run Lighthouse on `https://runfps.com/en/` and confirm Best Practices is 100 and the `deprecations` audit no longer lists `main.js?ray=...`. Also check DevTools → Network has no `/cdn-cgi/challenge-platform/` request.

Trade-off if left on: Best Practices stays 81 and the deprecation warning remains, but free bot mitigation stays active. This is acceptable — it does not affect Performance, Accessibility or SEO.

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
