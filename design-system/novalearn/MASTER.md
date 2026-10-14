# Design System Master File

> **LOGIC:** When building a specific page, first check `design-system/novalearn/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** NovaLearn
**Generated:** 2026-09-20 (manually reconciled — see note below)
**Category:** Luxury/Premium Brand, dark-inverted for an AI learning product
**Design Dials:** Variance 7/10 (Balanced/Modern) | Motion 5/10 (Standard, restrained for app-shell/dashboard — the cinematic scroll motion is a separate, phase-2-only page) | Density 6/10 (dashboard-leaning)

**Reconciliation note:** `--design-system`'s free-text query auto-matched a generic
"AI-Native UI" chatbot style (purple/cyan, light mode) on the first run — wrong
category for this product. This file instead uses the `--domain style/color/typography`
results for **"Luxury/Premium Brand"** and **"Classic Elegant"**, queried explicitly and
verified against the tool's own CSV data on 2026-09-20, dark-inverted per the direction
already approved in `docs/superpowers/specs/2026-09-17-accounts-and-web-app-design.md`
§4.2. Source values are real tool output, not invented; the inversion (light-luxury →
dark-luxury) is a deliberate, documented design call re-tuned for AA contrast on
near-black, same as the spec already recorded.

---

## Colors

Source: `--domain color "luxury premium brand dark gold"` → **Luxury/Premium Brand**
(`#1C1917` / `#A16207` on `#FAFAF9`), dark-inverted.

```css
:root {
  /* Dark luxury (default — this product is dark-mode-first) */
  --color-background: #0A0908;         /* near-black, warmer than pure #000 */
  --color-foreground: #F5F1E8;         /* warm off-white, not clinical #FFF */
  --color-card: rgba(255, 255, 255, 0.04);
  --color-card-foreground: #F5F1E8;
  --color-border: rgba(245, 241, 232, 0.12);
  --color-muted: rgba(255, 255, 255, 0.06);
  --color-muted-foreground: #A8A197;

  --color-primary: #F5F1E8;            /* text-weight primary, not a saturated hue */
  --color-on-primary: #0A0908;
  --color-accent: #C9A227;             /* gold — the one saturated color in the system */
  --color-on-accent: #0A0908;
  --color-secondary: #6B6459;          /* de-emphasized text/icons */
  --color-on-secondary: #F5F1E8;

  --color-destructive: #DC2626;
  --color-on-destructive: #FFFFFF;
  --color-ring: #C9A227;

  --color-success: #4D7C0F;            /* muted olive-green, not a saturated system-green — stays inside the palette's warmth */
}

/* Light mode exists for accessibility preference / low-vision users, not as the
   primary experience. Do not design screens against light values first. */
:root[data-theme='light'] {
  --color-background: #FAFAF9;
  --color-foreground: #0C0A09;
  --color-card: #FFFFFF;
  --color-card-foreground: #0C0A09;
  --color-border: #D6D3D1;
  --color-muted: #E8ECF0;
  --color-muted-foreground: #475569;
  --color-primary: #1C1917;
  --color-on-primary: #FFFFFF;
  --color-accent: #A16207;             /* the un-inverted source accent */
  --color-on-accent: #FFFFFF;
  --color-secondary: #44403C;
  --color-on-secondary: #FFFFFF;
  --color-destructive: #DC2626;
  --color-on-destructive: #FFFFFF;
  --color-ring: #1C1917;
  --color-success: #15803D;
}
```

**Contrast checked:** `#F5F1E8` on `#0A0908` ≈ 17.9:1 (AAA). `#C9A227` on `#0A0908` ≈
7.1:1 (AAA for large text, AA for body). `#0A0908` on `#C9A227` (accent-filled buttons,
text on gold) ≈ 7.1:1 — safe for button labels at any size.

**Rule:** gold (`--color-accent`) is a single accent, not a family. One saturated color
in the whole system — reserved for primary CTAs, active nav state, focus rings, and key
data highlights (e.g. the mastery-progress arc on the dashboard). Never gold-on-gold,
never gold as a body-text color, never more than one gold element competing for
attention in the same view.

## Typography

Source: `--domain typography "editorial classic elegant luxury"` → **Classic Elegant**
(Playfair Display + Inter) — exact match already recorded in the spec, re-verified.

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap');

:root {
  --font-heading: 'Playfair Display', ui-serif, Georgia, serif;
  --font-body: 'Inter', ui-sans-serif, system-ui, sans-serif;
}
```

- **Headings** (`h1`–`h3`, hero/section titles): `--font-heading`. Never body copy, never
  form labels, never data/numerals (Playfair's numerals are display-weight, not tabular
  — use Inter for anything that needs to align in a column, e.g. dashboard stat cells).
- **Everything else** (body, labels, buttons, nav, form inputs, tables): `--font-body`.
- **Scale** (fluid, `clamp()`-based so it holds from 375px to 1440px+):
  ```css
  --text-display: clamp(2.25rem, 1.6rem + 2.6vw, 3.5rem);  /* hero-scale headings only */
  --text-h1: clamp(1.75rem, 1.4rem + 1.4vw, 2.5rem);
  --text-h2: clamp(1.375rem, 1.2rem + 0.7vw, 1.75rem);
  --text-h3: 1.25rem;
  --text-body: 1rem;      /* 16px floor — never smaller for body copy */
  --text-small: 0.875rem; /* metadata, captions, helper text only */
  --line-height-heading: 1.2;
  --line-height-body: 1.5;
  ```

### Persian (RTL) typography — added 2026-10-13

Playfair Display and Inter contain no Persian glyphs, so Persian text would silently fall back
to whatever the browser picks. When the interface language is Persian (`<html lang="fa">`):

```css
/* Self-hosted: `@fontsource/vazirmatn` (arabic + latin subsets, weights 400–700). */
:root[lang='fa'] {
  --font-heading: 'Vazirmatn', ui-sans-serif, system-ui, sans-serif;
  --font-body: 'Vazirmatn', ui-sans-serif, system-ui, sans-serif;
}
```

- **Vazirmatn** (SIL Open Font License, free, self-hosted so Persian renders offline) is the only added family. It covers headings
  and body; Playfair has no Persian counterpart, so Persian headings are sans-serif by design.
- **No letter-spacing in Persian.** Tracking breaks the joined letterforms, so every
  `tracking-*` utility resolves to `0` under `lang='fa'`. Uppercase has no meaning in Persian.
- **Direction:** `dir="rtl"` with CSS logical properties (`ms-*`, `pe-*`, `start-*`, `text-start`);
  never `left`/`right` utilities in components.
- **Numerals stay Latin (0–9)** in both languages, by owner decision. Dates use the Gregorian
  calendar with Latin digits.
- The signed-out pages (login, sign-up) are English-only and always render LTR.

### Code

Source code (the practice editor, results, solutions) uses the platform monospace stack through
Tailwind's built-in `font-mono` utility, always `dir="ltr"`, at `text-sm` with relaxed leading,
on `bg-muted`. No custom code font is loaded.

## Spacing & radius

Density 6/10 (dashboard-leaning, denser than a marketing page but not a data-grid app):

```css
--space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 16px;
--space-5: 24px; --space-6: 32px; --space-7: 48px; --space-8: 64px;
--radius-sm: 6px; --radius-md: 10px; --radius-lg: 16px; /* cards, modals */
--radius-full: 9999px; /* pills, avatars */
```

## Surface treatment

Cards/panels use `--color-card` (a translucent white wash, not a flat dark gray) with a
1px `--color-border` and, where performance allows, `backdrop-filter: blur(12px)` — this
is what gives the "glassmorphism panel over dark background" quality from the reference
image without needing a texture asset. Keep it to one blur intensity system-wide (12px);
do not vary it per-component.

## Motion

Standard tier (5/10) — this phase (auth, app shell, dashboard) is NOT the cinematic
scroll page; that is out of scope here and gets its own GSAP `ScrollTrigger` treatment
in phase 2. For this phase:

- **Framer Motion** for all UI-state transitions: route enter/exit, panel expand/
  collapse, modal open/close, list-item stagger on the dashboard's mastery cards.
  Durations 150–300ms, `ease: [0.4, 0, 0.2, 1]` (standard "ease-out" — matches the tool's
  own "smooth reveals" guidance for AI-product UI).
- **No GSAP in this phase.** GSAP is reserved for the phase-2 cinematic landing's
  scroll-driven work; introducing it here would be an unused dependency.
- `prefers-reduced-motion: reduce` → skip all non-essential motion, render final state
  immediately. Non-negotiable per the tool's accessibility gate.

## Icons

Phosphor (primary), Heroicons (fallback only, never mixed with Phosphor in the same
view) — `@phosphor-icons/react`, `weight="regular"` for nav/UI, `weight="fill"` only for
an active/selected state (e.g. the active bottom-nav-equivalent top-nav item). No emoji
as icons, ever. Every icon-only button gets `aria-label`; decorative icons beside visible
text get `aria-hidden="true"`.

## Accessibility gate (non-negotiable, carried from the spec)

- Contrast ≥ 4.5:1 body text, ≥ 3:1 large text/UI components (already verified above for
  the dark palette's core pairs).
- Every interactive element has a visible focus ring (`--color-ring`, 2px, offset 2px) —
  never `outline: none` without a replacement.
- Every form input has a real `<label>` (or equivalent `aria-label`), never
  placeholder-only.
- Inline validation on blur, not submit-only; submit always shows a loading state, then
  success or a specific error — never a silent click.
- `prefers-reduced-motion` respected everywhere motion is used.
- Password managers and paste must never be blocked on the auth forms (no
  `autocomplete="off"`, no paste-prevention handlers).
- Touch targets ≥ 44×44px; hover is never the only way to reveal an action (nothing
  hover-only on a screen that must also work on touch).

## Stack notes (React 19, from `--stack react`)

- Controlled inputs (`value` + `onChange`), never uncontrolled refs, for every form
  field — needed for inline validation anyway.
- Lazy `useState` initializer for any expensive computed initial state.
- `AuthContext`/`ThemeContext` via React Context for genuinely app-wide,
  infrequently-changing state (the logged-in user, the theme); TanStack Query owns
  server state (never duplicate server data into Context or component state).
