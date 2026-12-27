# AI Agent Guidelines

This document defines the conventions for contributors and AI agents working on `react-manga-effects`.

## Architecture & Styling Conventions
- **Exports**: Prefer flat named exports from `src/index.ts` (both components and their prop types) to keep tree-shaking optimal.
- **Styling (Hybrid Rule)**:
  - Keep static layout, keyframes, and `prefers-reduced-motion` rules in CSS Modules (`*.module.css`).
  - Pass dynamic prop-driven values (colors, angles, durations, intensities) via CSS custom properties or minimal inline `style`.
  - Ship all component styles in `dist/style.css` (`import 'react-manga-effects/style.css'`).
- **SSR & Resilience**:
  - Use `React.useId()` instead of `Math.random()` for SVG `<defs>` IDs.
  - Guard browser-only APIs (`ResizeObserver`, `requestAnimationFrame`, Canvas 2D context) so components never throw in SSR or jsdom tests.
  - Sanitize numeric props (NaN, negative durations, reversed ranges) with `src/utils/validation.ts`.

## Verification Checklist
Before committing changes, verify all checks pass locally:
1. `npm run format:check`
2. `npm run lint`
3. `npm test`
4. `npm run build`
5. `npm run typecheck:next`
6. `npm run build-storybook`

## Release & Versioning
- Follow Semantic Versioning (`major.minor.patch`) and Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`).
- Publishing to npm is triggered automatically by pushing a `v*` tag (`.github/workflows/publish.yml`). Do not bump `package.json` on unrelated maintenance commits.
- Keep `README.md`, `CHANGELOG.md`, and Storybook stories updated alongside component changes.
