import { describe, it, expect } from 'vitest';
import { linear, easeIn, easeOut, easeInOut, getEasing } from './easing';

describe('easing utilities', () => {
    it('evaluates boundary values accurately', () => {
        for (const fn of [linear, easeIn, easeOut, easeInOut]) {
            expect(fn(0)).toBe(0);
            expect(fn(1)).toBe(1);
        }
    });

    it('preserves expected curvature', () => {
        expect(linear(0.5)).toBe(0.5);
        expect(easeIn(0.5)).toBeLessThan(0.5);
        expect(easeOut(0.5)).toBeGreaterThan(0.5);
        expect(easeInOut(0.25)).toBeLessThan(0.25);
        expect(easeInOut(0.75)).toBeGreaterThan(0.75);
    });

    it('resolves named presets, custom functions, and unknown fallbacks', () => {
        expect(getEasing('linear')).toBe(linear);
        expect(getEasing('easeIn')).toBe(easeIn);
        expect(getEasing('easeOut')).toBe(easeOut);
        expect(getEasing('easeInOut')).toBe(easeInOut);
        expect(getEasing('unknown')).toBe(easeInOut);
        expect(getEasing(undefined)).toBe(easeInOut);

        const custom = (t: number) => t * t * t;
        expect(getEasing(custom)).toBe(custom);
    });
});
