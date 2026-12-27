import { describe, it, expect } from 'vitest';
import {
    buildNormalBubblePath,
    buildNormalBubbleParts,
    buildShoutBubbleGeometry,
    buildShoutBubblePath,
    buildThoughtBubble,
    computeClosedLoopDash,
    computePhaseLockedDash,
    type BubbleTailPosition,
} from './bubblePaths';
import { SPEECH_BUBBLE_SVG_BLEED } from './SpeechBubble';

const angleBetween = (ax: number, ay: number, bx: number, by: number): number => {
    const la = Math.hypot(ax, ay) || 1;
    const lb = Math.hypot(bx, by) || 1;
    const dot = Math.max(-1, Math.min(1, (ax * bx + ay * by) / (la * lb)));
    return (Math.acos(dot) * 180) / Math.PI;
};

describe('SpeechBubble dynamic SVG geometry', () => {
    it('builds a closed continuous path for normal bubbles and aims tails outward toward the speaker', () => {
        const noTail = buildNormalBubblePath(200, 80, 'none');
        expect(noTail).toContain('A ');
        expect(noTail.endsWith('Z')).toBe(true);

        const bl = buildNormalBubbleParts(180, 66, 'bottom-left');
        expect(bl.fillPath).toContain('Q ');
        expect(bl.fillPath.endsWith('Z')).toBe(true);
        expect(bl.tip).not.toBeNull();
        // bottom-left tip must extend outward left and down below the box
        expect(bl.tip!.x).toBeLessThan(45);
        expect(bl.tip!.y).toBeGreaterThan(66 + 8);

        const br = buildNormalBubbleParts(180, 66, 'bottom-right');
        expect(br.tip).not.toBeNull();
        // bottom-right must mirror bottom-left horizontally
        expect(br.tip!.x).toBeCloseTo(180 - bl.tip!.x, 1);
        expect(br.tip!.y).toBeCloseTo(bl.tip!.y, 1);

        const tl = buildNormalBubbleParts(180, 66, 'top-left');
        expect(tl.tip!.x).toBeCloseTo(bl.tip!.x, 1);
        expect(tl.tip!.y).toBeCloseTo(66 - bl.tip!.y, 1);

        const left = buildNormalBubbleParts(180, 66, 'left');
        expect(left.tip!.x).toBeLessThan(-10);
        const right = buildNormalBubbleParts(180, 66, 'right');
        expect(right.tip!.x).toBeGreaterThan(190);
    });

    it('keeps every shout spike sharp (never beveling into trapezoids) and inside SVG bleed across aspect ratios', () => {
        const sizes: Array<[number, number]> = [
            [120, 56],
            [180, 66],
            [260, 84],
            [110, 140],
            [320, 100],
        ];
        for (const [w, h] of sizes) {
            const geom = buildShoutBubbleGeometry(w, h);
            expect(geom.path).toBe(buildShoutBubblePath(w, h));
            expect(geom.spikes.length).toBeGreaterThanOrEqual(14);

            for (const s of geom.spikes) {
                // Interior angle at tip between arriving & departing Bézier tangents
                const tipAngle = angleBetween(
                    s.cIn.x - s.tip.x,
                    s.cIn.y - s.tip.y,
                    s.cOut.x - s.tip.x,
                    s.cOut.y - s.tip.y,
                );
                // With strokeMiterlimit=20, bevel only triggers below ~5.7 deg;
                // arc-length spacing guarantees crisp spikes well above 22 deg everywhere
                expect(tipAngle).toBeGreaterThan(22);

                // Every tip stays comfortably inside SVG viewBox bleed including miter + shadow
                expect(s.tip.x).toBeGreaterThan(-SPEECH_BUBBLE_SVG_BLEED + 16);
                expect(s.tip.x).toBeLessThan(w + SPEECH_BUBBLE_SVG_BLEED - 16);
                expect(s.tip.y).toBeGreaterThan(-SPEECH_BUBBLE_SVG_BLEED + 16);
                expect(s.tip.y).toBeLessThan(h + SPEECH_BUBBLE_SVG_BLEED - 16);
            }
        }
    });

    it('spaces thought dots cleanly without stroke/shadow collision and curves outward toward the speaker', () => {
        const { path, dots } = buildThoughtBubble(180, 68, 'bottom-left');
        expect(path).toContain('A ');
        expect(path.endsWith('Z')).toBe(true);
        expect(dots).toHaveLength(3);
        expect(dots[0].r).toBeGreaterThan(dots[1].r);
        expect(dots[1].r).toBeGreaterThan(dots[2].r);

        // Sweeps monotonically outward bottom-left (decreasing x, increasing y)
        expect(dots[1].cx).toBeLessThan(dots[0].cx);
        expect(dots[2].cx).toBeLessThan(dots[1].cx);
        expect(dots[1].cy).toBeGreaterThan(dots[0].cy);
        expect(dots[2].cy).toBeGreaterThan(dots[1].cy);

        // Clean whitespace between outer dot radii (accounting for stroke + shadow)
        const d01 = Math.hypot(dots[1].cx - dots[0].cx, dots[1].cy - dots[0].cy);
        const d12 = Math.hypot(dots[2].cx - dots[1].cx, dots[2].cy - dots[1].cy);
        expect(d01 - (dots[0].r + dots[1].r)).toBeGreaterThanOrEqual(6);
        expect(d12 - (dots[1].r + dots[2].r)).toBeGreaterThanOrEqual(5.5);

        // All dots stay inside SVG bleed across all tail positions
        const positions: BubbleTailPosition[] = [
            'bottom-left',
            'bottom-right',
            'top-left',
            'top-right',
            'left',
            'right',
        ];
        for (const pos of positions) {
            const res = buildThoughtBubble(180, 68, pos);
            for (const dot of res.dots) {
                expect(dot.cx - dot.r).toBeGreaterThan(-SPEECH_BUBBLE_SVG_BLEED + 4);
                expect(dot.cx + dot.r).toBeLessThan(180 + SPEECH_BUBBLE_SVG_BLEED - 4);
                expect(dot.cy - dot.r).toBeGreaterThan(-SPEECH_BUBBLE_SVG_BLEED + 4);
                expect(dot.cy + dot.r).toBeLessThan(68 + SPEECH_BUBBLE_SVG_BLEED - 4);
            }
        }

        const withoutTail = buildThoughtBubble(220, 90, 'none');
        expect(withoutTail.dots).toHaveLength(0);
    });

    it('computes exact phase-locked dash arrays that terminate on a solid dash at both ends', () => {
        const dashStr = computePhaseLockedDash(340, 7, 4.5, 6);
        const [dash, gap] = dashStr.split(' ').map(Number);
        // Verify N*dash + (N-1)*gap == length for integer N
        const n = Math.round((340 + gap) / (dash + gap));
        expect(n * dash + (n - 1) * gap).toBeCloseTo(340, 0);

        const legStr = computePhaseLockedDash(22, 7.5, 4.5, 2);
        const [ld, lg] = legStr.split(' ').map(Number);
        expect(2 * ld + lg).toBeCloseTo(22, 0);

        const loopStr = computeClosedLoopDash(360, 7, 4.5);
        const [cd, cg] = loopStr.split(' ').map(Number);
        const count = Math.round(360 / (cd + cg));
        expect(count * (cd + cg)).toBeCloseTo(360, 0);
    });
});
