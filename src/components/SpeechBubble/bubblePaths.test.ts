import { describe, it, expect } from 'vitest';
import contracts from '../../../visual-qa/contracts.json';
import {
    buildCheerfulBubble,
    buildCloudSpokenBubbleParts,
    buildFlashBubbleGeometry,
    buildHanddrawnBubbleParts,
    buildNormalBubblePath,
    buildNormalBubbleParts,
    buildPolygonBubbleParts,
    buildRectBubbleParts,
    buildShoutBubbleGeometry,
    buildShoutBubblePath,
    buildThoughtBubble,
    buildUnderlineBubble,
    buildWavyBubbleParts,
    computeClosedLoopDash,
    computePhaseLockedDash,
    type BubbleTailPosition,
    type ResolvedTailStyle,
} from './bubblePaths';
import { SPEECH_BUBBLE_SVG_BLEED } from './SpeechBubble';

const angleBetween = (ax: number, ay: number, bx: number, by: number): number => {
    const la = Math.hypot(ax, ay) || 1;
    const lb = Math.hypot(bx, by) || 1;
    const dot = Math.max(-1, Math.min(1, (ax * bx + ay * by) / (la * lb)));
    return (Math.acos(dot) * 180) / Math.PI;
};

const { speechBubble: C } = contracts;

describe('SpeechBubble dynamic SVG geometry & visual QA contracts', () => {
    it('enforces fukidesign.com slim tail proportions and mirror symmetry across all 6 directions', () => {
        const noTail = buildNormalBubblePath(200, 80, 'none');
        expect(noTail).toContain('A ');
        expect(noTail.endsWith('Z')).toBe(true);

        const sizes: Array<[number, number]> = [
            [140, 56],
            [180, 66],
            [240, 72],
        ];
        for (const [w, h] of sizes) {
            const bl = buildNormalBubbleParts(w, h, 'bottom-left');
            expect(bl.tailMetrics).not.toBeNull();
            const m = bl.tailMetrics!;

            // Tail root slenderness & length contract (bans chunky wide tails)
            const rootRatio = m.rootWidth / h;
            const lenRatio = m.tailLength / h;
            expect(rootRatio).toBeGreaterThanOrEqual(C.tail.rootWidthToHeightMin);
            expect(rootRatio).toBeLessThanOrEqual(C.tail.rootWidthToHeightMax);
            expect(lenRatio).toBeGreaterThanOrEqual(C.tail.lengthToHeightMin);
            expect(lenRatio).toBeLessThanOrEqual(C.tail.lengthToHeightMax);

            // Exact mirror symmetry
            const br = buildNormalBubbleParts(w, h, 'bottom-right');
            expect(br.tip!.x).toBeCloseTo(w - bl.tip!.x, 1);
            expect(br.tip!.y).toBeCloseTo(bl.tip!.y, 1);

            const tl = buildNormalBubbleParts(w, h, 'top-left');
            expect(tl.tip!.x).toBeCloseTo(bl.tip!.x, 1);
            expect(tl.tip!.y).toBeCloseTo(h - bl.tip!.y, 1);

            const left = buildNormalBubbleParts(w, h, 'left');
            expect(left.tip!.x).toBeLessThan(-8);
            const right = buildNormalBubbleParts(w, h, 'right');
            expect(right.tip!.x).toBeGreaterThan(w + 8);
        }
    });

    it('enforces restrained shout spikes and dramatic explosion spikes with zero bevel trapezoids', () => {
        const sizes: Array<[number, number]> = [
            [120, 56],
            [180, 66],
            [260, 84],
            [110, 140],
        ];

        for (const [w, h] of sizes) {
            const shout = buildShoutBubbleGeometry(w, h, 'balanced');
            expect(shout.path).toBe(buildShoutBubblePath(w, h, 'balanced'));
            expect(shout.maxReach / h).toBeLessThanOrEqual(C.shout.maxReachToHeightRatio);

            for (const s of shout.spikes) {
                const tipAngle = angleBetween(
                    s.cIn.x - s.tip.x,
                    s.cIn.y - s.tip.y,
                    s.cOut.x - s.tip.x,
                    s.cOut.y - s.tip.y,
                );
                expect(tipAngle).toBeGreaterThan(C.shout.minSpikeTipAngleDeg);
                const miterRatio = 1 / Math.sin(((tipAngle / 2) * Math.PI) / 180);
                expect(miterRatio).toBeLessThan(C.shout.minStrokeMiterlimit);

                expect(s.tip.x).toBeGreaterThan(-SPEECH_BUBBLE_SVG_BLEED + 12);
                expect(s.tip.x).toBeLessThan(w + SPEECH_BUBBLE_SVG_BLEED - 12);
                expect(s.tip.y).toBeGreaterThan(-SPEECH_BUBBLE_SVG_BLEED + 12);
                expect(s.tip.y).toBeLessThan(h + SPEECH_BUBBLE_SVG_BLEED - 12);
            }

            const exp = buildShoutBubbleGeometry(w, h, 'explosion');
            expect(exp.maxReach / h).toBeLessThanOrEqual(C.explosion.maxReachToHeightRatio);
            const majors = exp.spikes.filter((s) => s.isMajor).map((s) => s.reach);
            const minors = exp.spikes.filter((s) => !s.isMajor).map((s) => s.reach);
            const avgMajor = majors.reduce((a, b) => a + b, 0) / majors.length;
            const avgMinor = minors.reduce((a, b) => a + b, 0) / minors.length;
            expect(avgMajor / avgMinor).toBeGreaterThanOrEqual(C.explosion.minMajorToMinorRatio);

            for (const s of exp.spikes) {
                const tipAngle = angleBetween(
                    s.cIn.x - s.tip.x,
                    s.cIn.y - s.tip.y,
                    s.cOut.x - s.tip.x,
                    s.cOut.y - s.tip.y,
                );
                expect(tipAngle).toBeGreaterThan(C.explosion.minSpikeTipAngleDeg);
            }
        }
    });

    it('keeps thought dots tucked underneath the cloud with compact reach and clean stroke-safe spacing', () => {
        const w = 180;
        const h = 68;
        const { path, dots, avgSagitta } = buildThoughtBubble(w, h, 'bottom-left');
        expect(path).toContain('A ');
        expect(path.endsWith('Z')).toBe(true);
        expect(dots).toHaveLength(C.thought.dotCount);
        expect(dots[0].r).toBeGreaterThan(dots[1].r);
        expect(dots[1].r).toBeGreaterThan(dots[2].r);

        // First dot is horizontally tucked beneath the balloon (not flying off past left edge)
        expect(dots[0].cx).toBeGreaterThanOrEqual(w * C.thought.firstDotHorizontalInsetRatioMin);
        expect(dots[0].cx).toBeLessThanOrEqual(w * C.thought.firstDotHorizontalInsetRatioMax);

        // Sweeps monotonically downward-left
        expect(dots[1].cx).toBeLessThan(dots[0].cx);
        expect(dots[2].cx).toBeLessThan(dots[1].cx);
        expect(dots[1].cy).toBeGreaterThan(dots[0].cy);
        expect(dots[2].cy).toBeGreaterThan(dots[1].cy);

        // Clean whitespace between dot strokes (accounting for ~2.4px stroke width + shadow)
        const strokeAllowance = 2.4;
        const d01 = Math.hypot(dots[1].cx - dots[0].cx, dots[1].cy - dots[0].cy);
        const d12 = Math.hypot(dots[2].cx - dots[1].cx, dots[2].cy - dots[1].cy);
        expect(d01 - (dots[0].r + dots[1].r + strokeAllowance)).toBeGreaterThanOrEqual(
            C.thought.minInterDotVisualGapPx,
        );
        expect(d12 - (dots[1].r + dots[2].r + strokeAllowance)).toBeGreaterThanOrEqual(
            C.thought.minInterDotVisualGapPx,
        );

        // Compact overall trail distance below cloud rim
        const totalDropBelowCloud = dots[2].cy + dots[2].r - (h + avgSagitta);
        expect(totalDropBelowCloud).toBeLessThanOrEqual(C.thought.maxTotalTrailReachPx);

        // Bleed containment across all tail positions
        const positions: BubbleTailPosition[] = [
            'bottom-left',
            'bottom-right',
            'top-left',
            'top-right',
            'left',
            'right',
        ];
        for (const pos of positions) {
            const res = buildThoughtBubble(w, h, pos);
            for (const dot of res.dots) {
                expect(dot.cx - dot.r).toBeGreaterThan(-SPEECH_BUBBLE_SVG_BLEED + 4);
                expect(dot.cx + dot.r).toBeLessThan(w + SPEECH_BUBBLE_SVG_BLEED - 4);
                expect(dot.cy - dot.r).toBeGreaterThan(-SPEECH_BUBBLE_SVG_BLEED + 4);
                expect(dot.cy + dot.r).toBeLessThan(h + SPEECH_BUBBLE_SVG_BLEED - 4);
            }
        }
    });

    it('builds all fukidesign.com-inspired shapes and composable tail styles within bleed bounds', () => {
        const tailStyles: ResolvedTailStyle[] = [
            'curved',
            'straight',
            'slash',
            'lightning',
            'wavy',
        ];
        for (const ts of tailStyles) {
            const oval = buildNormalBubbleParts(180, 66, 'bottom-left', undefined, ts);
            expect(oval.fillPath.endsWith('Z')).toBe(true);
            if (ts === 'slash') {
                expect(oval.slashLine).not.toBeNull();
            } else {
                expect(oval.tailLeg1Path).not.toBeNull();
            }
        }

        const rect = buildRectBubbleParts(180, 64, 2, 'bottom-right', 'curved');
        expect(rect.fillPath.endsWith('Z')).toBe(true);
        const rounded = buildRectBubbleParts(180, 64, 16, 'bottom-left', 'slash');
        expect(rounded.slashLine).not.toBeNull();

        const poly = buildPolygonBubbleParts(190, 64, 'bottom-right', 'lightning');
        expect(poly.fillPath.endsWith('Z')).toBe(true);
        expect(poly.tip!.y).toBeGreaterThan(64 + 10);
        // Verify lightning tail left & right polylines never self-intersect
        const segsCross = (
            a1: { x: number; y: number },
            a2: { x: number; y: number },
            b1: { x: number; y: number },
            b2: { x: number; y: number },
        ): boolean => {
            const ccw = (
                p: { x: number; y: number },
                q: { x: number; y: number },
                r: { x: number; y: number },
            ) => (r.y - p.y) * (q.x - p.x) > (q.y - p.y) * (r.x - p.x);
            return ccw(a1, b1, b2) !== ccw(a2, b1, b2) && ccw(a1, a2, b1) !== ccw(a1, a2, b2);
        };
        const leg1 = poly.tailLeg1Points!;
        const leg2 = poly.tailLeg2Points!;
        expect(leg1.length).toBe(4);
        expect(leg2.length).toBe(4);
        for (let i = 0; i < leg1.length - 1; i += 1) {
            for (let j = 0; j < leg2.length - 1; j += 1) {
                // Adjacent tip segments share the tip vertex; all non-tip segment pairs must not cross
                if (i === leg1.length - 2 && j === 0) continue;
                expect(segsCross(leg1[i], leg1[i + 1], leg2[j], leg2[j + 1])).toBe(false);
            }
        }

        const cloud = buildCloudSpokenBubbleParts(180, 68, 'bottom-left', 'curved');
        expect(cloud.fillPath).toContain('A ');

        const wavy = buildWavyBubbleParts(180, 68, 'bottom-left', 'wavy');
        expect(wavy.fillPath).toContain('Q ');

        const hand = buildHanddrawnBubbleParts(180, 66, 'bottom-left', 'curved');
        expect(hand.fillPath).toContain('Q ');

        const flash = buildFlashBubbleGeometry(180, 68);
        expect(flash.rays.length).toBeGreaterThanOrEqual(76);
        for (const ray of flash.rays) {
            expect(ray.x2).toBeGreaterThan(-SPEECH_BUBBLE_SVG_BLEED + 4);
            expect(ray.x2).toBeLessThan(180 + SPEECH_BUBBLE_SVG_BLEED - 4);
            expect(ray.y2).toBeGreaterThan(-SPEECH_BUBBLE_SVG_BLEED + 4);
            expect(ray.y2).toBeLessThan(68 + SPEECH_BUBBLE_SVG_BLEED - 4);
        }

        const ul = buildUnderlineBubble(180, 48, 'bottom-left');
        expect(ul.path.startsWith('M ')).toBe(true);

        const cheer = buildCheerfulBubble(180, 64, 'bottom-left', 'curved');
        expect(cheer.accents).toHaveLength(6);
    });

    it('computes exact phase-locked dash arrays that terminate on a solid dash at both ends', () => {
        const dashStr = computePhaseLockedDash(340, 6.5, 4.2, 6);
        const [dash, gap] = dashStr.split(' ').map(Number);
        const n = Math.round((340 + gap) / (dash + gap));
        expect(Math.abs(n * dash + (n - 1) * gap - 340)).toBeLessThanOrEqual(
            C.whisper.maxPhaseErrorPx,
        );

        const legStr = computePhaseLockedDash(18, 6.2, 3.4, 2);
        const [ld, lg] = legStr.split(' ').map(Number);
        expect(Math.abs(2 * ld + lg - 18)).toBeLessThanOrEqual(C.whisper.maxPhaseErrorPx);

        const loopStr = computeClosedLoopDash(360, 6.5, 4.2);
        const [cd, cg] = loopStr.split(' ').map(Number);
        const count = Math.round(360 / (cd + cg));
        expect(Math.abs(count * (cd + cg) - 360)).toBeLessThanOrEqual(C.whisper.maxPhaseErrorPx);
    });
});
