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

- **Zero runtime dependencies** (React 17 / 18 / 19 peer dependency only; full suite of 26 components + 2 hooks stays compact and tree-shakeable)
- **Full TypeScript support** with exported prop types and flat named exports
- **SSR & Next.js App Router ready** (`"use client"` bundle banner, `React.useId()` for SVG IDs, guarded browser APIs)
- **Accessible by default** (`aria-hidden` on decorative layers, `role="img"` + customizable `ariaLabel` on emotion marks, `prefers-reduced-motion` support)

## Component & Hook Catalog (26 Components + 2 Hooks)

| Category | Exports | Description |
| --- | --- | --- |
| **Speed & Focus Lines** | `SpeedLines`, `ConcentrationLines`, `LinearSpeedLines` | Canvas radial focus lines (`subtle` / `intense` / `darkened` presets) and parallel directional dash lines |
| **Dialogue, Impact & Lettering** | `SpeechBubble`, `Onomatopoeia`, `ScreenShake` | 15 procedural manga dialogue balloons (`normal`, `rounded`, `rect`, `polygon`, `cloud`, `thought`, `shout`, `explosion`, `flash`, `whisper`, `wavy`, `handdrawn`, `underline`, `cheerful`, `narration`) with composable `tailStyle` & `shadowStyle`, outlined sound effects (6 presets, vertical Japanese support), and impact shake wrapper |
| **Textures & Comic Layout** | `ScreenTone`, `PanelLayout`, `MangaPanel` | SVG halftone dots, ruled lines, cross-hatching, sand noise, and CSS Grid comic panels with skew & polygon cuts |
| **Scene Transitions** | `IrisWipe`, `HalftoneWipe`, `FlashFade`, `SlashCut`, `PanelSlide`, `PageTurn`, `PaperTear` | Anime iris wipe (with dramatic `holdAt` pause), halftone dot wipe, whiteout flash, diagonal slice, sliding panel, 3D page turn, and paper tear |
| **Manpu (10 Emotion Marks)** | `HeartMark`, `AngerMark`, `SweatMark`, `MoyamoyaMark`, `TearMark`, `SparkleMark`, `ShockMark`, `SleepBubble`, `ExclamationMark`, `QuestionMark` | 10 expressive SVG manga symbols supporting `2d` / `3d` styles, rotation, custom colors, and animations |
| **Motion Hooks** | `useMangaShake`, `useSquashAndStretch` | Imperative animation hooks for impact recoil and squash-and-stretch physics on any element |

## Installation

```bash
npm install react-manga-effects
```

Import the stylesheet once at your app entry point:

```tsx
import 'react-manga-effects/style.css';
```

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

### Manpu Emotion Marks (10 Marks)

All 10 marks (`HeartMark`, `AngerMark`, `SweatMark`, `MoyamoyaMark`, `TearMark`, `SparkleMark`, `ShockMark`, `SleepBubble`, `ExclamationMark`, `QuestionMark`) share:
- `size` (`100`), `color`, `mode` (`'2d' | '3d'`), `angle` (`0`), `ariaLabel`, `className`, `style`.
- `variant`: `'static' | 'anime'` (`HeartMark` supports `'static' | 'beat' | 'pop' | 'float'`).
- `ExclamationMark` additionally supports `symbol?: '!' | '!!' | '!?'`.

### Motion Hooks

- **`useMangaShake({ intensity, duration, direction })`**: returns `{ isShaking, trigger, stop, className, style }`.
- **`useSquashAndStretch({ preset, intensity, duration })`**: presets `'land' | 'jump' | 'impact' | 'brake'`; returns `{ isAnimating, trigger, className, style }`.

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
