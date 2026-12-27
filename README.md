# react-manga-effects

> Lightweight React components and hooks for manga and anime visual effects — speed lines, speech bubbles, transitions, manpu emotion marks, onomatopoeia, screen tones, and comic panels.

[![npm](https://img.shields.io/npm/v/react-manga-effects)](https://www.npmjs.com/package/react-manga-effects)
[![license](https://img.shields.io/npm/l/react-manga-effects)](https://github.com/erutobusiness/react-manga-effects/blob/main/LICENSE)
[![size](https://img.shields.io/bundlephobia/minzip/react-manga-effects)](https://bundlephobia.com/package/react-manga-effects)
[![CI](https://github.com/erutobusiness/react-manga-effects/actions/workflows/ci.yml/badge.svg)](https://github.com/erutobusiness/react-manga-effects/actions/workflows/ci.yml)
[![Storybook](https://img.shields.io/badge/Storybook-Live%20Demo-ff4785?logo=storybook&logoColor=white)](https://erutobusiness.github.io/react-manga-effects/)

**Live Interactive Demo (Storybook):** https://erutobusiness.github.io/react-manga-effects/

![react-manga-effects Interactive Showcase](https://raw.githubusercontent.com/erutobusiness/react-manga-effects/main/demo.png)

## Highlights

- **Zero runtime dependencies** (React 17 / 18 / 19 peer dependency only; 35 components + 3 hooks, tree-shakeable)
- **Japanese-manga-first defaults** (clean flat black G-pen ink on `SpeechBubble`, 2D flat `Manpu`, right-to-left `PageTurn`)
- **1-line real-app DX**: `<ManpuAnchor>`, `<MangaReaction>` (click/hover/inView VFX), `useMangaBurst()`, and `<MangaTheme>` (CSS variables resolved across both SVG and Canvas)
- **Tailwind CSS v4 & React 19 ready** (`@layer manga-effects` CSS wrapping, React 19 `ref` passthrough, `"use client"` bundle banner, `React.useId()`)
- **AI-native & `shadcn` registry ready** ([llms.txt](https://erutobusiness.github.io/react-manga-effects/llms.txt), [llms-full.txt](https://erutobusiness.github.io/react-manga-effects/llms-full.txt), and `npx shadcn add https://erutobusiness.github.io/react-manga-effects/r/speech-bubble.json`)
- **Accessible by default** (`aria-hidden` on decorative layers, `role="img"` + customizable `ariaLabel` on emotion marks, `prefers-reduced-motion` support)

## Component & Hook Catalog (35 Components + 3 Hooks)

| Category | Exports | Description |
| --- | --- | --- |
| **Speed Lines & Dramatic Backgrounds** | `SpeedLines`, `ConcentrationLines`, `LinearSpeedLines`, `BetaFlash`, `SparkleAura`, `MangaAura`, `ScreenTone` | Canvas radial/parallel speed lines, solid-black `BetaFlash` (ベタフラッシュ), shoujo `SparkleAura`, menacing/fire/gloom `MangaAura`, and SVG halftone/noise `ScreenTone` |
| **Dialogue, Impact & Lettering** | `SpeechBubble`, `Onomatopoeia`, `ScreenShake` | 15 procedural Japanese manga balloons (`normal`, `rounded`, `rect`, `polygon`, `cloud`, `thought`, `shout`, `explosion`, `flash`, `whisper`, `wavy`, `handdrawn`, `underline`, `cheerful`, `narration`) with composable `tailStyle` & `shadowStyle`, outlined sound effects, and impact shake |
| **DX Wrappers & Theme** | `MangaTheme`, `ManpuAnchor`, `MangaReaction` | CSS variable theme presets (monochrome/shonen/shoujo/cyber/sepia/dark), 1-line corner pinning for marks, and click/hover/inView VFX reaction wrapper |
| **Scene Transitions** | `IrisWipe`, `HalftoneWipe`, `FlashFade`, `SlashCut`, `PanelSlide`, `PageTurn`, `PaperTear` | Anime iris wipe (with dramatic `holdAt` pause), halftone dot wipe, whiteout flash, diagonal slice, sliding panel, 3D page turn, and paper tear |
| **Manpu (14 Emotion Marks)** | `HeartMark`, `AngerMark`, `SweatMark`, `MoyamoyaMark`, `TearMark`, `SparkleMark`, `ShockMark`, `SleepBubble`, `ExclamationMark`, `QuestionMark`, `BlushMark`, `LightbulbMark`, `MusicNoteMark`, `BrokenHeartMark` | 14 expressive SVG manga symbols supporting `2d` / `3d` styles, rotation, custom colors, and animations |
| **Helper Panel Frames** | `PanelLayout`, `MangaPanel` | Lightweight CSS Grid comic frames for quick demos and multi-effect compositions |
| **Motion & Burst Hooks** | `useMangaShake`, `useSquashAndStretch`, `useMangaBurst` | Imperative recoil shake, squash-and-stretch physics, and `canvas-confetti`-style manga impact bursts with floating SFX |

## Installation

```bash
npm install react-manga-effects
```

Import the stylesheet once at your app entry point (`@layer manga-effects` keeps Tailwind CSS v4 utilities free of specificity conflicts):

```tsx
import 'react-manga-effects/style.css';
```

Or install individual components as copy-owned source code via the **`shadcn` registry**:

```bash
npx shadcn add https://erutobusiness.github.io/react-manga-effects/r/speech-bubble.json
npx shadcn add https://erutobusiness.github.io/react-manga-effects/r/beta-flash.json
npx shadcn add https://erutobusiness.github.io/react-manga-effects/r/manga-reaction.json
```

**AI Coding Agents (`llms.txt`):** point Claude Code, Cursor, Codex, or Antigravity to `https://erutobusiness.github.io/react-manga-effects/llms.txt` (or `llms-full.txt`).

## Quick Start

```tsx
import { useState } from 'react';
import 'react-manga-effects/style.css';
import {
    PanelLayout,
    MangaPanel,
    ConcentrationLines,
    Onomatopoeia,
    SpeechBubble,
    ScreenShake,
    ExclamationMark,
    IrisWipe,
} from 'react-manga-effects';

export function MangaHero() {
    const [isOpen, setIsOpen] = useState(true);
    const [shakeCount, setShakeCount] = useState(0);

    return (
        <ScreenShake active={shakeCount > 0} trigger={shakeCount} intensity={55} duration={420}>
            <IrisWipe isOpen={isOpen} duration={1000} holdAt={20} holdDuration={450}>
                <PanelLayout columns={1} borderWidth={4}>
                    <MangaPanel style={{ position: 'relative', height: 340 }}>
                        <ConcentrationLines
                            preset="intense"
                            style={{ position: 'absolute', inset: 0 }}
                        />
                        <div style={{ position: 'relative', zIndex: 1, display: 'flex', gap: 16, alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                            <ExclamationMark size={64} symbol="!?" mode="3d" variant="anime" />
                            <Onomatopoeia text="ドン!!" variant="impact" fontSize="3.5rem" />
                            <SpeechBubble variant="shout" backgroundColor="#fef08a">
                                いくぞ!!
                            </SpeechBubble>
                        </div>
                    </MangaPanel>
                </PanelLayout>
            </IrisWipe>

            <button onClick={() => setShakeCount((n) => n + 1)}>Trigger Impact</button>
            <button onClick={() => setIsOpen((v) => !v)}>Toggle Iris</button>
        </ScreenShake>
    );
}
```

## Key Component APIs

### `SpeedLines` / `ConcentrationLines` / `LinearSpeedLines`

- **`SpeedLines`**: `center` (`{ x: 50, y: 50 }`), `lineCount` (`60`), `color` (`'rgba(0, 0, 0, 0.6)'`), `accentColors?: string[]`, `minLength` (`30`), `maxLength` (`60`), `innerRadius` (`0`), `animated` (`false`), `animationSpeed` (`1`).
- **`ConcentrationLines`**: extends `SpeedLinesProps` with `preset?: 'subtle' | 'intense' | 'darkened' | 'anime'` (default `'intense'`) and `vignette?: boolean`.
- **`LinearSpeedLines`**: `direction?: 'horizontal' | 'vertical'`, `angle?: number`, `lineCount` (`50`), `color`, `minLength` (`20`), `maxLength` (`65`), `speed` (`1`), `animated` (`true`), `reverse` (`false`).

### `SpeechBubble`, `Onomatopoeia`, `ScreenShake`

- **`SpeechBubble`**: `children`, `variant` (`'normal' | 'rounded' | 'rect' | 'polygon' | 'cloud' | 'thought' | 'shout' | 'explosion' | 'flash' | 'whisper' | 'wavy' | 'handdrawn' | 'underline' | 'cheerful' | 'narration'`), `tailPosition` (`'bottom-left' | 'bottom-right' | 'top-left' | 'top-right' | 'left' | 'right' | 'none'`), `tailStyle` (`'auto' | 'curved' | 'straight' | 'slash' | 'lightning' | 'wavy' | 'dots' | 'none'`), `writingMode` (`'horizontal' | 'vertical'`), `animate` (`'none' | 'pop' | 'shake'`), `backgroundColor`, `borderColor`, `borderWidth` (`3`), `textColor`, `shadow` (`false` — crisp flat Japanese manga ink by default), `shadowStyle` (`'solid' | 'hatched' | 'offset-fill'`), `doubleBorder` (`false`). Dynamically measures content via `ResizeObserver` and renders seamless unified SVG paths with zero aspect-ratio distortion.
- **`Onomatopoeia`**: `text` or `children`, `variant` (`'impact' | 'rumble' | 'brake' | 'bounce' | 'pulse' | 'float'`), `intensity` (`'low' | 'medium' | 'high'`), `color`, `strokeColor`, `strokeWidth` (`6`), `outerOutlineColor`, `shadowColor`, `fontSize` (`'3rem'`), `fontFamily`, `angle` (`-6`), `writingMode` (`'horizontal' | 'vertical'`), `stagger` (`true`), `roughInk` (`false`), `loop`.
- **`ScreenShake`**: `children`, `active` (`true`), `intensity` (`40`, 0-100), `duration` (`400`), `direction` (`'random' | 'horizontal' | 'vertical'`), `loop` (`false`), `trigger`, `onComplete`.

### `IrisWipe` & Manga Transitions

- **`IrisWipe`**: `isOpen` (required), `center` (`{ x: 50, y: 50 }`), `duration` (`1000`), `easing` (`'linear' | 'easeIn' | 'easeOut' | 'easeInOut' | CSS string | (t: number) => number`), `holdAt?: number` (`0-100`), `holdDuration` (`500`), `onComplete`.
- **`HalftoneWipe`**: `isOpen`, `dotColor` (`'#111111'`), `columns` (`12`), `rows` (`8`), `duration` (`700`), `onComplete`.
- **`FlashFade`**: `active`, `color` (`'#ffffff'`), `duration` (`600`), `trigger`, `onPeak`, `onComplete`.
- **`SlashCut`**: `isOpen`, `angle` (`-12`), `curtainColor` (`'#111111'`), `slashColor` (`'#ffffff'`), `duration` (`650`), `onComplete`.
- **`PanelSlide`**: `isOpen`, `direction` (`'left' | 'right' | 'up' | 'down'`), `duration` (`450`), `borderColor`, `borderWidth` (`4`), `onComplete`.
- **`PageTurn`**: `isFlipped`, `front`, `back`, `direction` (`'rtl' | 'ltr'`), `duration` (`700`), `paperShadow` (`true`), `onComplete`.
- **`PaperTear`**: `isOpen`, `paperColor` (`'#1e293b'`), `tearEdgeColor` (`'#f8fafc'`), `duration` (`700`), `onComplete`.

### `ScreenTone`, `PanelLayout`, `MangaPanel`

- **`ScreenTone`**: `pattern` (`'dots' | 'lines' | 'hatching' | 'noise'`), `density` (`40`), `scale` (`1`), `color`, `backgroundColor`, `angle` (`45`), `opacity` (`0.35`), `animate` (`false`).
- **`PanelLayout`**: `columns` (`2`), `rows`, `gutter` (`12`), `borderWidth` (`4`), `borderColor` (`'#111111'`), `backgroundColor` (`'#ffffff'`), `padding` (`12`).
- **`MangaPanel`**: `colSpan`, `rowSpan`, `skew` (`0`), `counterSkew` (`true`), `clip` (`'none' | 'slant-left' | 'slant-right' | 'trapezoid-top' | 'trapezoid-bottom'`), `background`, `borderWidth`, `borderColor`.

### `BetaFlash`, `SparkleAura`, `MangaAura`

- **`BetaFlash`**: `center` (`{ x: 50, y: 50 }`), `color` (`'var(--manga-ink, #111111)'`), `innerColor` (`'var(--manga-paper, #ffffff)'`), `innerRadius` (`26`), `rayCount` (`96`), `animated` (`false`), `children`, `ref`.
- **`SparkleAura`**: `variant` (`'shoujo' | 'sparkles' | 'fireflies'`), `density` (`50`), `color`, `accentColor`, `backgroundColor`, `animated` (`true`), `children`, `ref`.
- **`MangaAura`**: `variant` (`'menacing' | 'fire' | 'gloom'`), `intensity` (`65`), `color`, `accentColor`, `animated` (`true`), `children`, `ref`.

### DX Wrappers & Theme (`MangaTheme`, `ManpuAnchor`, `MangaReaction`)

- **`MangaTheme`**: `preset` (`'monochrome' | 'shonen' | 'shoujo' | 'cyber' | 'sepia' | 'dark'`), `ink`, `paper`, `accent`, `fontFamily`, `children`, `ref`.
- **`ManpuAnchor`**: `mark` (ReactNode), `position` (`'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top' | 'bottom' | 'left' | 'right'`), `offset` (`{ x, y }`), `show` (`true`), `animate` (`true`), `zIndex` (`10`), `children`, `ref`.
- **`MangaReaction`**: `trigger` (`'click' | 'hover' | 'inView'`), `effect` (`'impact' | 'sparkle' | 'slash' | 'shock'`), `sfx`, `shake`, `squash`, `once`, `color`, `accentColor`, `disabled`, `onTrigger`, `children`, `ref`.

### Manpu Emotion Marks (14 Marks)

All 14 marks (`HeartMark`, `AngerMark`, `SweatMark`, `MoyamoyaMark`, `TearMark`, `SparkleMark`, `ShockMark`, `SleepBubble`, `ExclamationMark`, `QuestionMark`, `BlushMark`, `LightbulbMark`, `MusicNoteMark`, `BrokenHeartMark`) share:
- `size` (`100`), `color`, `mode` (`'2d' | '3d'`), `angle` (`0`), `ariaLabel`, `className`, `style`.
- `variant`: `'static' | 'anime'` (`HeartMark` supports `'static' | 'beat' | 'pop' | 'float'`).
- `ExclamationMark` additionally supports `symbol?: '!' | '!!' | '!?'`.

### Motion & Burst Hooks

- **`useMangaShake({ intensity, duration, direction })`**: returns `{ isShaking, trigger, stop, className, style }`.
- **`useSquashAndStretch({ preset, intensity, duration })`**: presets `'land' | 'jump' | 'impact' | 'brake'`; returns `{ isAnimating, trigger, className, style }`.
- **`useMangaBurst()`**: returns `{ burst, clear }`; call `burst({ preset, x, y, element, sfx, color, accentColor, count, duration })` to fire one-shot manga hit bursts onto a `pointer-events: none` viewport canvas.

## Development

```bash
git clone https://github.com/erutobusiness/react-manga-effects.git
cd react-manga-effects
npm ci

npm run storybook       # Local interactive playground on http://localhost:6006
npm run format:check    # Prettier formatting check
npm run lint            # ESLint 10 (--max-warnings 0)
npm test                # Vitest unit & component tests
npm run build           # TypeScript + Vite library build (ESM, CJS, d.ts, style.css)
npm run typecheck:next  # TypeScript 7 compatibility check
npm run build-storybook # Static Storybook build
npm run qa:visual       # Real-browser SVG geometry, pixel continuity & 2x contact-sheet QA
```

## License

MIT © [erutobusiness](https://github.com/erutobusiness)
