import { describe, it, expect } from 'vitest';
import { buildNormalBubblePath, buildShoutBubblePath, buildThoughtBubble } from './bubblePaths';

describe('SpeechBubble dynamic SVG geometry', () => {
    it('builds a closed continuous path for normal bubbles with and without tails', () => {
        const noTail = buildNormalBubblePath(200, 80, 'none');
        expect(noTail).toContain('A ');
        expect(noTail.endsWith('Z')).toBe(true);

        const withTail = buildNormalBubblePath(200, 80, 'bottom-left');
        expect(withTail).toContain('Q ');
        expect(withTail.endsWith('Z')).toBe(true);
    });

    it('builds a deterministic concave spiky path for shout bubbles', () => {
        const a = buildShoutBubblePath(240, 100);
        const b = buildShoutBubblePath(240, 100);
        expect(a).toBe(b);
        expect(a.startsWith('M ')).toBe(true);
        expect(a.endsWith('Z')).toBe(true);
        expect((a.match(/Q /g) ?? []).length).toBeGreaterThanOrEqual(28);
    });

    it('builds a circular-arc cloud path and 3 trailing dots for thought bubbles', () => {
        const { path, dots } = buildThoughtBubble(220, 90, 'bottom-right');
        expect(path).toContain('A ');
        expect(path.endsWith('Z')).toBe(true);
        expect(dots).toHaveLength(3);
        expect(dots[0].r).toBeGreaterThan(dots[2].r);

        const withoutTail = buildThoughtBubble(220, 90, 'none');
        expect(withoutTail.dots).toHaveLength(0);
    });
});
