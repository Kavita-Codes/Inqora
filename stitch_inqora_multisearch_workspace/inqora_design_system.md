---
name: "Inqora Editorial SaaS"
description: "Strictly light-mode, restraint-first editorial SaaS design system for Inqora, pairing crisp slate ink and hairline borders with sky-blue primary actions and soft lavender secondary accents."
---

## Overview

Inqora is a unified multisearch workspace built for clarity, focus, and speed. The design system embraces a restraint-first editorial SaaS aesthetic: generous open whitespace, crisp typographic hierarchy, and 1px hairline borders on a pure white canvas. It deliberately avoids heavy neon gradients, glowing orbs, excessive glassmorphism, or crowded card grids.

## Colors

The palette is strictly light-mode, anchored by pure white (`#FFFFFF`) and cool slate tint (`#F8FAFC`) surfaces with deep slate ink (`#0F172A`) for high-contrast reading and muted slate (`#475569`) for secondary metadata. Refined sky blue (`#0284C7` / `#0EA5E9`) drives primary actions and active states, paired with soft light purple (`#EDE9FE` surface tint, `#7C3AED` accent) for secondary tags, plan highlights, recent queries, and saved states.

```yaml
colors:
  sky-blue: "#0284C7"
  sky-bright: "#0EA5E9"
  lavender-tint: "#EDE9FE"
  lavender-accent: "#7C3AED"
  primary: "#006398"
  on-primary: "#FFFFFF"
  primary-container: "#E7F2FF"
  on-primary-container: "#001D31"
  secondary: "#7C3AED"
  on-secondary: "#FFFFFF"
  secondary-container: "#EDE9FE"
  on-secondary-container: "#25005A"
  surface: "#FFFFFF"
  surface-subtle: "#F8FAFC"
  surface-container-low: "#F8FAFC"
  surface-container: "#F1F5F9"
  surface-container-high: "#E2E8F0"
  on-surface: "#0F172A"
  on-surface-variant: "#475569"
  outline: "#94A3B8"
  outline-variant: "#E2E8F0"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
```

## Typography

Headings use **Plus Jakarta Sans** with tight letter-spacing for a crisp, geometric editorial presence. Body copy, navigation links, chips, and metadata use **Inter** for clean legibility at every scale.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 48px
    letterSpacing: -0.8px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.4px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
```

## Layout & Spacing

The workspace uses a centered, generous layout on a 4px/8px grid. The top navigation bar spans full width at 64px height with a 1px hairline bottom border (`#E2E8F0`). The main search workspace centers vertically with ample breathing room and constrains the search container to a focused reading width (`max-w-3xl`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 32px
```

## Elevation & Depth

Structure is communicated primarily through whitespace and crisp 1px hairline borders (`#E2E8F0`) rather than heavy drop shadows. Subtle elevation is reserved solely for the primary search input container (`0 2px 8px rgba(15, 23, 42, 0.04)`) and interactive focus rings. Backdrop blur and glassmorphism are not used.

## Shapes

Corners are disciplined and geometric, staying within a 10px–14px range for primary containers and inputs, with pill shapes reserved for compact filter and recent-query chips.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 14px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp, immediate, and understated. Hover and focus transitions resolve in 120ms using `ease-out`, with zero decorative looping animations.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

Copy is calm, direct, and utility-first. Use sentence case for headlines, labels, and chips. Avoid hype or buzzwords; keep metadata understated and scannable.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
