# Design Spec

This document summarizes the visual system and how to use it in the web app.

## Design tokens

Defined in `src/styles/design-tokens.css` and mapped in `tailwind.config.ts`.

- Primary: vivid blue scale (`--color-primary-*`, `--primary`)
- Accent: teal scale (`--color-accent-*`, `--accent`)
- Neutrals: `secondary-50..900` mapped to slate-like neutrals
- Radius: `--radius` with `rounded-lg/xl` used for cards/buttons
- Shadows: `--shadow-elevated` for elevated cards/modals
- Charts: `--chart-1..5` for consistent data colors
- Dark mode: automatic tokens via `.dark` class

## Tailwind helpers

- Backgrounds: `gradient-primary`, subtle aurora animation via `animate-aurora`
- Cards: `card`, `card-soft`, `card-elevated`
- Animations: `animate-fade-in-up`, `animate-float`, `animate-shimmer`
- Focus: prefer `focus-visible` utilities to keep keyboard accessibility

## Components

- Header: sticky nav with hamburger, AuthAwareButtons, and ThemeToggle
- Hero: mobile-first, floating phone mock, dual CTAs
- Sections: Trust strip, Features grid, Demo video placeholder, Pricing, Testimonials, CTA, Footer
- UI primitives: shadcn-based in `src/components/ui/` with custom wrappers for `Modal`, `ResponsiveTable`, and `Toast`

## Theme

Dark mode is class-based (`.dark`). `ThemeProvider` persists selection and respects `prefers-color-scheme`.

Usage:

```tsx
import { ThemeProvider } from "@/components/ThemeProvider";

// Already wired in root layout
```

Toggle via `ThemeToggle` component (wired into Header).

## Charts

Use dynamic imports from `src/lib/charts-loader.tsx` to avoid SSR issues and reduce bundle size.

Example:

```tsx
import { ResponsiveContainer, AreaChart, Area } from "@/lib/charts-loader";
```

## Accessibility

- Maintain 4.5:1 contrast for text against backgrounds
- Ensure `focus-visible` rings are present on interactive elements
- Prefer semantic HTML and ARIA where needed (nav/section/role)

