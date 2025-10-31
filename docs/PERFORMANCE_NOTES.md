# Performance & Lighthouse Notes

- Images: prefer SVGs or modern formats; inline small SVGs where practical
- Animations: limit to opacity/transform/background-position for compositor-friendly updates (we use aurora + float)
- JS: dynamic import heavy libs (Recharts) via `src/lib/charts-loader.tsx`
- CSS: reuse Tailwind utilities; avoid large custom CSS where possible
- Fonts: use system default stack (Inter via fallback); subset custom fonts if introduced
- Cumulative Layout Shift: reserve layout space with fixed aspect ratios (e.g., demo video `aspect-video`)
- Accessibility: verify contrast and keyboard usability; avoid motion sickness with subtle animations
- Caching: Next.js static rendering for marketing sections; keep API routes unchanged
