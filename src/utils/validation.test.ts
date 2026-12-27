import { describe, it, expect } from 'vitest';
import {
    clamp,
    sanitizeNonNegative,
    sanitizePositive,
    sanitizeRange,
    sanitizePoint,
} from './validation';

describe('validation utilities', () => {
    it('clamps values within bounds and falls back on non-finite input', () => {
        expect(clamp(50, 0, 100)).toBe(50);
        expect(clamp(-10, 0, 100)).toBe(0);
        expect(clamp(150, 0, 100)).toBe(100);
        expect(clamp(Number.NaN, 0, 100, 42)).toBe(42);
        expect(clamp(Number.POSITIVE_INFINITY, 0, 100, 10)).toBe(10);
    });

    it('sanitizes non-negative and positive numbers', () => {
        expect(sanitizeNonNegative(0)).toBe(0);
        expect(sanitizeNonNegative(-5, 100)).toBe(100);
        expect(sanitizeNonNegative(Number.NaN, 50)).toBe(50);

        expect(sanitizePositive(2, 0.1, 1)).toBe(2);
        expect(sanitizePositive(0, 0.1, 1)).toBe(0.1);
        expect(sanitizePositive(Number.NaN, 0.1, 1)).toBe(1);
    });

    it('normalizes reversed or out-of-range pairs', () => {
        expect(sanitizeRange(80, 20, 0, 100, 10, 50)).toEqual([20, 80]);
        expect(sanitizeRange(-10, 200, 0, 100, 10, 50)).toEqual([0, 100]);
        expect(sanitizeRange(Number.NaN, Number.NaN, 0, 100, 30, 60)).toEqual([30, 60]);
    });

    it('sanitizes points with fallback coordinates', () => {
        expect(sanitizePoint(undefined)).toEqual({ x: 50, y: 50 });
        expect(sanitizePoint({ x: Number.NaN, y: 20 })).toEqual({ x: 50, y: 20 });
        expect(sanitizePoint({ x: 10, y: 90 })).toEqual({ x: 10, y: 90 });
    });
});
