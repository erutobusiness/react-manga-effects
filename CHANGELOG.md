# Changelog

All notable changes to `react-manga-effects` are documented in this file.

## [0.5.0] - 2026-12-27

### Added
- `SpeechBubble` dialogue component supporting 5 classic manga variants (`normal`, `shout`, `thought`, `whisper`, `narration`), 7 tail positions, vertical Japanese lettering, and `pop`/`shake` animations.
- `PaperTear` torn-paper scene transition with jagged seam edges.
- `ExclamationMark` (`!`, `!!`, `!?`) and `QuestionMark` Manpu emotion marks, bringing the Manpu collection to 10 symbols.
- Storybook MDX landing page (`Showcase/Introduction`) and upgraded `Interactive Manga Page` & 10-mark `All Manpu Marks Catalog`.
- Prettier formatting (`npm run format` / `npm run format:check`) enforced in CI and publish workflows.

### Changed
- Replaced the outdated `demo.webp` with a crisp `demo.png` showcase capture referenced via an absolute URL so the image renders properly on both GitHub and npm.

## [0.4.0] - 2026-12-27

### Added
- `ScreenTone` component supporting `dots`, `lines`, `hatching`, and `noise` SVG manga textures with density, angle, scale, and reveal animation.
- `PanelLayout` and `MangaPanel` CSS Grid comic-panel layout components with custom gutters, ink borders, skew with counter-skewed content, and polygon-cut frames.
- Five new scene transition components: `HalftoneWipe`, `FlashFade`, `SlashCut`, `PanelSlide`, and 3D `PageTurn`.
- `useMangaShake` and `useSquashAndStretch` imperative motion hooks.
- Interactive `Showcase/MangaScene` Storybook page and unified `ManpuCatalog` story.

## [0.3.0] - 2026-12-27

### Added
- `IrisWipe` dramatic anime pause ("tame") support via `holdAt` and `holdDuration` props, plus native CSS `linear(...)` support for custom JS `EasingFunction` callbacks.
- `ConcentrationLines` opinionated wrapper over `SpeedLines` with `subtle`, `intense`, and `darkened` presets and optional edge vignette.
- `LinearSpeedLines` parallel canvas speed lines supporting horizontal, vertical, and custom angles.
- `ScreenShake` impact vibration wrapper with `horizontal`, `vertical`, and `random` modes, `loop`, `trigger`, and `onComplete`.
- `Onomatopoeia` outlined manga lettering component with 6 presets (`impact`, `rumble`, `brake`, `bounce`, `pulse`, `float`) and vertical Japanese writing mode.

## [0.2.0] - 2026-12-27

### Added
- Published `HeartMark` and 7 Manpu emotion marks (`AngerMark`, `SweatMark`, `MoyamoyaMark`, `TearMark`, `SparkleMark`, `ShockMark`, `SleepBubble`) with shared `ManpuContainer` base, `2d`/`3d` styles, animations, custom `ariaLabel`, and `prefers-reduced-motion` support.
- Exported TypeScript prop interfaces for all components from the package entry point and added `"use client"` banner to built bundles for Next.js App Router compatibility.
- Added numeric prop sanitization (`src/utils/validation.ts`) and Canvas context null fallbacks.
- Added GitHub Actions workflow (`.github/workflows/storybook.yml`) to deploy Storybook to GitHub Pages.
- Cleaned up Storybook 10 addon configuration (`@storybook/addon-docs`) and removed unused `Placeholder` stub.

## [0.1.8] - 2025-12-25

### Added
- Initial public release with `IrisWipe` and `SpeedLines` components, Vite library build, and OIDC trusted publishing workflow.
