---
version: 2.0
name: RunFps — Warm Blueprint
description: >-
  A warm, calm, fast-reading design system for a gaming hardware reference site.
  Warm-cream canvas (#FFFEFB) with a tiled SVG controller-pattern at 7% opacity,
  warm coffee ink (#1B1310) for every readable word, and a single muted deep-teal
  (#2E4B46) reserved exclusively for actions. Typography is a two-face system —
  Space Grotesk for display, Inter for body, JetBrains Mono for data. Everything
  readable is verified at 4.5:1 or better; nothing decorative ever carries meaning.

supersedes: "1.0 (shadcn clinical-blueprint)"
keeps: "the tiled SVG background — this is the brand's signature texture, not decoration"

colors:
  # ── Surfaces ──
  canvas: "#FFFEFB"          # warm off-white page
  canvas-soft: "#F8F4F0"     # cream card / inset surface
  canvas-sunk: "#F1ECE5"     # wells, table headers, input resting fill

  # ── Ink ladder (every step below 4.5:1 is DECORATION-ONLY) ──
  ink: "#1B1310"             # 18.15:1 — headings, all readable emphasis
  ink-soft: "#2F2A26"        # 14.07:1 — sub-headings
  ink-mid: "#4A443C"         #  9.54:1 — strong secondary text
  body: "#605D52"            #  6.54:1 — DEFAULT BODY TEXT
  body-mid: "#726C5C"        #  5.19:1 canvas / 4.78:1 card — metadata, helper text
  body-faint: "#939084"      #  3.17:1 — LARGE TEXT ONLY (18px+, or 14px bold)
  rule: "#E4DDD2"            #  1.34:1 — hairline borders (never text)
  disabled: "#C5C0B1"        #  DECORATION ONLY — dividers, disabled fills

  # ── Accent (one only) ──
  primary: "#2E4B46"         #  9.42:1 on canvas — CTAs, links, focus
  primary-hover: "#243C38"
  primary-soft: "#E3EAE7"    # active nav pill, selected row wash
  on-primary: "#FBFAF7"      #  9.10:1 on primary

  # ── Dark canvas (same roles, teal-tinted near-black) ──
  canvas-dark: "#0A0F0E"
  canvas-soft-dark: "#121715"
  canvas-sunk-dark: "#1A211E"
  ink-dark: "#EDEFEC"
  body-dark: "#9BA39C"
  body-mid-dark: "#A8B0A9"
  rule-dark: "#232926"
  primary-dark: "#82B7AB"    #  8.56:1 on dark canvas
  on-primary-dark: "#12211F"

  # ── Reserved semantics (never decorative) ──
  danger: "#B3261E"          # destructive / error ONLY
  success: "#2F6B3F"
  warning: "#8A5512"

typography:
  display-xl:   { face: display, size: 56px, weight: 500, line: 1.02, tracking: -0.02em }  # hero h1
  display-lg:   { face: display, size: 48px, weight: 500, line: 1.05, tracking: -0.02em }  # section h2
  display-md:   { face: display, size: 40px, weight: 500, line: 1.10, tracking: -0.015em }
  heading:      { face: display, size: 30px, weight: 600, line: 1.20, tracking: -0.02em }
  heading-sm:   { face: display, size: 24px, weight: 600, line: 1.30, tracking: -0.015em }
  subheading:   { face: body,    size: 18px, weight: 600, line: 1.55, tracking: -0.01em }
  body-lg:      { face: body,    size: 18px, weight: 400, line: 1.65 }
  body:         { face: body,    size: 16px, weight: 400, line: 1.60 }   # default prose
  body-strong:  { face: body,    size: 16px, weight: 600, line: 1.60 }
  body-sm:      { face: body,    size: 14px, weight: 400, line: 1.50 }
  caption:      { face: body,    size: 13px, weight: 400, line: 1.45 }
  eyebrow:      { face: body,    size: 13px, weight: 600, line: 1.0, tracking: 0.08em, transform: uppercase }
  button:       { face: body,    size: 16px, weight: 600, line: 1 }
  button-sm:    { face: body,    size: 14px, weight: 600, line: 1 }
  data:         { face: mono,    size: 15px, weight: 500, line: 1.4, features: tabular-nums }

rounded:
  none: 0px
  sm: 6px        # inline chips, tiny tags
  md: 12px       # THE canonical radius — cards, buttons, inputs, panels
  lg: 16px       # nested wells inside a card
  pill: 9999px   # badges, filter chips, scroll-to-top

spacing:
  base: 4px
  scale: { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, 2xl: 32, 3xl: 48, 4xl: 64, 5xl: 96 }

---

# RunFps — Warm Blueprint

> Warm cream paper, coffee ink, one teal accent, and a ghost of game controllers in the margins.

## Overview

RunFps is a reference tool. People arrive with one question — *"will my PC run it?"* — and leave with an answer. The design's only job is to make a dense hardware database feel calm, fast, and trustworthy.

Three ideas carry the whole system:

1. **Warm, never cold.** Every neutral carries a little cream or coffee in it. Nothing in this system is a pure gray. Pure black (`#0A0A0A`) and cool gray (`#F5F5F5`) are both banned — they were the previous system and they are why the site felt clinical.
2. **One accent, and it means "do this."** Deep teal appears *only* on things you can act on. If teal is on screen, it is clickable. This is what keeps 2,733 pages from turning into confetti.
3. **The pattern is the brand.** A tiled SVG of controllers, chips, and headsets sits at 7% behind everything. It is a texture you feel rather than see. It never sits on top of text, never competes with a card edge, and never gets removed for being "busy."

## The Signature Background

The tiled SVG is the one element carried over unchanged from v1 and it is **non-negotiable**.

| Property | Value |
|---|---|
| Asset | `/images/bg-pattern.svg` — 200 × 140 tile, 2° rotation |
| Stroke color | `#1B1310` (was `#0A0A0A` — warmed to match the ink) |
| Opacity | **7%** (was 6%) |
| Attach | `body::before`, `position: fixed`, `inset: 0`, `z-index: -1` |
| Dark mode | `filter: invert(1)` |

**Why 7% and not 6%:** the canvas lightened from `#F5F5F5` to `#FFFEFB` (luminance 0.913 → 0.991), which flattens the pattern's contrast from 1.134:1 to 1.130:1 — a drop too small to see. But the stroke also warmed from neutral black to coffee, and warm strokes at low opacity read *softer* than neutral ones. 7% restores the original presence at 1.150:1. The pattern looks the same as before. That is the goal.

**The one rule that protects it:** cards are always **fully opaque**. Because the pattern sits behind everything, a translucent or cream-on-cream card loses its edge and the grid dissolves into mush. Card separation comes from an opaque fill *plus* a hairline border — never from the shadow.

## Colors

### Surfaces

| Token | Value | Use |
|---|---|---|
| `canvas` | `#FFFEFB` | Page background (with the pattern on top of it) |
| `canvas-soft` | `#F8F4F0` | Card fills, inset panels |
| `canvas-sunk` | `#F1ECE5` | Table headers, input resting fill, code wells |

Three tones, all warm. They stack as canvas → card → well, which is how depth is created in this system. **Not shadows.**

### The ink ladder

Seven steps, and the order matters: walk down only as far as the content allows.

| Token | Value | Contrast | Allowed use |
|---|---|---|---|
| `ink` | `#1B1310` | 18.15:1 | Headings, emphasis, button labels, icons |
| `ink-soft` | `#2F2A26` | 14.07:1 | Sub-headings, strong labels |
| `ink-mid` | `#4A443C` | 9.54:1 | Secondary text that must still be read easily |
| `body` | `#605D52` | 6.54:1 | **Default body text.** The workhorse. |
| `body-mid` | `#726C5C` | 5.19:1 canvas · 4.78:1 card | Metadata, timestamps, helper text — still fully readable |
| `body-faint` | `#939084` | 3.17:1 | ⚠️ **Large text only** — 18px+, or 14px at weight 600+. Never body copy. |
| `disabled` | `#C5C0B1` | 1.80:1 | 🚫 **Decoration only.** Dividers, disabled fills, placeholder ghosts. Never readable text. |

> **The rule:** if a human must *read* it, it uses `ink`, `ink-soft`, `ink-mid`, `body`, or `body-mid`. `body-faint` is for big quiet numbers. `disabled` is for shapes.

This ladder is why v1 scored 77. v1 used `#737373` as its body gray, which is **4.35:1 on `#F5F5F5` — it failed AA** on nav links, footer links, and helper text across the site. `body` at 6.54:1 fixes that outright. The restyle and the accessibility fix are the same change.

### Accent — deep teal

| Token | Light | Dark |
|---|---|---|
| `primary` | `#2E4B46` (9.42:1) | `#82B7AB` (8.56:1) |
| `on-primary` | `#FBFAF7` (9.10:1) | `#12211F` (7.37:1) |
| `primary-hover` | `#243C38` | `#9CC9BE` |
| `primary-soft` | `#E3EAE7` | `#1C2A27` |

Teal is **only** for: primary buttons, inline links, focus rings, the active nav item, selected filters, and chart highlights. It flips lighter in dark mode because a dark muted teal loses contrast against a dark canvas.

### Reserved semantics

`danger #B3261E` · `success #2F6B3F` · `warning #8A5512`

These appear **only** on errors, destructive actions, and validation. In v1 the red `#E7000B` was doing double duty — error red *and* a decorative radial glow behind the hero (`.hero-accent::before`). That glow is deleted. Red now means one thing.

### Genre badges — color as data, not decoration

A game database needs to tell you the genre at a glance. That is information, so the "one accent only" rule does not apply here — but the v1 implementation had **20 saturated Tailwind hues**, several of them indistinguishable (`#BE123C` vs `#B91C1C`). Nobody can hold 20 colors in their head.

**v2 collapses to six families.** Fewer colors, better scanning, calmer page. Each badge is a hue-tinted pill: the text is the hue, the fill is that hue at 14% over the card, the border at 32%.

| Family | Light text | Dark text | Contrast |
|---|---|---|---|
| Shooter / Competitive | `#2F5AA8` | `#7BA7E8` | 5.37:1 · 5.94:1 |
| RPG / Fantasy | `#6B4E9E` | `#B79BE0` | 5.28:1 · 6.06:1 |
| Strategy / Tactics | `#4A6B2A` | `#A3C77E` | 4.98:1 · 7.22:1 |
| Racing / Sports | `#8A5615` | `#D9A65C` | 5.02:1 · 6.51:1 |
| Open-world / Adventure | `#9B3A62` | `#E08FB4` | 5.31:1 · 6.06:1 |
| Sandbox / Indie | `#4A5568` | `#9AA6B8` | 6.03:1 · 5.90:1 |

All twelve clear 4.5:1 on their own fills. The remaining ~14 v1 genres map into these six — e.g. Battle Royale, Mil-Shooter, MOBA → Shooter; Survival, Extraction → Strategy; Simulation, City Builder → Sandbox; Action, Platformer, Fighting → Shooter or Open-world.

Two constraints keep badges from fighting the page:
- **No badge may use teal or red.** Teal means "clickable." Red means "error."
- Badges are 13px, weight 600, JetBrains Mono, `pill` radius — they read as data chips, not decoration.

## Typography

Three faces, three jobs. No face is ever used outside its job.

| Face | Role | Weights | Notes |
|---|---|---|---|
| **Space Grotesk** | Display — h1 through h3, stat values | 500, 600 | Carries the brand's personality. Geometric with real character. |
| **Inter** | Body — paragraphs, nav, buttons, labels | 400, 600 | The workhorse. |
| **JetBrains Mono** | Data — FPS figures, GPU names, dates, badges | 500 | `tabular-nums` **on** so digits align in tables. Always. |

> **Why not switch the display face to Inter?** The source design this is based on specifies a proprietary display font and suggests Inter as its substitute. **Don't.** Inter is already the body face here — using it for headlines too collapses the two-voice system and the site stops looking designed. Space Grotesk already plays the display role and gives RunFps its own voice. This is the one deliberate departure from the source system.

### Scale

| Token | Size | Weight | Line | Tracking |
|---|---|---|---|---|
| `display-xl` | 56 | 500 | 1.02 | -0.02em |
| `display-lg` | 48 | 500 | 1.05 | -0.02em |
| `display-md` | 40 | 500 | 1.10 | -0.015em |
| `heading` | 30 | 600 | 1.20 | -0.02em |
| `heading-sm` | 24 | 600 | 1.30 | -0.015em |
| `subheading` | 18 | 600 | 1.55 | -0.01em |
| `body-lg` | 18 | 400 | 1.65 | — |
| `body` | 16 | 400 | 1.60 | — |
| `body-sm` | 14 | 400 | 1.50 | — |
| `caption` | 13 | 400 | 1.45 | — |
| `eyebrow` | 13 | 600 | 1.0 | +0.08em, uppercase |
| `data` | 15 | 500 | 1.4 | tabular-nums |

**Body text is 16px, not 14px.** v1's 14px was tuned for a dense dashboard; this is a reading site with explanations and comparisons. 16px is the floor for prose anywhere on the site.

Headlines are **sentence case**. Nothing at display size is ever uppercased.

### Fluid sizing

`display-xl` and `display-lg` step down at breakpoints rather than shrinking continuously:

| Breakpoint | h1 | h2 |
|---|---|---|
| < 640px | 32px | 28px |
| 640–1023px | 44px | 38px |
| ≥ 1024px | 56px | 48px |

## Layout

- **Container** 1280px, centered. Gutters 16 / 24 / 32px.
- **Section padding** 48px mobile → 64px tablet → 96px desktop.
- **Card padding** 24px desktop, 20px mobile.
- **Element gap** 8px inside a component, 16–24px between components.
- **Breakpoints** mobile <768 · tablet 768–1023 · desktop ≥1024. Grids go 1-up → 2-up → 3/4-up.
- **Line length** prose caps at ~72ch. Full-width paragraphs are not readable.

### Air is a feature

v1 was compact: 48px sections, 16px card padding. v2 is deliberately roomier. The gap between a heading and the paragraph under it is what makes a dense database feel calm. **When a screen feels cluttered, the fix is almost always more space, not less content.**

## Elevation & Depth

| Level | Treatment | Use |
|---|---|---|
| 0 — Flat | Fill only | Hero, section bands |
| 1 — Hairline | 1px `rule` + opaque `canvas-soft` fill | **All cards.** The default. |
| 2 — Well | 1px `rule` + `canvas-sunk` fill | Table headers, inputs at rest, nested panels |
| 3 — Float | `0 2px 8px rgba(27,19,16,.10)` | **Only** menus and overlays: language menu, mobile menu, consent banner, scroll-to-top |

**No lift on hover.** Cards change state with a border-color shift and a `transition: 120ms` — never `translateY`, never a growing shadow. The scroll-to-top button is the single exception (it is a floating control, not content).

Depth comes from warm tonal stacking, not from drop shadows. v1's stacked hairline-plus-offset card shadow is removed — with a pattern behind every page it only added noise.

## Shapes

| Token | Value | Use |
|---|---|---|
| `sm` | 6px | Small tags, inline chips |
| `md` | **12px** | **Cards, buttons, inputs, panels — the canonical radius** |
| `lg` | 16px | Nested wells inside a card |
| `pill` | 9999px | Badges, filter chips, avatar, scroll-to-top |

v1 used 24px cards and 18px buttons, which read as consumer-app soft. 12px everywhere reads as editorial and precise. **Migrate cards, buttons, and inputs in one pass** — a half-migrated site looks broken.

## Components

### Buttons

| Variant | Background | Text | Border | Height |
|---|---|---|---|---|
| `primary` | `primary` | `on-primary` | none | 48px |
| `secondary` | `ink` | `on-primary` | none | 48px |
| `outline` | transparent | `ink` | 1px `ink` | 48px |
| `ghost` | `canvas-soft` | `ink` | none | 48px |
| `text` | transparent | `primary` | none | 40px |

All: radius `md` 12px, padding 12px 24px, font `button` 16/600, `transition: 120ms`.

**Every interactive control is at least 48 × 48px** — buttons, inputs, selects, nav items, the menu toggle, the scroll-to-top button. This is WCAG 2.5.5 (AAA) and it is non-negotiable; v1 was at 44px on mobile.

Buttons never lift, never scale. Hover darkens the fill by one step.

### Inputs

| State | Treatment |
|---|---|
| Rest | `canvas-sunk` fill, no border, radius `md`, padding 12px 16px, font `body` |
| Hover | fill shifts one step lighter |
| Focus | `primary` 2px ring, 2px offset, fill returns to `canvas` |
| Error | 1px `danger` border + `danger` helper text below |
| Disabled | `disabled` fill, `disabled` label — and `aria-disabled` |

Every input and select has a real `<label for>`. Placeholders are never labels — they disappear exactly when someone needs them.

### Cards

Opaque `canvas-soft` fill · 1px `rule` border · radius `md` · padding 24px · **no shadow**. Nested regions inside a card use `lg` radius and a `canvas-sunk` fill.

### Header

Sticky, `canvas` at 92% with `backdrop-blur-md`. (v1 used 80% — too transparent, the background pattern ghosted through the nav.) Height 64px desktop / 56px mobile. Nav links use `body-mid`, going to `ink` on hover; the active item gets a `primary-soft` pill and `ink` text. Logo is Space Grotesk 600.

### Footer

`ink` background with `canvas-soft` text, 64px vertical padding. Fixed-dark in both modes — it is the one solid dark surface on the page and it anchors the composition.

### Scroll-to-top

44px circle, `paper` fill, `rule` border, `md` shadow. **Hover lifts 2px** — permitted because it is a floating control. Tap target padded to 48px via a transparent inset.

### Stat blocks

Label in `eyebrow` set in `body-mid` — **not** `body-faint`, because an eyebrow is 13px small text and must clear 4.5:1. Value in Space Grotesk 600 at `display-md` with `tabular-nums`. No card chrome — the type alone carries it.

### Data tables

Header row: `canvas-sunk` fill, `eyebrow` type, sticky. Body rows: `body-sm` with `data` face for every number. Row dividers are 1px `rule`. Row hover is a `primary-soft` wash at 40%. Numbers right-align; `tabular-nums` makes columns line up.

### Consent banner

Fixed bottom, `canvas` fill, `md` radius, `md` shadow. One `primary` button, one `ghost` button.

## Dark Mode

Toggled by a `.dark` class on `<html>`, persisted in `localStorage`, defaulting to `prefers-color-scheme`. Set before first paint to avoid a flash.

| Role | Light | Dark |
|---|---|---|
| Canvas | `#FFFEFB` | `#0A0F0E` |
| Card | `#F8F4F0` | `#121715` |
| Well | `#F1ECE5` | `#1A211E` |
| Ink | `#1B1310` | `#EDEFEC` |
| Body | `#605D52` | `#9BA39C` |
| Body-mid | `#726C5C` | `#A8B0A9` |
| Rule | `#E4DDD2` | `#232926` |
| Primary | `#2E4B46` | `#82B7AB` |

The dark canvas is **teal-tinted near-black**, not a neutral inversion — it keeps the warm-cool relationship intact instead of turning the site into a gray slab. The SVG pattern keeps using `filter: invert(1)` and needs no other change.

`<meta name="theme-color">` must be updated to `#FFFEFB` / `#0A0F0E`. Leaving it at `#F5F5F5` puts a cold gray bar above a warm page on mobile — an obvious, cheap-to-fix break.

## Accessibility Contract

Accessibility is a **release gate**, not a cleanup task. Lighthouse Accessibility must be **100** on the home page, the calculator, the optimizer, and one game detail page, in both light and dark mode.

Every color pair in this document was verified by calculation, not by eye. Ratios are recorded next to each token so a future change can be checked before it ships.

**The four rules:**

1. **Readable text ≥ 4.5:1.** Large text (18px+, or 14px at weight 600+) may drop to 3:1. Everything readable uses `ink` through `body-mid`.
2. **`disabled #C5C0B1` and `body-faint #939084` are never body copy.** `body-faint` is large-text only; `disabled` never carries a word anyone must read.
3. **Focus is always visible** — 2px `primary` ring at 2px offset, on every interactive element, in both modes. Never `outline: none` without a replacement.
4. **Nothing is communicated by color alone.** Genre badges pair hue with a text label. Errors pair red with an icon and a message.

Also required: skip link (already present), `<html lang>` set per locale, every image has `alt`, every form control labelled, heading levels never skip, and `prefers-reduced-motion` honored on all animation.

## Do's and Don'ts

### Do

- Keep every neutral warm. There is no pure white and no pure black in this system.
- Use deep teal **only** on things you can act on. If it is teal, it is clickable.
- Keep cards opaque and hairline-bordered so the pattern never eats the grid.
- Give dense screens more air before you remove content.
- Let the ink ladder do the work — pick the lightest step the content still allows.
- Verify contrast by calculation before shipping a new color.

### Don't

- Don't use `#0A0A0A`, `#171717`, `#F5F5F5`, or `#FAFAFA`. They are v1 colors and they are what made the site feel cold.
- Don't put teal on badges, tags, or decorative marks. It means "action."
- Don't use red for decoration. v1's red hero glow is deleted for this reason.
- Don't lift cards on hover, and don't stack drop shadows on content.
- Don't use `disabled` or `body-faint` for text someone has to read.
- Don't raise the background pattern above 8%, put it over text, or remove it.
- Don't use `pill` radius for buttons or cards — pills are for badges and chips only.

## Migration Order

Low risk first. Each phase is independently shippable and independently revertable.

| Phase | Change | Risk |
|---|---|---|
| 1 | Ink ladder, warm hairlines, `theme-color` meta | ~none — **fixes the 4.35:1 contrast failure** |
| 2 | Type scale to 16px body, section air, fluid headings | low |
| 3 | Radius 24/18 → 12 across cards, buttons, inputs; flatten shadows | medium — do in one pass |
| 4 | Teal accent, delete red hero glow, dark mode warm-up | low |
| 5 | Six-family genre badges, collapse from 20 hues | medium — touches data mapping |

Phase 1 alone should take Lighthouse Accessibility from 77 to 100. Everything after it is taste, not correctness — ship Phase 1 first and measure before starting Phase 2.
