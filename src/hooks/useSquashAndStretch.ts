import { useCallback, useEffect, useRef, useState } from 'react';
import type React from 'react';
import { clamp, sanitizeNonNegative } from '../utils/validation';
import styles from './MangaMotion.module.css';

export type SquashStretchPreset = 'land' | 'jump' | 'impact' | 'brake';

export interface UseSquashAndStretchOptions {
    /**
     * Cartoon / manga deformation curve.
     * - `'land'`: squashes horizontally then rebounds upright
     * - `'jump'`: anticipates with squash, stretches upward, settles back
     * - `'impact'`: rapid horizontal/vertical recoil
     * - `'brake'`: skids forward with strong skew and snaps back
     * @default 'land'
     */
    preset?: SquashStretchPreset;
    /** Deformation strength multiplier (0.2 to 2). Default: 1 */
    intensity?: number;
    /** Animation duration in milliseconds. Default: 450 */
    duration?: number;
}

export interface UseSquashAndStretchResult {
    /** Whether the deformation animation is playing */
    isAnimating: boolean;
    /** Triggers the squash-and-stretch animation */
    trigger: () => void;
    /** Class name to attach to the target element */
    className: string;
    /** Inline CSS custom properties to attach to the target element */
    style: React.CSSProperties;
}

const PRESET_CLASS: Record<SquashStretchPreset, string> = {
    land: styles.squashLand,
    jump: styles.squashJump,
    impact: styles.squashImpact,
    brake: styles.squashBrake,
};

export const useSquashAndStretch = (
    options: UseSquashAndStretchOptions = {},
): UseSquashAndStretchResult => {
    const { preset = 'land', intensity = 1, duration = 450 } = options;
    const safeIntensity = clamp(intensity, 0.2, 2, 1);
    const safeDuration = sanitizeNonNegative(duration, 450);

    const [isAnimating, setIsAnimating] = useState(false);
    const timerRef = useRef<number | undefined>(undefined);

    const clear = useCallback(() => {
        if (timerRef.current !== undefined) {
            window.clearTimeout(timerRef.current);
            timerRef.current = undefined;
        }
    }, []);

    const trigger = useCallback(() => {
        clear();
        if (safeDuration <= 0) {
            setIsAnimating(false);
            return;
        }
        setIsAnimating(true);
        timerRef.current = window.setTimeout(() => {
            timerRef.current = undefined;
            setIsAnimating(false);
        }, safeDuration);
    }, [clear, safeDuration]);

    useEffect(() => clear, [clear]);

    const className = isAnimating
        ? `${styles.motionTarget} ${PRESET_CLASS[preset] ?? styles.squashLand}`
        : styles.motionTarget;

    const style: React.CSSProperties & Record<string, string | number> = {
        '--hook-ss-amp': safeIntensity,
        '--hook-ss-duration': `${safeDuration}ms`,
    };

    return { isAnimating, trigger, className, style };
};
