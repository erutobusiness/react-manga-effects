import React, { useEffect, useMemo, useRef } from 'react';
import { clamp, sanitizeNonNegative } from '../../utils/validation';
import styles from './Transitions.module.css';

export interface HalftoneWipeProps {
    /** Content revealed when `isOpen` is `true` */
    children: React.ReactNode;
    /** `true` reveals content (dots shrink away); `false` covers screen with halftone dots */
    isOpen: boolean;
    /**
     * Dot color used to cover the scene.
     * @default '#111111'
     */
    dotColor?: string;
    /**
     * Number of halftone columns across the viewport (4-24).
     * @default 12
     */
    columns?: number;
    /**
     * Number of halftone rows down the viewport (4-16).
     * @default 8
     */
    rows?: number;
    /**
     * Total transition duration in milliseconds.
     * @default 700
     */
    duration?: number;
    /** Callback fired after the wipe finishes */
    onComplete?: () => void;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the stage container */
    ref?: React.Ref<HTMLDivElement>;
}

export const HalftoneWipe: React.FC<HalftoneWipeProps> = ({
    children,
    isOpen,
    dotColor = 'var(--manga-ink, #111111)',
    columns = 12,
    rows = 8,
    duration = 700,
    onComplete,
    className = '',
    style,
    ref,
}) => {
    const safeCols = Math.round(clamp(columns, 4, 24, 12));
    const safeRows = Math.round(clamp(rows, 4, 16, 8));
    const safeDuration = sanitizeNonNegative(duration, 700);
    const dotTransitionMs = Math.round(safeDuration * 0.55);
    const maxDelayMs = Math.max(0, safeDuration - dotTransitionMs);

    const hasMountedRef = useRef(false);
    const onCompleteRef = useRef(onComplete);
    useEffect(() => {
        onCompleteRef.current = onComplete;
    }, [onComplete]);

    useEffect(() => {
        if (!hasMountedRef.current) {
            hasMountedRef.current = true;
            return;
        }
        const timer = window.setTimeout(() => {
            onCompleteRef.current?.();
        }, safeDuration);
        return () => window.clearTimeout(timer);
    }, [isOpen, safeDuration]);

    const dots = useMemo(() => {
        const list: Array<{ key: string; cx: number; cy: number; r: number; delayMs: number }> = [];
        const cellW = 100 / safeCols;
        const cellH = 100 / safeRows;
        const radius = Math.hypot(cellW, cellH) * 0.45;
        const maxDiag = safeCols + safeRows - 2 || 1;

        for (let r = 0; r < safeRows; r += 1) {
            for (let c = 0; c < safeCols; c += 1) {
                const wave = (c + r) / maxDiag;
                list.push({
                    key: `${r}-${c}`,
                    cx: Number(((c + 0.5) * cellW).toFixed(2)),
                    cy: Number(((r + 0.5) * cellH).toFixed(2)),
                    r: Number(radius.toFixed(2)),
                    delayMs: Math.round(wave * maxDelayMs),
                });
            }
        }
        return list;
    }, [safeCols, safeRows, maxDelayMs]);

    const overlayClasses = [
        styles.halftoneOverlay,
        isOpen ? styles.halftoneOpen : styles.halftoneClosed,
    ].join(' ');

    return (
        <div
            ref={ref}
            className={className ? `${styles.stage} ${className}` : styles.stage}
            data-state={isOpen ? 'open' : 'closed'}
            style={style}
        >
            {children}
            <svg
                aria-hidden="true"
                className={overlayClasses}
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                width="100%"
                height="100%"
            >
                {dots.map((dot) => (
                    <circle
                        key={dot.key}
                        cx={dot.cx}
                        cy={dot.cy}
                        r={dot.r}
                        fill={dotColor}
                        className={styles.halftoneDot}
                        style={{
                            transitionDuration: `${dotTransitionMs}ms`,
                            transitionDelay: `${dot.delayMs}ms`,
                        }}
                    />
                ))}
            </svg>
        </div>
    );
};
