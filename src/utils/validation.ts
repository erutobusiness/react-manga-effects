/**
 * Numeric validation and sanitization helpers shared across components.
 * Invalid values (NaN, Infinity, out-of-range numbers) fall back cleanly
 * rather than throwing or producing broken CSS / canvas states.
 */

export const clamp = (value: number, min: number, max: number, fallback = min): number => {
    if (!Number.isFinite(value)) return fallback;
    if (value < min) return min;
    if (value > max) return max;
    return value;
};

export const sanitizeNonNegative = (value: number, fallback = 0): number => {
    if (!Number.isFinite(value) || value < 0) return fallback;
    return value;
};

export const sanitizePositive = (value: number, min: number, fallback: number): number => {
    if (!Number.isFinite(value)) return fallback;
    return value < min ? min : value;
};

export const sanitizeRange = (
    minValue: number,
    maxValue: number,
    lowerBound: number,
    upperBound: number,
    defaultMin: number,
    defaultMax: number,
): [number, number] => {
    const a = clamp(minValue, lowerBound, upperBound, defaultMin);
    const b = clamp(maxValue, lowerBound, upperBound, defaultMax);
    return a <= b ? [a, b] : [b, a];
};

export const sanitizePoint = (
    point: { x: number; y: number } | undefined,
    fallback = { x: 50, y: 50 },
): { x: number; y: number } => {
    if (!point) return fallback;
    return {
        x: Number.isFinite(point.x) ? point.x : fallback.x,
        y: Number.isFinite(point.y) ? point.y : fallback.y,
    };
};
