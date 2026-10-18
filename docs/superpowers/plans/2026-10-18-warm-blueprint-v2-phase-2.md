# Warm Blueprint v2 — Phase 2 (Type and Air) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move RunFps onto DESIGN.md v2's type scale — a 16px prose floor, fluid display headings, the 48/64/96 section rhythm, 24px card padding, and a 48×48 minimum for every interactive control.

**Architecture:** Tailwind v4 is configured by CSS, so the scale is changed by redefining the `--text-*` theme variables rather than editing 458 utility call sites (Phase 1's Ruling 9). Two new `@utility` rules carry the fluid display steps. Only the sites whose *semantics* change get touched: prose moves from `text-sm` to `text-base`, and the 21 `h1`s move to `display-xl`.

**Tech Stack:** Astro 7, Tailwind CSS 4.3 (`@theme` / `@utility`), no test framework — verification is a Node gate script that reads the **built** `dist/`.

**Spec:** `DESIGN.md` (v2.0). Binding. Phase 2 is the §Migration Order row "Type scale to 16px body, section air, fluid headings".

## Global Constraints

- **Spec wins over the brief.** If this plan and `DESIGN.md` disagree, `DESIGN.md` wins and the executor ledgers a ruling.
- **One commit for the whole phase**, at the end. Every commit must leave `git status` clean and `npm run build` green. A user requirement, and it overrides the skill's per-task commit step.
- **Do not push.** `runfps.com` stays on v1 until the user says otherwise.
- **No new dependencies.** No `npx playwright install`.
- **Never restructure, rename, or re-content.** No changes to translations, routing, data models, or schema.org markup.
- **`DESIGN.md` §Do's and Don'ts** are live: no `#0A0A0A`, `#171717`, `#F5F5F5`, `#FAFAFA`; no pure black/white; no cool gray; teal means "action" only; red means "error" only; no badge may use teal or red; no hover lift (`translateY`/`scale`/growing shadow) except the floating scroll-to-top's permitted 2px; keep the tiled background, the mono font, the opaque cards, and the 14 genre hues exactly as committed in `96ce3d7`.
- **The 16px floor is prose, not everything.** `DESIGN.md` §Scale: "16px is the floor for prose anywhere on the site." The scale still provides `body-sm` 14/1.50 and `caption` 13/1.45 for labels, metadata and status strings — those stay.
- **Line endings:** `global.css` and `src/data/genres.js` are CRLF; the rest of `src` is LF. Any scripted rewrite must operate on whole lines and never rewrite a line ending. A normalising rewrite inflates the diff to the whole file.
- **Verification is measured, never asserted from intent.** No browser exists on this machine, so every claim is read from `dist/` or from the emitted inline `<style>`.

## Review Focus

The five failure modes the spec implies but no task's own tests exercise, most likely first:

1. **Client-rendered markup.** `ui.noResults`, `ui.emptyState`, `ui.placeholderText` and the games-index card template live inside inline `<script>` template literals. A sweep that only matches `<p class="...">` in `.astro` source misses them, so the first paint and the post-hydration paint disagree. Task 3 tests the built HTML for these strings.
2. **The other five locales.** de/fr/es/pt strings are longer than English. A 16px subtitle or a `min-h-12` nav item can wrap where English did not. Task 3 and Task 6 test all six locales in `dist/`, not just `en`.
3. **Narrow viewport (320px).** `display-xl` at 32px, plus a longer translated heading, is the likeliest source of horizontal overflow. Not testable without a browser — flagged to the human, not claimed.
4. **Control labels swept by accident.** 272 `text-sm` uses exist and only ~62 are prose; a blunt sweep turns nav and button labels into 16px and changes header height. Task 3's manifest is explicit and the gate pins the surviving count.
5. **`@utility` with a nested `@media`.** Tailwind v4 is expected to compile it, but if it does not, the fluid steps silently degrade to a single size. Task 2 asserts all three breakpoint values are present in the emitted CSS.

---

### Task 1: Workspace, gitignore, and the gate harness (RED)

**Files:**
- Create: `.superpowers/sdd/warm-blueprint-v2/gate-phase2.mjs`
- Create: `.superpowers/sdd/warm-blueprint-v2/progress.md`
- Modify: `.gitignore`

The gate inlines its own contrast helpers (`lum`, `ratio`, `over`, ~20 lines) rather than importing them. The previous session's helpers lived in `/tmp/opencode/`, which was wiped between sessions; the gate must be self-contained so it survives.

**Interfaces:**
- Produces: `node gate-phase2.mjs` → prints one section per check and exits non-zero if any check fails. Sections: `1 banned hexes`, `2 badge recipe`, `3 type scale`, `4 prose floor`, `5 fluid h1`, `6 section air`, `7 tap targets`, `8 schema`, `9 tailwind palette`. Tasks 2–7 flip sections 3–7 from RED to GREEN and must leave 1, 2, 8, 9 GREEN.
- Produces: the ledger file `progress.md`, first line `# SDD ledger — plan: docs/superpowers/plans/2026-10-18-warm-blueprint-v2-phase-2.md`.

- [ ] **Step 1: Create the workspace and ignore it**

`.superpowers/` is scratch and is what the superpowers skills use as a workspace, but it is not currently git-ignored, so anything written there would make `git status` dirty — which the phase's own rule forbids.

Add to `.gitignore`, under the existing `# logs` block:

```gitignore
# superpowers scratch workspace (plans, ledgers, gate scripts)
.superpowers/
```

Ledger: `Ruling: ignore .superpowers/ rather than keep gates in /tmp — /tmp/opencode was wiped between sessions and the previous ledger was lost; the workspace must live in the repo to survive — cost if wrong: one ignored directory`.

- [ ] **Step 2: Seed the ledger**

Write `.superpowers/sdd/warm-blueprint-v2/progress.md` with the identity line above, then a `## Pre-flight` section containing:

```
Pre-flight: no shared interfaces — each task owns disjoint files (global.css tokens,
<p> sites, <h1> sites, section wrappers, controls). The only shared artifact is the
gate script, produced by Task 1 and consumed read-only by Tasks 2-7.
```

Also record the two findings from recon that change scope:
- `body-faint` / `disabled` / gray-400/500 count is **0** across `src`, so DESIGN.md §Stat blocks' "eyebrow in body-mid, not body-faint" is **already satisfied** — dropped from the phase rather than re-implemented.
- There are **zero** `h2` at display size (`text-xl` or larger) across `src`; the 35 `h2`s are 15× `text-sm`, 12× `text-lg`, 7× `text-base`. So "fluid headings" means **h1 only**, and `display-lg` is defined for spec completeness but not applied to markup.

- [ ] **Step 3: Write the failing gate**

Create `.superpowers/sdd/warm-blueprint-v2/gate-phase2.mjs`. It reads the built site, so it needs a build first. Each section prints `name  value` lines and calls `fail(msg)` on violation; the process exits 1 if any section failed.

Sections and their assertions:

```
1 banned hexes      dist must contain no #0a0a0a #171717 #f5f5f5 #fafafa (case-insensitive),
                    and no `#e7000b` (the deleted v1 hero glow)
2 badge recipe      14 .badge-gen-* rules present, each with a light and a dark twin;
                    worst text-on-tint >= 4.5:1 using fill = hue at 0x20/255 over
                    card #f8f4f0 (light) / #121715 (dark)
3 type scale        emitted CSS must define, at :root scope via @theme:
                      --text-xs 13px/1.45   --text-sm 14px/1.5   --text-base 16px/1.6
                      --text-lg 18px/1.65   --text-xl 20px/1.4   --text-2xl 24px/1.3
                      --text-3xl 30px/1.2   --text-4xl 40px/1.1  --text-5xl 48px/1.05
                      --text-6xl 56px/1.02
                    AND the emitted `.display-xl` rule must contain 32px at base,
                    44px inside a min-width:640px media block, 56px inside min-width:1024px,
                    letter-spacing -0.02em, font-weight 500
4 prose floor       in EVERY locale's dist/*.html, no <p> may carry `leading-relaxed`
                    together with `text-sm` or `text-xs`; no <p> whose class list
                    contains `text-sm` may be the first <p> after an </h1>
                    (that is the page subtitle); and every <p> carrying
                    `leading-relaxed` must carry a `max-w-*` class (~72ch cap).
                    Count of <p ... text-sm ...> is recorded and must equal the
                    label/metadata set exactly.
5 fluid h1          every <h1> in dist carries `display-xl` and carries NO
                    text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl) class, no `tracking-tight`,
                    no `font-semibold`
6 section air       the three `py-8 sm:py-14` section wrappers and the footer wrapper
                    in src now compile to 48px at base, 64px at min-width:640px and
                    96px at min-width:1024px — asserted on the emitted CSS, and the
                    `.card` rule must be 24px padding with a 20px mobile override
7 tap targets       emitted CSS: `min-height: 48px` for the mobile select/button/.btn-like/
                    input override (was 44px); `.go-up-btn::after` present with
                    `inset: -2px` (44px visual + 4px = 48px hit area); and in EVERY
                    locale's dist the menu button, menu close button and .dark-toggle
                    each carry w-12 h-12, and every footer / header nav link carries
                    min-h-12
8 schema            JSON-LD counts unchanged from commit 96ce3d7:
                    VideoGame 1645, FAQPage 2645, BreadcrumbList 2655, BlogPosting 15
9 tailwind palette  zero class="...badge ...(bg|text|border)-(red|amber|green|...)-NNN
                    in dist (regression guard for commit 71fa674)
```

- [ ] **Step 4: Run the gate to verify it fails on exactly the Phase 2 sections**

Run: `cd "<repo>" && npm run build >/dev/null 2>&1 && node .superpowers/sdd/warm-blueprint-v2/gate-phase2.mjs`
Expected: exit 1, with sections **3, 4, 5, 6, 7** reporting failures and sections **1, 2, 8, 9** reporting PASS. Record the exact failure lines in the ledger.

If section 1, 2, 8 or 9 fails here, **stop** — the baseline is broken and this is not a Phase 2 problem. Use superpowers:systematic-debugging.

---

### Task 2: The type scale

**Files:**
- Modify: `src/styles/global.css` (`@theme` block, currently lines 100-106; then a new `@utility` pair after `@utility font-mono` at line 110-113)

**Interfaces:**
- Consumes: nothing.
- Produces: the ten `--text-*` theme variables and the `display-xl` / `display-lg` utilities that Tasks 3–6 rely on.

- [ ] **Step 1: Redefine the ladder in `@theme`**

In `src/styles/global.css`, inside `@theme`, after the `--font-*` declarations, replace the two radius lines' neighbour block with the scale. Map Tailwind's size ladder onto DESIGN.md's roles — `xs`=caption, `sm`=body-sm, `base`=body, `lg`=body-lg, `2xl`=heading-sm, `3xl`=heading, `4xl`=display-md, `5xl`=display-lg, `6xl`=display-xl:

```css
  /* ── Type scale (DESIGN.md §Scale) ──
     Tailwind's size ladder is re-pointed at the spec's values instead of its own
     defaults, so the 458 existing text-* call sites resolve to the v2 scale
     without being rewritten. Unitless line-heights survive nested font-size
     changes. text-sm stays 14px: the 16px floor applies to prose, which moves
     to text-base, not to labels and metadata. */
  --text-xs: 13px;    --text-xs--line-height: 1.45;
  --text-sm: 14px;    --text-sm--line-height: 1.5;
  --text-base: 16px;  --text-base--line-height: 1.6;
  --text-lg: 18px;    --text-lg--line-height: 1.65;
  --text-xl: 20px;    --text-xl--line-height: 1.4;
  --text-2xl: 24px;   --text-2xl--line-height: 1.3;
  --text-3xl: 30px;   --text-3xl--line-height: 1.2;
  --text-4xl: 40px;   --text-4xl--line-height: 1.1;
  --text-5xl: 48px;   --text-5xl--line-height: 1.05;
  --text-6xl: 56px;   --text-6xl--line-height: 1.02;
```

- [ ] **Step 2: Add the fluid display utilities**

Immediately after `@utility font-mono`, add both. `display-lg` is defined for spec completeness even though no markup uses it yet; Tailwind only emits utilities that are used, so it costs nothing.

```css
/* Fluid display headings - DESIGN.md §Fluid sizing. Discrete steps at the two
   breakpoints, not a continuous clamp: 32/44/56 for h1, 28/38/48 for h2.
   Weight is 500 per the spec's display-xl/display-lg rows, so markup must not
   re-add font-semibold. */
@utility display-xl {
  font-family: var(--font-display);
  font-size: 32px;
  line-height: 1.02;
  letter-spacing: -0.02em;
  font-weight: 500;
  @media (min-width: 640px) { font-size: 44px; }
  @media (min-width: 1024px) { font-size: 56px; }
}

@utility display-lg {
  font-family: var(--font-display);
  font-size: 28px;
  line-height: 1.05;
  letter-spacing: -0.02em;
  font-weight: 500;
  @media (min-width: 640px) { font-size: 38px; }
  @media (min-width: 1024px) { font-size: 48px; }
}
```

- [ ] **Step 3: Build and confirm the utilities compile with their media steps**

Run: `cd "<repo>" && npm run build 2>&1 | tail -3 && node -e "const h=require('fs').readFileSync('dist/en/index.html','utf8');const c=h.match(/<style[^>]*>([\s\S]*?)<\/style>/)[1];const i=c.indexOf('--text-base');console.log(c.slice(i-90,i+320))"`
Expected: build exits 0 with `2733 page(s) built`; the printed CSS contains `--text-base:16px` and `--text-base--line-height:1.6`.

**If the build reports an unknown at-rule or the token values are absent**, Tailwind's `@utility` does not accept the nested `@media` form in this version — fall back to plain rules in `@layer components` with the same three sizes, and ledger the change.

- [ ] **Step 4: Confirm `display-xl` emitted all three sizes**

Run: `cd "<repo>" && node -e "const h=require('fs').readFileSync('dist/en/index.html','utf8');const c=h.match(/<style[^>]*>([\s\S]*?)<\/style>/)[1];const m=c.match(/\.display-xl\{[^}]*\}/);console.log(m?m[0]:'NOT EMITTED');console.log(c.match(/@media[^{]*640px[^{]*\{[^@]*display-xl[^}]*\}/g))"`
Expected: `.display-xl{font-family:...;font-size:32px;...;font-weight:500}` and a `min-width:640px` block setting `font-size:44px`. `display-lg` will print `NOT EMITTED` — correct, nothing uses it yet.

- [ ] **Step 5: Run the gate**

Run: `node .superpowers/sdd/warm-blueprint-v2/gate-phase2.mjs`
Expected: section **3 type scale** now PASSes; sections 4, 5, 6, 7 still fail. Ledger the transition.

---

### Task 3: The 16px prose floor

**Files:**
- Modify: 21 page/component files. The exact `<p>` sites, by class shape:

| Class shape | Count | Action |
|---|---|---|
| `text-sm text-mid-gray dark:text-dark-mid-gray leading-relaxed` | 27 | `text-sm` → `text-base` |
| `mt-1 text-sm text-mid-gray dark:text-dark-mid-gray leading-relaxed` | 8 | same |
| `mt-3 text-sm text-mid-gray dark:text-dark-mid-gray leading-relaxed max-w-2xl` | 2 | same |
| `mt-1.5 text-sm text-mid-gray dark:text-dark-mid-gray leading-relaxed` | 1 | same |
| page subtitles: `text-sm text-mid-gray dark:text-dark-mid-gray mt-1` | 10 | same |
| page subtitles: `mt-1 text-sm text-mid-gray dark:text-dark-mid-gray` | 1 | same |
| `mt-6 sm:mt-3 text-sm sm:text-base ... max-w-lg leading-relaxed` | 1 | `text-sm sm:text-base` → `text-base` |
| 404/500 status sentences `id="nf-text"` / `id="err-text"` | 2 | same |
| `ui.placeholderText` / `ui.emptyState` / `ui.noResults` inside inline `<script>` | 3 | same |
| **labels** `text-sm font-medium text-ink dark:text-dark-ink mb-1` | 22 | **leave** — card headings, `body-sm` is correct |
| **metadata** `{brand} · {generation} · {year}` | 4 | **leave** |

**Interfaces:**
- Consumes: Task 2's `--text-base` (16px/1.6).
- Produces: nothing downstream.

- [ ] **Step 1: Build the explicit manifest**

List every target as `path:line` from the recon greps, so the rewrite is reviewable rather than global:

```
grep -rn 'leading-relaxed' src --include=*.astro | grep '<p '
grep -rn 'text-sm text-mid-gray dark:text-dark-mid-gray mt-1' src --include=*.astro
grep -rn 'id="nf-text"\|id="err-text"' src --include=*.astro
grep -rn 'ui.placeholderText\|ui.emptyState\|ui.noResults' src --include=*.astro
```

- [ ] **Step 2: Apply the substitution, line-atomically**

For each manifest line, replace the token `text-sm` with `text-base`, matching `/(?<![-:\w])text-sm(?![-a-z])/` so that `sm:text-base` and `text-smoke`-style neighbours are never touched. Read the file as a string, split on `\n`, edit only the listed line indices, and re-join with `\n` — this preserves every `\r`, which matters because a normalising rewrite would inflate the diff to whole files.

Leave `sm:text-base` on the `mt-6 sm:mt-3` site → it becomes plain `text-base`; record it.

- [ ] **Step 3: Cap prose at ~72ch**

`DESIGN.md` §Layout: "Line length prose caps at ~72ch. Full-width paragraphs are not readable." The existing `max-w-2xl` (672px at 16px Inter ≈ 75ch) already satisfies the 12 sites that have it. For the rest, add `max-w-[72ch]` to every prose `<p>` that carries `leading-relaxed` and has no `max-w-*` of its own. Inside a card or grid column 72ch never binds, so this is inert there and only ever prevents a genuinely full-width paragraph. Where the paragraph sits in a centred parent (the 404/500 status lines, the card empty states), add `mx-auto` so it stays centred instead of snapping left.

The gate then asserts the resulting invariant: every `leading-relaxed` `<p>` in `dist` carries a `max-w-*` class.

- [ ] **Step 4: Verify the sweep did not touch labels or metadata**

Run: `cd "<repo>" && echo "prose remaining:" && grep -rn 'leading-relaxed' src --include=*.astro | grep '<p ' | grep -c 'text-sm' && echo "labels intact:" && grep -rc 'text-sm font-medium text-ink dark:text-dark-ink mb-1' src --include=*.astro | grep -v ':0' | wc -l`
Expected: `prose remaining: 0`, `labels intact: 9` (the files that carry the label shape). Any non-zero prose count means a site was missed.

- [ ] **Step 5: Build and run the gate**

Run: `cd "<repo>" && npm run build 2>&1 | tail -2 && node .superpowers/sdd/warm-blueprint-v2/gate-phase2.mjs`
Expected: build exits 0; section **4 prose floor** PASSes on all six locales, including the client-rendered `ui.*` strings. Sections 5, 6, 7 still fail.

---

### Task 4: Fluid h1

**Files:**
- Modify: 21 files carrying an `<h1>`. 13 of them share one class string verbatim; the rest are listed below.

**Interfaces:**
- Consumes: Task 2's `display-xl` utility (sets size, line-height, tracking, weight).
- Produces: nothing downstream.

- [ ] **Step 1: Sweep the shared h1 shape with an exact-string replace**

`class="font-display text-2xl font-semibold text-ink dark:text-dark-ink tracking-tight"` appears on **13** h1s (about, terms, contact, methodology, privacy, faq, blog index, compare, benchmarks cpu/gpu index and slug). Replace all 13 with:

```
class="font-display display-xl text-ink dark:text-dark-ink"
```

- [ ] **Step 2: Hand-edit the remaining eight**

Each drops its `text-*` size classes, `tracking-*` and `font-semibold` (the utility supplies weight 500, line-height and -0.02em tracking per spec) and gains `display-xl`:

| File:line | From | To |
|---|---|---|
| `src/components/HeroSection.astro:20` | `font-display text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.03em] text-ink dark:text-dark-ink` | `font-display display-xl text-ink dark:text-dark-ink` |
| `src/pages/[locale]/games/[slug].astro:135` | `mt-4 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.03em] text-ink dark:text-dark-ink` | `mt-4 font-display display-xl text-ink dark:text-dark-ink` |
| `src/pages/[locale]/games/index.astro:27` | `font-display text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-ink dark:text-dark-ink` | `font-display display-xl text-ink dark:text-dark-ink` |
| `src/pages/[locale]/blog/[slug].astro:75` | `font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-ink dark:text-dark-ink` | `font-display display-xl text-ink dark:text-dark-ink` |
| `src/pages/[locale]/calculator.astro:79` | `font-display text-xl font-semibold text-ink dark:text-dark-ink tracking-tight` | `font-display display-xl text-ink dark:text-dark-ink` |
| `src/pages/[locale]/optimizer.astro:46` | same as above | same as above |
| `src/pages/[locale]/bottleneck.astro:37` | same as above | same as above |
| `src/pages/404.astro:17` and `src/pages/500.astro:17` | `font-display text-4xl sm:text-5xl font-semibold text-ink dark:text-dark-ink tracking-tight` | `font-display display-xl text-ink dark:text-dark-ink` |

`src/pages/index.astro:63` is a bare `<h1>` on the root locale-redirect stub with no classes; leave it and record why.

- [ ] **Step 3: Build and run the gate**

Run: `cd "<repo>" && npm run build 2>&1 | tail -2 && node .superpowers/sdd/warm-blueprint-v2/gate-phase2.mjs`
Expected: build exits 0; section **5 fluid h1** PASSes — every `<h1>` in `dist` carries `display-xl` and no competing size/tracking/weight class. Sections 6 and 7 still fail.

---

### Task 5: Section air and card padding

**Files:**
- Modify: `src/components/HeroSection.astro:18`, `src/components/FeatureGrid.astro:23`, `src/components/Footer.astro:16`, `src/pages/[locale]/index.astro:52,75`, `src/pages/404.astro:13`, `src/pages/500.astro:14`, `src/pages/index.astro:62`, `src/styles/global.css` (`.card`, lines 198-214)

**Interfaces:**
- Consumes: nothing. `py-12 sm:py-16 lg:py-24` are stock Tailwind spacing utilities (48/64/96px).

- [ ] **Step 1: Apply the 48/64/96 rhythm**

`DESIGN.md` §Layout: "Section padding 48px mobile → 64px tablet → 96px desktop."

| File:line | From | To |
|---|---|---|
| `[locale]/index.astro:52` and `:75` | `py-8 sm:py-14` | `py-12 sm:py-16 lg:py-24` |
| `components/FeatureGrid.astro:23` | `py-8 sm:py-14` | `py-12 sm:py-16 lg:py-24` |
| `components/HeroSection.astro:18` | `py-8 sm:py-14` | `py-12 sm:py-16 lg:py-24` |
| `components/Footer.astro:16` | `py-12 sm:py-16` | `py-12 sm:py-16 lg:py-24` |
| `pages/index.astro:62` | `px-4 py-8` | `px-4 py-12 sm:py-16 lg:py-24` |
| `pages/404.astro:13`, `pages/500.astro:14` | `py-16 sm:py-24` | `py-12 sm:py-16 lg:py-24` |

The three `card` empty-state wrappers (`calculator.astro:210`, `bottleneck.astro:78`, `optimizer.astro:93`, all `card ... py-16`) are card interiors, not page sections — leave them.

- [ ] **Step 2: Card padding 24px, 20px on mobile**

In `src/styles/global.css`, change `.card`'s `padding: 16px` to `24px`, and the existing `@media (max-width: 639px)` override from `14px` to `20px`. Note in a comment that the spec's two breakpoint statements (<768 and <640) disagree, and 640 was chosen to match §Fluid sizing's own table and the codebase's `sm:` usage:

```css
.card {
  background: var(--color-paper);
  border-radius: var(--radius-card);
  border: 1px solid var(--color-hairline);
  padding: 24px;                 /* DESIGN.md §Cards: 24px desktop */
}

@media (max-width: 639px) {
  .card {
    padding: 20px;               /* §Layout: 20px mobile. Spec says mobile <768 and
                                    headings step at 640; 640 wins, matching both the
                                    fluid table and the codebase's sm: breakpoint. */
  }
}
```

- [ ] **Step 3: Build and run the gate**

Run: `cd "<repo>" && npm run build 2>&1 | tail -2 && node .superpowers/sdd/warm-blueprint-v2/gate-phase2.mjs`
Expected: build exits 0; section **6 section air** PASSes (emitted `.p-12/.sm\:p-16/.lg\:p-24`-family declarations carry 48/64/96, and `.card` is 24px with a 20px mobile override). Section 7 still fails.

- [ ] **Step 4: Audit the remaining page wrappers**

Run: `grep -rnE 'class="[^"]*\bpy-(4|6|8|10)\b' src --include=*.astro | grep -vE '<p |<a |<button |<li |<span'`
Expected: only card interiors and small elements. Any page-level wrapper still under 48px is a miss — fix it and record it.

---

### Task 6: 48×48 tap targets

**Files:**
- Modify: `src/styles/global.css` (the `@media (max-width: 639px)` block at 115-131, and `.go-up-btn` at 597-641), `src/components/Header.astro:17,24-30,39,54,59-68`, `src/components/DarkModeToggle.astro:14`, `src/components/LanguageSwitcher.astro`, `src/components/ConsentBanner.astro`, `src/components/Footer.astro:21-58`

**Interfaces:**
- Consumes: nothing.
- Produces: nothing downstream.

`DESIGN.md` §Buttons: "Every interactive control is at least 48 × 48px — buttons, inputs, selects, nav items, the menu toggle, the scroll-to-top button. This is WCAG 2.5.5 (AAA) and it is non-negotiable; v1 was at 44px on mobile."

- [ ] **Step 1: Raise the mobile minimum from 44px to 48px**

In the `@media (max-width: 639px)` block, change all four `min-height: 44px` declarations (`select`, `button, .btn-like`, `input[type="text"], input[type="number"]`) to `min-height: 48px`.

- [ ] **Step 2: Give the scroll-to-top a 48px hit area while keeping its 44px visual**

`DESIGN.md` §Scroll-to-top: "44px circle ... Tap target padded to 48px via a transparent inset." Its existing `translateY(-2px)` hover is explicitly permitted — do not remove it. Add:

```css
/* The circle stays 44px; the padding element carries the 48px target.
   §Scroll-to-top permits this button's 2px hover lift - it is a floating
   control, not content. */
.go-up-btn::after {
  content: '';
  position: absolute;
  inset: -2px;              /* 44 + 2 + 2 = 48px hit area */
  border-radius: 50%;
}
```

- [ ] **Step 3: Size the header controls**

| Site | From | To |
|---|---|---|
| `DarkModeToggle.astro:14` | `w-9 h-9` (36px) | `w-12 h-12` (48px) |
| `Header.astro:39` `#menu-btn` | `w-10 h-10` (40px) | `w-12 h-12` |
| `Header.astro:54` `#menu-close-btn` | `w-7 h-7` (28px) | `w-12 h-12` |

Also apply `DESIGN.md` §Header's "Height 64px desktop / 56px mobile" to `Header.astro:17`'s `h-14`: → `h-14 lg:h-16`.

- [ ] **Step 4: Give nav links a 48px target without changing their type**

Desktop nav links (`Header.astro:24-30`) currently declare `px-3 py-2 text-sm`. The 14px label is correct (`body-sm`); only the target is short. Make them inline flex boxes with a 48px floor:

```
px-3 min-h-12 inline-flex items-center text-sm font-body font-medium text-mid-gray hover:text-ink dark:text-dark-mid-gray dark:hover:text-dark-ink rounded-pill transition-colors duration-120 no-underline whitespace-nowrap
```

Mobile menu links (`Header.astro:59-68`) take `min-h-12 flex items-center` in place of `block`. Preserve every other class exactly, then check the mobile menu still fits a 320px viewport: 10 links × 48px plus the panel header is ~530px — if it overflows, add `overflow-y-auto` and `max-h-[80vh]` to `#menu-panel`'s inner container and record it.

- [ ] **Step 5: Footer links**

All 17 links in `Footer.astro:21-58` use `block py-2 sm:py-0.5 text-sm …`. Replace `block py-2 sm:py-0.5` with `flex items-center min-h-12 py-2` so every locale and company link clears 48px at every breakpoint. Keep `text-sm` — these are `body-sm` labels, not prose. The `space-y-0 sm:space-y-1.5` wrapper spacing can drop to `space-y-0` since the 48px rows now provide the rhythm.

- [ ] **Step 6: Language switcher and consent banner**

Read `src/components/LanguageSwitcher.astro` and `src/components/ConsentBanner.astro` and bring every `<button>` / `<a>` / `<select>` up to a 48px minimum height (`min-h-12`, or `w-12 h-12` for icon-only controls). The consent banner's buttons are `DESIGN.md` §Consent banner's one `primary` and one `ghost` — both are 48px controls per §Buttons.

- [ ] **Step 7: Build and run the gate**

Run: `cd "<repo>" && npm run build 2>&1 | tail -2 && node .superpowers/sdd/warm-blueprint-v2/gate-phase2.mjs`
Expected: build exits 0; section **7 tap targets** PASSes and every other section still PASSes. `node` exits 0 for the first time.

---

### Task 7: Close the phase

- [ ] **Step 1: Full verification**

Run, and read every line of output:

```bash
cd "<repo>"
npm run build 2>&1 | tail -4                       # exit 0, 2733 pages
npx astro check 2>&1 | tail -6                     # 0 errors, 0 warnings
node .superpowers/sdd/warm-blueprint-v2/gate-phase2.mjs   # exit 0
```

- [ ] **Step 2: Confirm the tree is exactly the intended set**

Run: `git status --short && git diff --stat`
Expected: only `src/styles/global.css`, `src/components/*.astro`, `src/pages/**/*.astro`, `.gitignore`, and the new plan file under `docs/superpowers/plans/`. No `dist/`, no `.superpowers/`, no lockfile.

- [ ] **Step 3: One commit for the phase**

```bash
git add -A
git commit -F - <<'MSG'
Phase 2: v2 type scale, 16px prose floor, fluid headings, section air

DESIGN.md v2 §Scale, §Fluid sizing and §Layout, plus the §Buttons 48px floor.
Tailwind v4 is configured in CSS, so the scale is changed by re-pointing the
--text-* theme variables at the spec's values rather than editing 458 call
sites: xs 12→13, sm 14/20→14/1.5, base 16/24→16/1.6, lg 18/28→18/1.65,
2xl 24/32→24/1.3, 3xl 30/36→30/1.2, 4xl 36→40, 5xl 48→48/1.05, 6xl 60→56.
Line-heights are unitless so they survive nested font-size changes.

The 16px floor is prose, not everything: 62 <p> elements carrying running text
move from text-sm to text-base, while the 22 card-heading labels and 4
metadata lines stay on body-sm 14/1.5, which the scale still provides.

Headings become fluid: a display-xl utility sets 32/44/56 at the two
breakpoints with -0.02em tracking and weight 500, and all 21 h1s use it. The
spec's display-lg (28/38/48) is defined for completeness but no h2 uses it -
the 35 h2s in this codebase are group labels, not section headings.

Air: section padding moves to 48/64/96, card padding 16/14 → 24/20, and every
interactive control now clears 48×48 - the header and menu toggles, both nav
rows, the 17 footer links, and the scroll-to-top, whose 44px circle keeps its
spec-permitted 2px hover lift and gains a 48px transparent hit area.

Verified: build exit 0 / 2733 pages; astro check 0 errors 0 warnings; the Phase 2
gate reads the built CSS and dist HTML for all six locales and exits 0 - type
scale values, prose floor with no <p> left on text-sm, every h1 on display-xl,
section padding and card padding, the 48px controls - with the Phase 1 and 5
regressions (banned v1 hex, badge contrast, JSON-LD counts, no Tailwind-palette
badges) still green. Not pushed.
MSG
git status --short
```

- [ ] **Step 4: Ledger the close**

Append to `.superpowers/sdd/warm-blueprint-v2/progress.md`: the commit hash, the three verification command outputs, and any `Ruling:` lines made during Tasks 1–6.

---

## Final review

Dispatch one reviewer on the most capable available model against the whole-branch diff (`git merge-base` … HEAD) with this plan and `DESIGN.md`, the Review Focus list above, and the ledger's `Ruling:` lines. Grade findings by what a reasonable person using the site gets, not by whether the spec names the input. Critical and Important findings get one fix pass, each fixed by a test that failed first; Minor findings are ledgered and reported to the human, not fixed.

Then run superpowers:finishing-a-development-branch. Do not push.
