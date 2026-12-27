# AI Agent Guidelines

This document defines the conventions for contributors and AI agents working on `react-manga-effects`.

## Architecture & Styling Conventions
- **Exports**: Prefer flat named exports from `src/index.ts` (both components and their prop types) to keep tree-shaking optimal.
- **Styling (Hybrid Rule & Tailwind v4)**:
  - Keep static layout, keyframes, and `prefers-reduced-motion` rules in CSS Modules (`*.module.css`).
  - Pass dynamic prop-driven values (colors, angles, durations, intensities) via CSS custom properties or minimal inline `style`.
  - Default ink/paper/accent colors to `var(--manga-ink, ...)`, `var(--manga-paper, ...)`, and `var(--manga-accent, ...)` so `<MangaTheme>` themes the full suite seamlessly (use `resolveCssColor` and `MangaThemeContext` in `src/utils/theme.ts` for HTML5 Canvas components).
  - Ship all component styles in `dist/style.css` wrapped in `@layer manga-effects { ... }` (`vite.config.ts`, `copyPublicDir: false`).
- **React 19, SSR & Resilience**:
  - Support React 19 `ref` passthrough on all components (use `assignRef` in `src/utils/theme.ts` when composing with an internal ref).
  - Use `React.useId()` instead of `Math.random()` for SVG `<defs>` IDs so `renderToString` output is deterministic (verified in `src/ssr.test.tsx`).
  - Guard browser-only APIs (`ResizeObserver`, `requestAnimationFrame`, Canvas 2D context) so components never throw in SSR or jsdom tests.
  - Sanitize numeric props (NaN, negative durations, reversed ranges) with `src/utils/validation.ts`.

## Verification Checklist
Before committing changes, verify all checks pass locally:
1. `npm run format:check`
2. `npm run lint`
3. `npm test` (unit, export contract, and deterministic SSR tests)
4. `npm run build`
5. `npm run typecheck:next`
6. `npm run build-storybook` (also generates `public/r/*.json` and `public/llms*.txt`)
7. `npm run verify:pkg` (verifies exports, `"use client"`, `@layer manga-effects`, and strict `tsc` on every `shadcn` registry item)
8. `npm run qa:visual` (real-browser SVG/Canvas/`@layer` audit + 4 high-DPI contact sheets — visually inspect generated PNGs before shipping UI changes)

## Release & Versioning
- Follow Semantic Versioning (`major.minor.patch`) and Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`).
- Publishing to npm is triggered automatically by pushing a `v*` tag (`.github/workflows/publish.yml`). Do not bump `package.json` on unrelated maintenance commits.
- Keep `README.md`, `README.ja.md`, `CHANGELOG.md`, `scripts/generate-registry.mjs`, `scripts/generate-llms.mjs`, `src/ssr.test.tsx`, and Storybook stories updated alongside component changes.
