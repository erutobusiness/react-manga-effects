# Changelog

All notable changes to `react-manga-effects` are documented in this file.

## [1.0.0] - 2026-12-28

First stable production release — **37 components + 3 hooks**, unified React 19 `ref` passthrough, reactive `<MangaTheme>` tokens across SVG & HTML5 Canvas, full deterministic SSR verification, isolated `shadcn` registry strict-TypeScript verification, and 52-story real-browser Visual QA.

### Added
- **`ImpactFrame` (インパクトフレーム)**: Sakuga-style high-contrast anime/manga impact frame overlay (`shatter`, `invert`, `flash` presets) with single non-strobing beat (WCAG 2.3.1 photosensitivity safe), `holdPreview` static poster mode, and calm `prefers-reduced-motion` degradation.
- **`MangaToneFilter` (漫画調フィルタ)**: Pure SVG filter + 45° halftone dot screen wrapper transforming photos, avatars, or UI cards into Japanese manga print (`ink`, `halftone`, `duotone`, `sketch` presets) with optional comic panel framing (`framed`).
- **`Showcase / RealWorldRecipes` in Storybook**: Copy-ready UI recipes for Manga CTA Buttons, Manga-Filtered Profile Avatars, Hero Banners with Vertical Japanese Balloons & `ImpactFrame`, and 404/Empty States with `MangaAura`.
- **`README.ja.md`**: Dedicated Japanese developer guide alongside refreshed English `README.md` (with 1-line DX Quick Start, Tailwind v4 / Next.js App Router / Reduced Motion notes, and `v1.0.0` upgrade guidance).
- **Production verification gates**:
  - `src/ssr.test.tsx`: Deterministic `react-dom/server` `renderToString` SSR verification covering all 37 components + 3 hooks (zero hydration mismatch risk).
  - `npm run verify:pkg` (`scripts/verify-package.mjs`): Verifies `package.json` `exports`, `"use client"` directives, `@layer manga-effects` CSS wrapping & balanced braces, and compiles all 14 `shadcn` registry JSON items (`public/r/*.json`) in isolated strict `tsc --noEmit` sandboxes.
  - Real Chromium `@layer utilities` vs `@layer manga-effects` specificity override test & vertical Japanese dialogue (`writingMode="vertical"`) QA inside `npm run qa:visual` (52 stories, 4 high-DPI contact sheets).

### Changed
- **Unified React 19 `ref` passthrough across all 37 components** (`IrisWipe`, `SpeedLines`, `ConcentrationLines`, `LinearSpeedLines`, `ScreenTone`, `PanelLayout`, `MangaPanel`, all 6 Transitions, all 14 Manpu emotion marks, plus `v0.9.0` & `v1.0.0` components).
- **Reactive `<MangaTheme>` across the entire suite**: `<MangaTheme>` now broadcasts theme updates via lightweight `MangaThemeContext`, so even static (`animated={false}`) Canvas `SpeedLines` / `LinearSpeedLines` repaint immediately on theme switches, and `ScreenTone`, `Onomatopoeia`, `PanelLayout`, `MangaPanel`, and Transitions inherit `--manga-ink` / `--manga-paper` defaults seamlessly.
- **Refined vertical Japanese `SpeechBubble` padding** (`writingMode="vertical"`) for `shout`, `explosion`, `cloud`, `thought`, `flash`, and `wavy` shapes.
- Upgraded `Showcase / Interactive Manga Page` with live `<MangaTheme>` switching, `ImpactFrame`, `BetaFlash` toggle, `SparkleAura`, `MangaAura`, `MangaReaction`, and `ManpuAnchor`.

## [0.9.0] - 2026-12-28

### Added
- **1-line DX wrappers & theme system**:
  - `MangaTheme`: CSS variable theme provider (`--manga-ink`, `--manga-paper`, `--manga-accent`, `--manga-font`) with `monochrome`, `shonen`, `shoujo`, `cyber`, `sepia`, and `dark` presets, plus `resolveCssColor()` so HTML5 Canvas components (`SpeedLines`, `ConcentrationLines`, `LinearSpeedLines`, `useMangaBurst`) follow theme tokens automatically.
  - `ManpuAnchor`: zero-boilerplate positioning wrapper pinning any Manpu mark or `SpeechBubble` to corners/edges of existing avatars, buttons, or cards with manga pop-in animation.
  - `useMangaBurst()`: `canvas-confetti`-style imperative hook firing one-shot manga hit bursts (`impact`, `sparkle`, `slash`, `shock` + optional floating Japanese SFX) onto an auto-cleaned `pointer-events: none` viewport canvas with SSR, React 19 StrictMode, and `prefers-reduced-motion` safety.
  - `MangaReaction`: declarative `click` / `hover` / `inView` interaction wrapper combining impact bursts, recoil shake, squash-and-stretch, and floating SFX.
- **Iconic Japanese manga decorative backgrounds**:
  - `BetaFlash` (ベタフラッシュ): solid black ink outer border pierced by dense sharp white radial burst needles.
  - `SparkleAura`: shoujo sparkle stars, glowing firefly bokeh orbs (`ホタル`), and diagonal light shafts.
  - `MangaAura`: menacing pressure wisps, blazing fighting-spirit flames, and heavy top-down gloom strokes.
- **4 new classic Manpu emotion marks (10 → 14 symbols)**: `BlushMark` (照れ線), `LightbulbMark` (ひらめき電球), `MusicNoteMark` (音符), and `BrokenHeartMark` (割れたハート).
- **2026 distribution & AI-native tooling**:
  - `shadcn` registry (`public/r/registry.json` + 12 standalone component/hook JSON items via `npm run generate:registry`) deployed automatically to GitHub Pages for `npx shadcn add`.
  - Auto-generated `llms.txt` and `llms-full.txt` (`npm run generate:llms`) deployed to GitHub Pages for AI coding agents.
  - Tailwind CSS v4 `@layer manga-effects` stylesheet wrapping in Vite build (`vite.config.ts`) + React 19 `ref` passthrough on core wrappers and components.
- Expanded `npm run qa:visual` to all 35 components + 3 hooks (48 stories, 4 labeled 2× close-up contact sheets, plus automated `llms.txt`, `r/registry.json`, and `@layer manga-effects` verification).

## [0.8.0] - 2026-12-28

### Changed
- **Japanese-manga-first default on `SpeechBubble`**: `shadow` now defaults to `false` for crisp flat Japanese ink outlines out of the box (matching contemporary Japanese manga and `fukidesign.com`). Pass `shadow` (with optional `shadowStyle="solid" | "hatched" | "offset-fill"`) whenever comic offset shadows are desired.

### Added
- **Interactive `Showcase / Bubble Studio` in Storybook** (`src/stories/BubbleStudio.stories.tsx`): live visual builder for combining all 15 balloon shapes, 7 tail styles, 6 attachment directions, flat/solid/hatched/offset-fill shadows, double border, vertical Japanese text, and color presets with one-click copyable JSX output.
- **Library-wide 26-component Visual QA Harness (`npm run qa:visual`)**: expanded from 12 to 38 stories covering every component and hook, adding Manpu SVG `role="img"` + `getBBox()` containment checks, Canvas non-blank pixel checks for `SpeedLines` / `ConcentrationLines` / `LinearSpeedLines`, 3 labeled 2× close-up contact sheets (`speechbubble`, `manpu`, `effects`), and automatic CI artifact upload in GitHub Actions.
- Updated Storybook `Showcase / Introduction` landing guide.

## [0.7.0] - 2026-12-27

### Added
- **Full Japanese manga balloon suite on `SpeechBubble` (15 variants)**: expanded from 5 to 15 procedural SVG balloon silhouettes covering classic Japanese manga and `fukidesign.com` styles — `normal`, `rounded`, `rect`, `polygon`, `cloud`, `thought`, `shout`, `explosion`, `flash` (dense radiating "gejigeji" bristles), `whisper`, `wavy`, `handdrawn`, `underline`, `cheerful`, and `narration`.
- **Composable balloon modifiers on `SpeechBubble`**:
  - `tailStyle`: `'auto' | 'curved' | 'straight' | 'slash' | 'lightning' | 'wavy' | 'dots' | 'none'` (mix modern diagonal slash cuts, radio/electronic zigzag lightning bolts, squiggly trembling tails, or thought dots onto any silhouette).
  - `shadowStyle`: `'solid' | 'hatched' | 'offset-fill'` (alongside `shadow={false}` for crisp flat Japanese ink outlines).
  - `doubleBorder?: boolean` for clean inset double-line comic emphasis on any closed balloon.
- **Automated 3-tier Visual QA Harness (`npm run qa:visual`)**:
  - Quantitative proportion & geometry contract (`visual-qa/contracts.json`) and inspection rubric (`visual-qa/RUBRIC.md`) verified in Vitest (`bubblePaths.test.ts`).
  - Real headless Chromium audit (`scripts/visual-qa.mjs` via `playwright-core`) wired into CI, checking SVG `getBBox()` viewBox containment, text clearance, sibling ink-box collisions (`getScreenCTM()`), `strokeMiterlimit`, Canvas pixel continuity at dashed `whisper` tail junctions, and auto-generating 2× close-up contact sheets.
- New Storybook catalogs: `FukidesignFullCatalog` (all 15 variants), `TailAndShadowStyles`, `ExplosionBurst`, and `FlashInnerVoice`.

### Changed
- **Refined `SpeechBubble` proportions**: slimmed spoken tail roots on `normal`, `whisper`, and other tailed shapes down to `~13–17%` of bubble height; tucked `thought` dots compactly underneath the lower curve; calibrated `shout` to clean, restrained comic spikes while separating intense punk bursts into `explosion`.

## [0.6.1] - 2026-12-27

### Fixed
- **`SpeechBubble` (`normal`)**: fixed tail tangent/pull direction and matched drop-shadow stroke geometry so tails curve smoothly outward toward the speaker on all 6 attachment sides (`bottom-left`, `bottom-right`, `top-left`, `top-right`, `left`, `right`) with zero outline step or shadow misalignment.
- **`SpeechBubble` (`shout`)**: switched spike valley placement to true arc-length sampling around the ellipse with outward-normal tips and `strokeMiterlimit={20}` so every spike stays razor-sharp with zero flat/trapezoid bevel fallbacks across all aspect ratios.
- **`SpeechBubble` (`thought`)**: aligned cloud puff anchors by even arc-length half-pitch spacing so left/right cloud ends stay lushly rounded, and re-anchored the 3 trailing thought bubbles cleanly outside the cloud contour curving diagonally outward with crisp shadow-safe spacing.
- **`SpeechBubble` (`whisper`)**: switched dashed outlines to SVG `pathLength` phase-locked sub-paths (`computePhaseLockedDash`) so dashed strokes always terminate cleanly on solid ink dashes at both tail roots and the tail tip—eliminating floating/detached tails.
- Added automated geometric invariant tests (`bubblePaths.test.ts`) verifying tail direction symmetry, minimum spike tip angles, thought-dot clearance, SVG bleed containment, and phase-locked dash math.

## [0.6.0] - 2026-12-27

### Changed (Visual & Craft Redesign)
- **`SpeechBubble`**: rebuilt from the ground up with `ResizeObserver` + true-pixel unified SVG geometry (`bubblePaths.ts`). Normal/whisper balloons now fuse body and curved tail into one seamless inked contour with unified hard offset shadow; `shout` uses concave Bézier spikes with rhythmic major/minor reach; `thought` uses circular-arc cloud puffs and 3 curved trailing dots with zero aspect-ratio stretching.
- **All 10 Manpu emotion marks**: redesigned with consistent cel-anime/manga craft — bold ink contours (`#1a1423`), two-tone clipped cel shading, crisp white specular highlights, and hard offset shadows (removing blurry `feDropShadow` filters).
  - `ShockMark`: replaced 3 basic triangles with a descending gloomy wash + 12 irregular G-pen tapered vertical strokes and dry-brush accent dashes.
  - `MoyamoyaMark`: replaced the flat cloud icon with multi-layered chaotic tangled ink loops and agitated sparks over a subtle mist wash.
  - `SparkleMark`, `SweatMark`, `TearMark`, `HeartMark`, `AngerMark`, `SleepBubble`, `ExclamationMark`, `QuestionMark`: upgraded silhouettes, ink contours, highlights, and companion splashes/stars.
- **`SpeedLines` & `ConcentrationLines`**: upgraded radial line generator to stratified angular placement with 3-tier ink line weights (hairline / medium / bold wedges), added `accentColors?: string[]` support, and added the `'anime'` preset to `ConcentrationLines`.
- **`Onomatopoeia`**: added per-character manga stagger rhythm (`stagger`, default `true`), double ink outline (`outerOutlineColor`), and optional SVG ink-edge displacement (`roughInk`).

## [0.5.1] - 2026-12-27

### Fixed
- `ScreenTone` (`noise` pattern): composited turbulence alpha with `SourceGraphic` (`feComposite operator="in"`) so the `color` prop accurately tints the sand grain texture, and adjusted default contrast for clearer visibility.
- `SpeedLines`, `ConcentrationLines`, and `LinearSpeedLines`: painted the initial frame immediately on mount even when `animated` is `true`, eliminating the brief blank flash before the first animation frame.
- `SlashCut` and `PaperTear`: overlapped closed-state polygons slightly and hid torn white seam strips while closed so no background gap or center stripe leaks before opening.
- `SpeechBubble` (`whisper` variant): softened shadow behind dashed borders and tightened dashed tail stroke continuity.
- `SleepBubble` (2D mode): added subtle tinted fill and specular highlight arc so the bubble reads clearly on white backgrounds.
- `SweatMark` and `TearMark`: refined drop/flow animation range and opacity so animated marks stay clearly visible without colliding with labels below.
- Storybook: fixed `HalftoneWipe` story heading sizing and disabled mount-clip animation in `ScreenTone` `All Patterns Gallery`.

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
