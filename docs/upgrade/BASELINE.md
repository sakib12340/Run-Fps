# Phase 0 baseline — RunFps upgrade

Recorded 2026-11-29 on branch `upgrade/phase-0` from `main` (`e5c986c`). No site behavior changed.

## Environment and clean-tree checks

Command | Real output
--- | ---
`node -v` | `v24.18.0` (needs >= 22.22)
`cat .nvmrc` | `22.22.0`
`npm ci` | `added 464 packages, and audited 465 packages in 8s` / `5 moderate severity vulnerabilities`
`npm run build` | `[build] 2753 page(s) built in 9.92s` / `Build completed in 12s wall clock`
`npm run check` | `Result (42 files): - 0 errors - 0 warnings - 40 hints`
`du -sh dist` | `259M dist`

The 40 hints are pre-existing Astro `is:inline` script hints, not errors.

## `npm run audit` output (trimmed to real, complete summary lines)

```
RunFps dist audit — 2753 HTML pages
[a] structure: 2753 pages have non-slash-terminated internal page links
[c] JSON-LD @types: WebSite=2752, Organization=2752, BreadcrumbList=2675, FAQPage=2660, VideoGame=1660, BlogPosting=20
[g] hosts: runfps.com, www.googletagmanager.com
[f] sitemap: 2751 locs, 0 indexable pages missing

Per-template <main> word counts and 5-word shingle similarity (digits -> #):
  blog  pages=   4  words min/median/max = 333/406/565  similarity=0.059
  cpu   pages= 104  words min/median/max = 164/170/183  similarity=0.502
  game  pages= 332  words min/median/max = 250/274/478  similarity=0.394
  gpu   pages=  95  words min/median/max = 176/176/188  similarity=0.500
  tool  pages=   4  words min/median/max = 45/51/123  similarity=0.005

Summary: 2808 error(s), 801 warning(s)
  ERROR [b] 30: [de] duplicate title (2x): Dying Light 2 - FPS-Schätzungen &amp; Systemanforderungen | RunFps | ...
  ERROR [e] 10: 404.html: no reciprocal undefined alternate on index.html | ...
  ERROR [g] 1: cross-origin host www.googletagmanager.com (script)
  ERROR [h] 2767: 404.html: month-year literal "August 2026" in visible text | ...
  WARN [b] 500.html: description is 50 chars (want 70-160)
  WARN ... and 791 more
Baseline recorded (default mode always exits 0).
```

`npm run audit:strict` exits **1** with `STRICT: FAIL`, as expected on the unmodified site. Phase 0 does not enable strict mode in CI.

Interpretation (for later phases): duplicate titles/descriptions are the known duplicate game pairs; the `e` errors are the 404/500 pages pointing hreflang at homepages; `g` is Google Analytics; `h` is the hardcoded "Updated monthly · August 2026 refresh" string; 791 description-length warnings are mostly short localized benchmark descriptions. None of these are Phase 0 regressions.

## Lighthouse — NOT MEASURED here

No Chrome/Chromium binary exists on this machine (`command -v google-chrome chromium chromium-browser lighthouse` -> `chrome/lighthouse: none on PATH`), and installing one needs sudo. The static preview was started and all six URLs returned HTTP 200:

```
200 /en/
200 /en/calculator/
200 /en/optimizer/
200 /en/games/cyberpunk-2077/
200 /en/benchmarks/gpu/rtx-4070/
200 /en/blog/why-is-my-fps-so-low/
```

Preview server was stopped with `npx astro preview stop` afterwards. `astro preview` ignores `public/_headers`, so cache-lifetime audits would be invalid locally even with Chrome.

Lighthouse table: every cell below is **NOT MEASURED** in this session.

| URL | Mobile perf (median of 3) | Desktop perf | Accessibility | SEO | Best Practices |
| --- | --- | --- | --- | --- | --- |
| `/en/` | NOT MEASURED | NOT MEASURED | NOT MEASURED | NOT MEASURED | NOT MEASURED |
| `/en/calculator/` | NOT MEASURED | NOT MEASURED | NOT MEASURED | NOT MEASURED | NOT MEASURED |
| `/en/optimizer/` | NOT MEASURED | NOT MEASURED | NOT MEASURED | NOT MEASURED | NOT MEASURED |
| `/en/games/cyberpunk-2077/` | NOT MEASURED | NOT MEASURED | NOT MEASURED | NOT MEASURED | NOT MEASURED |
| `/en/benchmarks/gpu/rtx-4070/` | NOT MEASURED | NOT MEASURED | NOT MEASURED | NOT MEASURED | NOT MEASURED |
| `/en/blog/why-is-my-fps-so-low/` | NOT MEASURED | NOT MEASURED | NOT MEASURED | NOT MEASURED | NOT MEASURED |

Reference supplied in the upgrade brief (reviewer, 2026-11-25, local static server, expect +/-3 points) — **not measured in this session**: mobile Performance home 98, calculator 99, game 99, GPU 99, blog 97 (optimizer not measured); desktop home 100; Accessibility 100 and SEO 100 everywhere; Best Practices 96 (one blocked Google tag request).

Manual step for the human: run PageSpeed Insights (https://pagespeed.web.dev/) on `https://runfps.com/` plus the six URLs above, record mobile and desktop scores, and paste the numbers into this file before Phase 9.
