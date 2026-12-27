# Visual QA Rubric & Harness Specification

This repository enforces visual quality through a 3-tier verification gate so visual regressions and proportion defects are caught automatically before release.

## Tier 1: Quantitative Geometry & Proportion Contracts (`visual-qa/contracts.json`)

Checked in Vitest (`src/components/SpeechBubble/bubblePaths.test.ts`):

| Dimension | Contract | Defect Prevented |
|---|---|---|
| **Tail slenderness** | `tailRootWidth / bubbleHeight ∈ [0.10, 0.22]` | Chunky, bulky triangular tails on `normal` / `whisper` / `rounded` / `rect` |
| **Tail reach & symmetry** | `tailLength / bubbleHeight ∈ [0.18, 0.36]`, exact horizontal/vertical mirrors | Flipped curve signs, lopsided tails |
| **Spike sharpness** | Every tip interior angle `>= 22°`, `strokeMiterlimit >= 15` | Flat/trapezoid `bevel` fallbacks on acute spikes |
| **Shout restraint vs Explosion** | `shout` reach `<= 25%` of height; `explosion` major/minor `>= 1.45` | Overly prickly default shout bubbles |
| **Thought dot tuck & spacing** | First dot horizontally tucked under bubble `[4%, 96%]`, visual stroke gap `>= 3px`, compact reach `<= 38px` | Far-flying 45° dots or clumped snowman dots |
| **Whisper dash phase-lock** | Open body arc & tail legs terminate on solid ink dashes (`error < 0.5px`) | Floating/detached dashed tails |
| **Bleed containment** | All vertices, arcs, rays, and dots stay `>= 4px` inside `SVG_BLEED` | Clipped tips, dots, or shadows |

## Tier 2: Real-Browser DOM & Raster Pixel Audit (`npm run qa:visual`)

Executed against the built `storybook-static` bundle in real headless Chromium (`scripts/visual-qa.mjs`):

1. **Runtime health**: 0 console errors, 0 uncaught page errors, 0 failed network requests (`HTTP >= 400`).
2. **SVG `getBBox()` containment**: Verifies every rendered `<svg>`'s drawn geometry fits inside its `viewBox` without clipping.
3. **Text-to-outline clearance**: Verifies `.content` `getBoundingClientRect()` fits cleanly inside the rendered SVG balloon bounds with minimum breathing room on all 4 sides.
4. **Sibling overlap audit**: Verifies gallery and manga showcase items do not collide unintentionally.
5. **DOM `strokeMiterlimit` audit**: Confirms rendered `shout` / `explosion` SVG `<path>` nodes declare `stroke-miterlimit >= 15`.
6. **Raster pixel continuity check (Whisper)**: Renders the SVG onto an offscreen `<canvas>` and verifies non-background ink pixels exist right at both tail roots and the tail tip (catching floating dashed tails at the pixel level).
7. **2× Zoom Close-Up Contact Sheets**: Exports high-resolution contact sheets under `qa-artifacts/` (gitignored) so every variant is inspected up close rather than via tiny thumbnails.

## Tier 3: Close-Up Human / Multimodal Visual Inspection

Before releasing visual changes, inspect the generated contact sheets in `qa-artifacts/` against professional references (`fukidesign.com`, `sakuga-vfx`):

- [ ] Tail root blends naturally with the contour on all 6 attachment directions (both `shadow={false}` and `shadow={true}`).
- [ ] Shout spikes look balanced and energetic; explosion spikes show dramatic long/short rhythm; zero flat trapezoids.
- [ ] Thought cloud ends (3 & 9 o'clock) are round and plump; the 3 trailing dots sit naturally tucked below the contour with clean whitespace.
- [ ] Whisper dashes remain connected at both tail roots and the chevron tip.
- [ ] All `fukidesign.com`-inspired shapes (`rounded`, `rect`, `polygon`, `cloud`, `flash`, `wavy`, `handdrawn`, `underline`, `cheerful`, `narration`) and shadow modes (`false`, `solid`, `hatched`, `offset-fill`) read crisply with zero text crowding.
