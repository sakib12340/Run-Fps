# Warm Blueprint v2 — Phase 3 (Radius and Depth) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move RunFps onto DESIGN.md v2's shape and depth language — one canonical 12px radius on cards, buttons, inputs and panels; a real 9999px pill for badges and chips only; 16px for nested wells; and exactly one shadow value, allowed only on floating overlays.

**Architecture:** Tailwind v4 is configured by CSS, so the radius *scale* is fixed by redefining `--radius-*` in `@theme` — but the codebase conflated two roles under one token (`--radius-pill: 18px` is used by both real pills and by 61 controls), so those 61 call sites are reclassified to the canonical `rounded-md`. Depth is flattened by replacing Tailwind's stacked `shadow-lg`/`shadow` with a single hand-rolled `shadow-float` utility that carries the spec's one Float value in both modes, and by deleting the growing hover shadow on the scroll-to-top button while keeping its permitted 2px lift.

**Tech Stack:** Astro 7, Tailwind CSS 4.3 (`@theme` / `@utility`). No test framework: verification is a self-contained Node gate script that reads the built `dist/` **and drives the Brave binary on this machine through the `playwright-core` already in `node_modules`** (no dependency is added, nothing is downloaded).

**Spec:** `DESIGN.md` (v2.0), binding. Phase 3 is the §Migration Order row "Radius 24/18 → 12 across cards, buttons, inputs; flatten shadows" (l.382), and it is where the §Do's and Don'ts lines "Don't lift cards on hover, and don't stack drop shadows on content" (l.369) and "Don't use `pill` radius for buttons or cards — pills are for badges and chips only" (l.372) become true in code.

## Global Constraints

- **Spec wins over the brief.** If this plan and `DESIGN.md` disagree, `DESIGN.md` wins and the executor ledgers a ruling.
- **One commit for the whole phase**, at the end, message prefixed `Phase 3:`. Every commit leaves `git status` clean and `npm run build` green. A user requirement; it overrides the skill's per-task commit step.
- **Do not push.** `runfps.com` stays on v1 until the user says otherwise.
- **No new dependencies.** No `npx playwright install`. The measurement rig uses the browser and `playwright-core` that already exist on this machine.
- **Never restructure, rename, or re-content.** No translation, routing, data-model or schema.org changes. Class changes only.
- **Colour is out of scope.** Phase 4 owns the teal accent audit (81 `ember` sites), the red hero-glow deletion and dark-mode warm-up. If a colour is wrong here, ledger it — do not fix it.
- **Button typography and padding are out of scope** (deferred item; needs its own `button` token). Phase 3 changes button *radius* only.
- **Keep the permitted exception:** the scroll-to-top button may lift 2px on hover (§Elevation l.246, §Scroll-to-top l.305). It may not grow its shadow.
- **Shape scale (DESIGN.md §Shapes l.252-257 + l.70-75):** `sm` 6px, `md` **12px canonical**, `lg` 16px nested wells, `pill` 9999px badges/chips/avatar/scroll-to-top. Nothing else is legal.
- **Depth scale (§Elevation l.239-244):** 0 flat · 1 `1px rule` + opaque `canvas-soft` · 2 well `1px rule` + `canvas-sunk` · 3 Float `0 2px 8px rgba(27,19,16,.10)` on **menus and overlays only**.
- **Line endings:** `global.css` and `src/data/genres.js` are CRLF; the rest of `src` is LF. Any scripted rewrite operates on whole lines and never rewrites a line ending.
- **Verification is measured, never asserted from intent.** Every claim is read from `dist/` or measured in the browser.

## The role split Phase 3 has to resolve

`--radius-pill: 18px` currently serves two different Roles. This is v1's conflation and the reason the migration is medium risk: the token cannot simply change value.

| Role | Gets | Why |
|---|---|---|
| Cards, panels, buttons, inputs, selects, textareas, tabs | **12px** (`md`) | §Shapes l.255 "cards, buttons, inputs, panels — the canonical radius"; §Buttons l.273 |
| Nested wells inside a card or panel (FAQ item, mobile-menu rows, about panel, selector rows) | **16px** (`lg`) | §Shapes l.256 "nested wells inside a card"; §Cards l.293 "Nested regions inside a card use `lg` radius" |
| Badges, filter chips, header nav items, language chip, avatar/circle controls, scroll-to-top | **9999px** (`pill`) | §Shapes l.257; §Don't l.372 permits chips; §Header l.297 calls the active nav item a "pill" |

**The classification rule used throughout:** a pill is something that reads as a *label or a selectable token* (badge, chip, nav item). Anything you press to make something happen — action button, tab, close, checkbox, CTA — is `md` 12px. Circles that are geometric (`w-8 h-8` number badges, avatars, icon buttons) stay `rounded-full`.

## Review Focus

The five failure modes this spec implies but no task's own test exercises, most likely first:

1. **Markup built inside inline `<script>` template literals.** The compare page's selector rows, the calculator's rating badges and the games-index card template are strings in JS, not `.astro` markup — a source sweep of templates misses them. Phase 2 was bitten by exactly this and Phase 3 has a live instance (`compare/index.astro:185` builds `<button class="… rounded-lg …">`). Task 3 sweeps the **built** `.js` as well as the templates, and the gate checks the rendered result.
2. **UA-styled form controls may ignore `border-radius`.** `<select>` on Linux Chromium keeps native appearance unless `appearance-none` is set, and native selects can draw their own corner geometry. The 22 selects are the single largest group of changes, so Task 1's gate asserts *computed* radius in the browser, not just the class in the source.
3. **Removing `hover:scale` can leave a control with no hover feedback at all.** §Buttons l.277 says hover darkens the fill by one step; §Elevation l.246 says cards shift their border colour. Deleting 12 transforms without confirming a replacement exists makes 12 controls feel dead. Task 5 asserts every interactive element changes at least one of background/border/colour on hover.
4. **Dark mode shadow values.** The Float shadow is `rgba(10,15,14,.4)` on the dark canvas, and the scroll-to-top already carries both. A refactor that keeps only the light value silently loses the dark treatment. Task 4 and the gate check both modes.
5. **The 44px scroll-to-top opt-out.** `.go-up-btn` is the one control below the 48px floor (its `min-height: 0` opt-out plus a `::after` inset meet 48px). Editing its block risks either the opt-out or the permitted 2px lift being lost. Task 4 pins both, and the Phase 2 gate re-checks the 48px contract.

---

### Task 1: The Phase 3 gate (RED)

**Files:**
- Create: `.superpowers/sdd/warm-blueprint-v2/gate-phase3.mjs` (git-ignored workspace)

**Interfaces:**
- Produces: `node .superpowers/sdd/warm-blueprint-v2/gate-phase3.mjs` → prints one section per check, exits non-zero if any fails. Sections: `1 radius scale`, `2 rendered control radius`, `3 shadow set`, `4 hover feedback`, `5 no lift`. Tasks 2–5 flip 1–5 from RED to GREEN.

- [ ] **Step 1: Write the gate with all five sections, then run it to confirm RED**

Section 1 reads `src/styles/global.css` and the emitted inline `<style>` in `dist/en/index.html`: every `--radius-*` value must be in `{0, 6px, 12px, 16px, 9999px}` and `--radius-md` must be `12px`.

Section 2 launches the browser (the `gate-layout.mjs` pattern: own static server, `executablePath: /opt/brave-bin/brave-browser`), loads `/en/`, `/en/calculator/`, `/en/benchmarks/gpu/`, `/en/compare/` at 1280px, and asserts every `button, select, input, textarea, .card` computes `border-radius: 12px`, **except** an explicit allowlist printed with its justification: `.badge`, `.brand-filter`, `.tier-filter`, `.genre-btn`, header nav links, `.lang-btn`, `.go-up-btn`, `[class*="rounded-full"]`, and `.skeleton`.

Section 3 asserts every element on those pages computes `box-shadow` of either `none` or exactly the Float value for its mode (`0 2px 8px rgba(27,19,16,0.1)` light, `0 2px 8px rgba(10,15,14,0.4)` dark), in both modes.

Section 4 hovers a hero CTA, the calculator's submit button, a benchmark chip and a game card, and asserts each changes at least one of background-color, border-color or color; and that no sampled control's `transform` changes on hover.

Section 5 scans the shipped CSS for surviving `hover:scale`/`hover:-translate` rules, and asserts `.go-up-btn:hover` computes `translateY(-2px)` (the one permitted lift) with an unchanged shadow.

Run: `node .superpowers/sdd/warm-blueprint-v2/gate-phase3.mjs`
Expected: FAIL on sections 1–5 (radius 18/24/8, foreign shadows, 12 lifts).

---

### Task 2: The shape scale in `@theme`

**Files:**
- Modify: `src/styles/global.css` (`@theme` block, `.card`, `.pill`, `.skeleton`)

**Interfaces:**
- Produces: `--radius-sm: 6px`, `--radius-md: 12px`, `--radius-lg: 16px`, `--radius-pill: 9999px`, `--radius-card: 12px` (alias of `md`). `rounded-md` / `rounded-lg` / `rounded-pill` / `rounded-card` now mean the spec's values.
- Produces: `.pill` and any other dead radius rule removed; `.skeleton` uses `var(--radius-md)`.

- [ ] **Step 1: Run section 1 of the gate to confirm it fails**

Run: `node .superpowers/sdd/warm-blueprint-v2/gate-phase3.mjs`
Expected: FAIL — `--radius-pill: 18px`, `--radius-card: 24px`, `--radius-lg` absent (Tailwind's 8px default).

- [ ] **Step 2: Redefine the scale**

Set the four values plus the `--radius-card` alias in `@theme`, each with a one-line comment naming the role it serves. Delete the `.pill` utility (verified zero call sites) and point `.skeleton` at `var(--radius-md)`.

- [ ] **Step 3: Re-run section 1**

Run: `node .superpowers/sdd/warm-blueprint-v2/gate-phase3.mjs`
Expected: section 1 PASS; sections 2–5 still FAIL (no call sites migrated yet).

---

### Task 3: Control radius migration (the 89-site reclassification)

**Files:**
- Modify: `src/pages/[locale]/calculator.astro`, `bottleneck.astro`, `optimizer.astro`, `compare/index.astro`, `games/index.astro`, `games/[slug].astro`, `benchmarks/cpu/index.astro`, `benchmarks/gpu/index.astro`, `404.astro`(root), `500.astro`(root)
- Modify: `src/components/HeroSection.astro`, `FeatureGrid.astro`, `ConsentBanner.astro`, `DarkModeToggle.astro`, `LanguageSwitcher.astro`, `Header.astro`
- Create: `.superpowers/sdd/warm-blueprint-v2/fix-radius.mjs` (count-asserted sweep, dry-run first)

**Interfaces:**
- Consumes: the Task 2 tokens.
- Produces: 61 controls on `rounded-md`; 2 icon tiles on `rounded-lg`; 26 chips/nav items still on `rounded-pill`; the 2 panels (`.lang-menu`, consent banner) moved from `rounded-lg` to `rounded-md`.

- [ ] **Step 1: Run section 2 of the gate to confirm it fails**

Run: `node .superpowers/sdd/warm-blueprint-v2/gate-phase3.mjs`
Expected: FAIL — ~60+ controls computing 18px or 8px.

- [ ] **Step 2: Write the sweep script, dry-run it, and read the per-site list**

The script matches whole class strings (not bare substrings), asserts its own expected count per transformation, refuses to write on any mismatch, and prints every site it will change with its role and target radius. The expected counts: 22 `<select>`, 14 `<input>`, 20 action `<button>`, 5 `btn-like` CTA `<a>` → `rounded-pill`→`rounded-md`; 2 icon tiles → `rounded-pill`→`rounded-lg`; `.lang-menu` and `#consent-banner` → `rounded-lg`→`rounded-md`.

- [ ] **Step 3: Apply, then verify the built output and the rendered result**

Run: `npm run build`, then `node .superpowers/sdd/warm-blueprint-v2/gate-phase3.mjs`
Expected: section 2 PASS at 1280px on all four pages, in both modes.

- [ ] **Step 4: Sweep the built JS as well as the templates**

Grep `dist/**/*.js` for `rounded-pill|rounded-lg` and confirm each surviving hit is a justified chip/nav/well, not a control that the template sweep could not see (Review Focus 1).

---

### Task 4: Flatten the shadows

**Files:**
- Modify: `src/styles/global.css` (add `shadow-float`, fix `.go-up-btn:hover`)
- Modify: `src/components/Header.astro` (`shadow-lg`), `LanguageSwitcher.astro` (`shadow`), `ConsentBanner.astro` (`shadow`), `src/pages/[locale]/compare/index.astro` (`shadow`)

**Interfaces:**
- Produces: `@utility shadow-float` emitting `box-shadow: 0 2px 8px rgba(27,19,16,0.10)`, with a `.dark .shadow-float` override to `0 2px 8px rgba(10,15,14,0.4)`.
- Produces: `.go-up-btn:hover` keeps `transform: translateY(-2px)` and its shadow stays at the level-3 value (both modes).

- [ ] **Step 1: Run section 3 of the gate to confirm it fails**

Run: `node .superpowers/sdd/warm-blueprint-v2/gate-phase3.mjs`
Expected: FAIL — `shadow-lg` (0 10px 15px …) and bare `shadow` (0 1px 3px …) found, plus `0 4px 16px` on scroll-to-top hover.

- [ ] **Step 2: Add the one shadow value and use it**

Define `shadow-float` in `global.css` with the dark override, replace the four template uses, and delete the two `.go-up-btn:hover` shadow declarations (both modes) while leaving the 2px lift intact.

- [ ] **Step 3: Re-run section 3**

Run: `node .superpowers/sdd/warm-blueprint-v2/gate-phase3.mjs`
Expected: section 3 PASS in light and dark.

---

### Task 5: Remove the twelve hover lifts, keep the one permitted

**Files:**
- Modify: `src/pages/404.astro`, `500.astro`, `src/pages/[locale]/calculator.astro`, `bottleneck.astro`, `optimizer.astro`, `games/index.astro`, `benchmarks/cpu/index.astro`, `benchmarks/gpu/index.astro`, `src/components/HeroSection.astro`
- Modify: `src/pages/[locale]/games/index.astro` and `benchmarks/*/index.astro` card markup **only if** Task 5 Step 1 finds an interactive card with no hover state

**Interfaces:**
- Consumes: nothing from Task 4.
- Produces: zero `hover:scale-[1.02]` in `src` or `dist`; every one of the 12 controls has a fill, border or colour shift on hover (§Buttons l.277).

- [ ] **Step 1: Run sections 4 and 5 of the gate to confirm they fail**

Run: `node .superpowers/sdd/warm-blueprint-v2/gate-phase3.mjs`
Expected: FAIL — 12 surviving `hover:scale` rules and at least one control with no hover delta.

- [ ] **Step 2: Delete the transforms and confirm a replacement hover state on each site**

For each of the 12 sites, delete `hover:scale-[1.02]`. Action buttons already darken (`hover:bg-…`); CTAs that only had the scale get an explicit fill step (`primary` → `primary-hover`, `ink` → a one-step shift) using existing tokens. If Step 1 found interactive cards with no hover state, add the border-colour shift §Elevation l.246 describes, with `transition: 120ms`.

- [ ] **Step 3: Re-run sections 4 and 5**

Run: `node .superpowers/sdd/warm-blueprint-v2/gate-phase3.mjs`
Expected: PASS — no lift anywhere, `.go-up-btn` still lifting exactly 2px, every sampled control showing a hover delta.

---

### Task 6: Phase close — full verification, review, one commit

**Files:**
- Modify: `.superpowers/sdd/warm-blueprint-v2/progress.md` (the ledger)

- [ ] **Step 1: Run every gate and the type checker**

Run: `npm run build && npx astro check && node .superpowers/sdd/warm-blueprint-v2/gate-phase3.mjs && node .superpowers/sdd/warm-blueprint-v2/gate-phase2.mjs && node .superpowers/sdd/warm-blueprint-v2/gate-layout.mjs`
Expected: build exit 0 with 2733 pages; `astro check` 0 errors 0 warnings; all three gates exit 0.

- [ ] **Step 2: Capture before/after screenshots of the visible change**

Radius 24→12 is the most visible change of the whole project so far: shoot the card-heavy surfaces (home, calculator, benchmarks, compare, games) in both modes at 1280px and 390px and compare against `/tmp/opencode/shots/` from the previous phase.

- [ ] **Step 3: Dispatch one fresh, read-only reviewer over the phase diff**

Same protocol as Phase 2: a `general` subagent examines the whole commit against `DESIGN.md`, hand-verifies its findings, and reports. Critical and Important findings get one fix pass folded into the commit; Minor findings are ledgered.

- [ ] **Step 4: Update the ledger and commit the phase**

Record the rulings, the per-file classification, the measured verification output and the final hash. Commit everything (including this plan) as one commit prefixed `Phase 3:`.
