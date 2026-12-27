import { useCallback, useEffect, useRef, useState } from 'react';
import type React from 'react';
import { clamp, sanitizeNonNegative } from '../utils/validation';
import styles from './MangaMotion.module.css';

export type MangaShakeDirection = 'random' | 'horizontal' | 'vertical';

export interface UseMangaShakeOptions {
    /** Shake strength (0-100). Default: 45 */
    intensity?: number;
    /** Shake duration in milliseconds. Default: 380 */
    duration?: number;
    /** Axis of vibration. Default: 'random' */
    direction?: MangaShakeDirection;
}

export interface UseMangaShakeResult {
    /** Whether the shake burst is currently active */
    isShaking: boolean;
    /** Triggers a new shake burst */
    trigger: () => void;
    /** Cancels an active shake immediately */
    stop: () => void;
    /** Class name to attach to the target element */
    className: string;
    /** Inline CSS custom properties to attach to the target element */
    style: React.CSSProperties;
}

export const useMangaShake = (options: UseMangaShakeOptions = {}): UseMangaShakeResult => {
    const { intensity = 45, duration = 380, direction = 'random' } = options;
    const safeIntensity = clamp(intensity, 0, 100, 45);
    const safeDuration = sanitizeNonNegative(duration, 380);

    const [isShaking, setIsShaking] = useState(false);
    const timerRef = useRef<number | undefined>(undefined);

    const clear = useCallback(() => {
        if (timerRef.current !== undefined) {
            window.clearTimeout(timerRef.current);
            timerRef.current = undefined;
        }
    }, []);

    const stop = useCallback(() => {
        clear();
        setIsShaking(false);
    }, [clear]);

    const trigger = useCallback(() => {
        clear();
        if (safeIntensity <= 0 || safeDuration <= 0) {
            setIsShaking(false);
            return;
        }
        setIsShaking(true);
        timerRef.current = window.setTimeout(() => {
            timerRef.current = undefined;
            setIsShaking(false);
        }, safeDuration);
    }, [clear, safeDuration, safeIntensity]);

    useEffect(() => clear, [clear]);

    const ampPx = Number(((safeIntensity / 100) * 20).toFixed(2));
    const cycleMs = Math.round(150 - (safeIntensity / 100) * 60);

    const activeClass =
        direction === 'horizontal'
            ? styles.shakeHorizontal
            : direction === 'vertical'
              ? styles.shakeVertical
              : styles.shakeRandom;

    const className = isShaking ? `${styles.motionTarget} ${activeClass}` : styles.motionTarget;

    const style: React.CSSProperties & Record<string, string | number> = {
        '--hook-shake-amp': `${ampPx}px`,
        '--hook-shake-cycle': `${cycleMs}ms`,
    };

    return { isShaking, trigger, stop, className, style };
};
