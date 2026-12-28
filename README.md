# react-manga-effects

> Lightweight React components and hooks for authentic Japanese manga and anime visual effects — speech bubbles, speed lines, impact frames, halftone tone filters, manpu emotion marks, onomatopoeia, and scene transitions.

[![npm](https://img.shields.io/npm/v/react-manga-effects)](https://www.npmjs.com/package/react-manga-effects)
[![license](https://img.shields.io/npm/l/react-manga-effects)](https://github.com/erutobusiness/react-manga-effects/blob/main/LICENSE)
[![size](https://img.shields.io/bundlephobia/minzip/react-manga-effects)](https://bundlephobia.com/package/react-manga-effects)
[![CI](https://github.com/erutobusiness/react-manga-effects/actions/workflows/ci.yml/badge.svg)](https://github.com/erutobusiness/react-manga-effects/actions/workflows/ci.yml)
[![Storybook](https://img.shields.io/badge/Storybook-Live%20Demo-ff4785?logo=storybook&logoColor=white)](https://erutobusiness.github.io/react-manga-effects/)

**Live Interactive Demo (Storybook):** https://erutobusiness.github.io/react-manga-effects/ | [日本語 README](https://github.com/erutobusiness/react-manga-effects/blob/main/README.ja.md) | [llms.txt](https://erutobusiness.github.io/react-manga-effects/llms.txt)

![react-manga-effects Interactive Showcase](https://raw.githubusercontent.com/erutobusiness/react-manga-effects/main/demo.png)

## Companion Layout Library

- **`react-manga-effects`** (this package): decorative visual effects — speech bubbles, speed lines, beta flash, impact frames, tone filters, manpu, onomatopoeia, and transitions. (Built-in `PanelLayout` / `MangaPanel` remain as lightweight helpers for quick demos.)
- **[`react-manga-layouts`](https://github.com/erutobusiness/react-manga-layouts)** ([npm](https://www.npmjs.com/package/react-manga-layouts) / [Storybook](https://erutobusiness.github.io/react-manga-layouts/)): dedicated zero-dependency layout engine for commercial Japanese manga panel geometry, slanted equal-width gutters, RTL reading order, unified spreads, half-clipped breakouts, paper textures, integrated reader, and vertical-scroll Webtoons.

Both packages have zero runtime dependencies on each other and compose cleanly via JSX and shared `--manga-*` CSS variables.

## Highlights

- **Zero runtime dependencies** — React 17 / 18 / 19 peer dependency only; **37 components + 3 hooks**, tree-shakeable ESM & CJS
- **Contemporary Japanese manga defaults** — crisp flat G-pen ink on `SpeechBubble` (horizontal & vertical `writingMode="vertical"`), 2D flat `Manpu`, right-to-left `PageTurn`
- **1-line drop-in DX** — `<ManpuAnchor>`, `<MangaReaction>` (click / hover / inView VFX), `useMangaBurst()`, `<MangaToneFilter>`, and reactive `<MangaTheme>` (CSS custom properties synced across SVG & HTML5 Canvas)
- **Production-ready for Tailwind CSS v4, React 19 & Next.js App Router** — `@layer manga-effects` stylesheet wrapping, React 19 `ref` passthrough on all 37 components, `"use client"` bundle banner, deterministic SSR (`renderToString` tested across every export)
- **Install via npm or `shadcn` registry** — copy source components directly with `npx shadcn add https://erutobusiness.github.io/react-manga-effects/r/speech-bubble.json` (14 verified items)
- **Accessible & photosensitivity-safe** — `aria-hidden` on decorative layers, `role="img"` + `ariaLabel` on emotion marks, non-strobing `ImpactFrame` (WCAG 2.3.1), and full `prefers-reduced-motion` support

## Quick Start (1-Line DX)

```bash
npm install react-manga-effects
```

Import the stylesheet once at your app entry point:

```tsx
import 'react-manga-effects/style.css';
import {
    MangaTheme,
    MangaReaction,
    ManpuAnchor,
    MangaToneFilter,
    SpeechBubble,
    LightbulbMark,
} from 'react-manga-effects';

export function MangaCTA() {
    return (
        <MangaTheme preset="monochrome">
            <MangaReaction trigger="click" effect="impact" sfx="ドン!!">
                <ManpuAnchor
                    mark={<LightbulbMark size={38} mode="3d" variant="anime" />}
                    position="top-right"
                >
                    <SpeechBubble variant="normal">ここからが本番だ！</SpeechBubble>
                </ManpuAnchor>
            </MangaReaction>

            <MangaToneFilter preset="duotone" framed>
                <img src="/avatar.jpg" alt="Manga portrait" width={120} height={120} />
            </MangaToneFilter>
        </MangaTheme>
    );
}
```

### Copy-Owned Source Installation (`shadcn` Registry)

Install individual components directly into your codebase without adding a package dependency:

```bash
npx shadcn add https://erutobusiness.github.io/react-manga-effects/r/speech-bubble.json
npx shadcn add https://erutobusiness.github.io/react-manga-effects/r/impact-frame.json
npx shadcn add https://erutobusiness.github.io/react-manga-effects/r/manga-tone-filter.json
npx shadcn add https://erutobusiness.github.io/react-manga-effects/r/manga-reaction.json
```

Browse all 14 items at [`/r/registry.json`](https://erutobusiness.github.io/react-manga-effects/r/registry.json).

### AI Coding Agents (`llms.txt`)

Point Claude Code, Cursor, Codex, or Antigravity to:
- Concise index: `https://erutobusiness.github.io/react-manga-effects/llms.txt`
- Complete TypeScript API reference: `https://erutobusiness.github.io/react-manga-effects/llms-full.txt`

## Component & Hook Catalog (37 Components + 3 Hooks)

| Category | Exports | Description |
| --- | --- | --- |
| **Speed Lines, Filters & Dramatic Backgrounds** | `SpeedLines`, `ConcentrationLines`, `LinearSpeedLines`, `BetaFlash`, `SparkleAura`, `MangaAura`, `ImpactFrame`, `MangaToneFilter`, `ScreenTone` | Canvas radial/parallel speed lines, solid-black `BetaFlash` (ベタフラッシュ), shoujo `SparkleAura`, menacing/fire/gloom `MangaAura`, sakuga `ImpactFrame`, SVG `MangaToneFilter` (2値インク / 網点 / 2色刷り / 輪郭強調), and SVG `ScreenTone` |
| **Dialogue, Impact & Lettering** | `SpeechBubble`, `Onomatopoeia`, `ScreenShake` | 15 procedural Japanese manga balloons (`normal`, `rounded`, `rect`, `polygon`, `cloud`, `thought`, `shout`, `explosion`, `flash`, `whisper`, `wavy`, `handdrawn`, `underline`, `cheerful`, `narration`) with horizontal & vertical Japanese writing, composable `tailStyle` & `shadowStyle`, outlined sound effects, and impact shake |
| **DX Wrappers & Theme** | `MangaTheme`, `ManpuAnchor`, `MangaReaction` | Reactive CSS variable themes (`monochrome`, `shonen`, `shoujo`, `cyber`, `sepia`, `dark`) synced across SVG & Canvas, 1-line corner pinning for marks, and click/hover/inView VFX reactions |
| **Scene Transitions** | `IrisWipe`, `HalftoneWipe`, `FlashFade`, `SlashCut`, `PanelSlide`, `PageTurn`, `PaperTear` | Anime iris wipe (with dramatic `holdAt` pause), halftone dot wipe, whiteout flash, diagonal slice, sliding panel, 3D page turn, and paper tear |
| **Manpu (14 Emotion Marks)** | `HeartMark`, `AngerMark`, `SweatMark`, `MoyamoyaMark`, `TearMark`, `SparkleMark`, `ShockMark`, `SleepBubble`, `ExclamationMark`, `QuestionMark`, `BlushMark`, `LightbulbMark`, `MusicNoteMark`, `BrokenHeartMark` | 14 expressive SVG manga symbols supporting `2d` / `3d` styles, rotation, custom colors, React 19 `ref`, and animations |
| **Helper Panel Frames** | `PanelLayout`, `MangaPanel` | Lightweight CSS Grid comic frames for quick demos and multi-effect compositions |
| **Motion & Burst Hooks** | `useMangaShake`, `useSquashAndStretch`, `useMangaBurst` | Imperative recoil shake, squash-and-stretch physics, and `canvas-confetti`-style manga impact bursts with floating SFX |

## Key Component APIs

All 37 components accept standard `className`, `style`, and React 19 `ref` props, and automatically inherit `<MangaTheme>` CSS variables (`--manga-ink`, `--manga-paper`, `--manga-accent`, `--manga-font`) when wrapped.

### `SpeedLines` / `ConcentrationLines` / `LinearSpeedLines`

- **`SpeedLines`**: `center` (`{ x: 50, y: 50 }`), `lineCount` (`60`), `color` (`'var(--manga-ink, rgba(0, 0, 0, 0.6))'`), `accentColors?: string[]`, `minLength` (`30`), `maxLength` (`60`), `innerRadius` (`0`), `animated` (`false`), `animationSpeed` (`1`).
- **`ConcentrationLines`**: extends `SpeedLinesProps` with `preset?: 'subtle' | 'intense' | 'darkened' | 'anime'` (default `'intense'`) and `vignette?: boolean`.
- **`LinearSpeedLines`**: `direction?: 'horizontal' | 'vertical'`, `angle?: number`, `lineCount` (`50`), `color`, `minLength` (`20`), `maxLength` (`65`), `speed` (`1`), `animated` (`true`), `reverse` (`false`).

### `BetaFlash`, `SparkleAura`, `MangaAura`, `ImpactFrame`, `MangaToneFilter`, `ScreenTone`

- **`BetaFlash`**: `center`, `color`, `innerColor`, `innerRadius` (`26`), `rayCount` (`96`), `animated` (`false`), `children`.
- **`SparkleAura`**: `variant` (`'shoujo' | 'sparkles' | 'fireflies'`), `density` (`50`), `color`, `accentColor`, `backgroundColor`, `animated` (`true`), `children`.
- **`MangaAura`**: `variant` (`'menacing' | 'fire' | 'gloom'`), `intensity` (`65`), `color`, `accentColor`, `animated` (`true`), `children`.
- **`ImpactFrame`**: `active`, `trigger`, `variant` (`'shatter' | 'invert' | 'flash'`), `duration` (`240`), `intensity` (`65`), `inkColor`, `flashColor`, `accentColor`, `holdPreview` (`false`), `onComplete`, `children`.
- **`MangaToneFilter`**: `preset` (`'ink' | 'halftone' | 'duotone' | 'sketch'`), `contrast` (`1.9`), `halftoneOpacity`, `dotSize` (`4.5`), `inkColor`, `paperColor`, `framed` (`false`), `children`.
- **`ScreenTone`**: `pattern` (`'dots' | 'lines' | 'hatching' | 'noise'`), `density` (`40`), `scale` (`1`), `color`, `backgroundColor`, `angle` (`45`), `opacity` (`0.35`), `animate` (`false`).

### `SpeechBubble`, `Onomatopoeia`, `ScreenShake`

- **`SpeechBubble`**: 15 variants (`normal`, `rounded`, `rect`, `polygon`, `cloud`, `thought`, `shout`, `explosion`, `flash`, `whisper`, `wavy`, `handdrawn`, `underline`, `cheerful`, `narration`), `tailPosition`, `tailStyle` (`auto`, `curved`, `straight`, `slash`, `lightning`, `wavy`, `dots`, `none`), `writingMode` (`horizontal` | `vertical`), `animate` (`none` | `pop` | `shake`), `backgroundColor`, `borderColor`, `borderWidth` (`3`), `textColor`, `shadow` (`false`), `shadowStyle` (`solid` | `hatched` | `offset-fill`), `doubleBorder` (`false`).
- **`Onomatopoeia`**: `text` or `children`, `variant` (`impact`, `rumble`, `brake`, `bounce`, `pulse`, `float`), `intensity` (`low` | `medium` | `high`), `color`, `strokeColor`, `strokeWidth` (`6`), `outerOutlineColor`, `shadowColor`, `fontSize` (`'3rem'`), `fontFamily`, `angle` (`-6`), `writingMode` (`horizontal` | `vertical`), `stagger` (`true`), `roughInk` (`false`), `loop`.
- **`ScreenShake`**: `children`, `active` (`true`), `intensity` (`40`), `duration` (`400`), `direction` (`random` | `horizontal` | `vertical`), `loop` (`false`), `trigger`, `onComplete`.

### DX Wrappers & Theme (`MangaTheme`, `ManpuAnchor`, `MangaReaction`)

- **`MangaTheme`**: `preset` (`'monochrome' | 'shonen' | 'shoujo' | 'cyber' | 'sepia' | 'dark'`), `ink`, `paper`, `accent`, `fontFamily`, `children`.
- **`ManpuAnchor`**: `mark`, `position` (`top-right`, `top-left`, `bottom-right`, `bottom-left`, `top`, `bottom`, `left`, `right`), `offset`, `show` (`true`), `animate` (`true`), `zIndex` (`10`), `children`.
- **`MangaReaction`**: `trigger` (`'click' | 'hover' | 'inView'`), `effect` (`'impact' | 'sparkle' | 'slash' | 'shock'`), `sfx`, `shake`, `squash`, `once`, `color`, `accentColor`, `disabled`, `onTrigger`, `children`.

### Transitions, Panels, Manpu & Hooks

- **Transitions**: `IrisWipe` (`isOpen`, `center`, `duration`, `easing`, `holdAt`, `holdDuration`, `onComplete`), `HalftoneWipe`, `FlashFade`, `SlashCut`, `PanelSlide`, `PageTurn` (default `direction="rtl"`), `PaperTear`.
- **Helper Panels**: `PanelLayout` (`columns`, `rows`, `gutter`, `borderWidth`, `borderColor`), `MangaPanel` (`colSpan`, `rowSpan`, `skew`, `counterSkew`, `clip`).
- **Manpu (14 Marks)**: shared `size` (`100`), `color`, `mode` (`'2d' | '3d'`), `variant` (`'static' | 'anime'`; `HeartMark` also supports `'beat' | 'pop' | 'float'`), `angle` (`0`), `ariaLabel`. `ExclamationMark` adds `symbol?: '!' | '!!' | '!?'`.
- **Hooks**: `useMangaShake()`, `useSquashAndStretch()`, `useMangaBurst()`.

## Integration Notes & Troubleshooting

- **Tailwind CSS v4**: `react-manga-effects/style.css` is wrapped in `@layer manga-effects { ... }`. Import it before or alongside `@import "tailwindcss";` — Tailwind utilities (`@layer utilities`) always win cleanly without `!important`.
- **Next.js App Router (RSC / SSR)**: Published ESM/CJS bundles include the `"use client";` directive and every exported component passes deterministic `renderToString` SSR checks with zero hydration mismatches.
- **Reduced Motion**: Animations respect `@media (prefers-reduced-motion: reduce)`. `useMangaBurst` also skips particle spawning when reduced motion is enabled unless `respectReducedMotion: false` is explicitly passed.
- **Upgrading to `v1.0.0`**: Fully backward-compatible with `v0.9.0`. Note that since `v0.8.0`, `SpeechBubble` defaults to `shadow={false}` (pass `shadow` to opt into drop shadows).

## Development

```bash
git clone https://github.com/erutobusiness/react-manga-effects.git
cd react-manga-effects
npm ci

npm run storybook       # Local interactive playground on http://localhost:6006
npm run format:check    # Prettier formatting check
npm run lint            # ESLint 10 (--max-warnings 0)
npm test                # Vitest unit, contract & SSR tests
npm run build           # TypeScript + Vite library build (ESM, CJS, d.ts, @layer style.css)
npm run typecheck:next  # TypeScript 7 compatibility check
npm run build-storybook # Static Storybook + llms.txt + shadcn registry build
npm run verify:pkg      # Package exports, "use client", @layer & isolated shadcn tsc check
npm run qa:visual       # Real-browser 52-story SVG/Canvas/@layer QA + 4x 2x contact sheets
```

## License

MIT © [erutobusiness](https://github.com/erutobusiness)
