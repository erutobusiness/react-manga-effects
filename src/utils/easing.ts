import { EasingFunction } from '../types';

export const linear: EasingFunction = (t) => t;
export const easeIn: EasingFunction = (t) => t * t;
export const easeOut: EasingFunction = (t) => t * (2 - t);
export const easeInOut: EasingFunction = (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t);

export const easings = {
    linear,
    easeIn,
    easeOut,
    easeInOut,
};

export const getEasing = (easing?: string | EasingFunction): EasingFunction => {
    if (typeof easing === 'function') return easing;
    if (typeof easing === 'string' && easing in easings) {
        return easings[easing as keyof typeof easings];
    }
    return easeInOut;
};

/**
 * Converts a preset name, CSS timing string, or custom JS easing function into
 * a valid CSS `transition-timing-function` value. Custom functions are sampled
 * into the CSS `linear(...)` easing function for GPU-accelerated transitions.
 */
export const easingToCss = (easing?: string | EasingFunction, samples = 20): string => {
    if (typeof easing === 'function') {
        const steps = Math.max(2, Math.round(samples));
        const values: string[] = [];
        for (let i = 0; i <= steps; i += 1) {
            const t = i / steps;
            const raw = easing(t);
            const value = Number.isFinite(raw) ? Number(raw.toFixed(4)) : t;
            values.push(String(value));
        }
        return `linear(${values.join(', ')})`;
    }

    if (typeof easing === 'string' && easing.trim() !== '') {
        switch (easing) {
            case 'linear':
                return 'linear';
            case 'easeIn':
                return 'ease-in';
            case 'easeOut':
                return 'ease-out';
            case 'easeInOut':
                return 'ease-in-out';
            default:
                return easing;
        }
    }

    return 'ease-in-out';
};
