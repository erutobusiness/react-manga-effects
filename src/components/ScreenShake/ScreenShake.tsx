import React, { useEffect, useRef, useState } from 'react';
import { clamp, sanitizeNonNegative } from '../../utils/validation';
import styles from './ScreenShake.module.css';

export type ScreenShakeDirection = 'horizontal' | 'vertical' | 'random';

export interface ScreenShakeProps {
    /** Content to shake */
    children: React.ReactNode;
    /**
     * Enables the shake animation.
     * @default true
     */
    active?: boolean;
    /**
     * Shake strength from 0 (none) to 100 (violent earthquake).
     * @default 40
     */
    intensity?: number;
    /**
     * Duration of a single shake burst in milliseconds. Ignored when `loop` is `true`.
     * @default 400
     */
    duration?: number;
    /**
     * Axis of vibration.
     * @default 'random'
     */
    direction?: ScreenShakeDirection;
    /**
     * Keeps shaking continuously while `active` is `true`.
     * @default false
     */
    loop?: boolean;
    /**
     * Optional token whose change re-triggers a timed shake burst even while `active` remains `true`.
     */
    trigger?: number | string;
    /** Callback fired when a non-looping shake finishes */
    onComplete?: () => void;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the shake container */
    ref?: React.Ref<HTMLDivElement>;
}

export const ScreenShake: React.FC<ScreenShakeProps> = ({
    children,
    active = true,
    intensity = 40,
    duration = 400,
    direction = 'random',
    loop = false,
    trigger,
    onComplete,
    className = '',
    style,
    ref,
}) => {
    const safeIntensity = clamp(intensity, 0, 100, 40);
    const safeDuration = sanitizeNonNegative(duration, 400);

    const [isBurstActive, setIsBurstActive] = useState(active && !loop && safeDuration > 0);
    const [prevKey, setPrevKey] = useState({ active, loop, trigger, safeDuration });

    if (
        active !== prevKey.active ||
        loop !== prevKey.loop ||
        trigger !== prevKey.trigger ||
        safeDuration !== prevKey.safeDuration
    ) {
        setPrevKey({ active, loop, trigger, safeDuration });
        setIsBurstActive(active && !loop && safeDuration > 0);
    }

    const onCompleteRef = useRef(onComplete);
    useEffect(() => {
        onCompleteRef.current = onComplete;
    }, [onComplete]);

    useEffect(() => {
        if (!isBurstActive) return;
        const timer = window.setTimeout(() => {
            setIsBurstActive(false);
            onCompleteRef.current?.();
        }, safeDuration);
        return () => window.clearTimeout(timer);
    }, [isBurstActive, safeDuration, trigger]);

    const shaking = active && safeIntensity > 0 && (loop || isBurstActive);
    const amplitudePx = Number(((safeIntensity / 100) * 24).toFixed(2));
    const rotationDeg = Number(((safeIntensity / 100) * 2.2).toFixed(2));
    const cycleMs = Math.round(160 - (safeIntensity / 100) * 70);

    const directionClass =
        direction === 'horizontal'
            ? styles['shake-horizontal']
            : direction === 'vertical'
              ? styles['shake-vertical']
              : styles['shake-random'];

    const classes = [styles.container, shaking ? directionClass : '', className]
        .filter(Boolean)
        .join(' ');

    const dynamicStyle: React.CSSProperties & Record<string, string | number> = {
        '--shake-amp': `${amplitudePx}px`,
        '--shake-rot': `${rotationDeg}deg`,
        '--shake-cycle': `${cycleMs}ms`,
        ...style,
    };

    return (
        <div
            ref={ref}
            className={classes}
            data-shaking={shaking ? 'true' : 'false'}
            data-direction={direction}
            style={dynamicStyle}
        >
            {children}
        </div>
    );
};
