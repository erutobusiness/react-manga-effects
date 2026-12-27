import React, { useEffect, useRef, useState } from 'react';
import { sanitizeNonNegative } from '../../utils/validation';
import styles from './Transitions.module.css';

export interface FlashFadeProps {
    /** Optional content underneath the flash overlay */
    children?: React.ReactNode;
    /**
     * Triggers the whiteout / flash transition when `true`.
     * @default false
     */
    active: boolean;
    /**
     * Flash overlay color (classic manga whiteout is `'#ffffff'`).
     * @default '#ffffff'
     */
    color?: string;
    /**
     * Total flash duration in milliseconds (rise + fade out).
     * @default 600
     */
    duration?: number;
    /**
     * Optional token whose change retriggers a flash even while `active` stays `true`.
     */
    trigger?: number | string;
    /** Callback fired at full-opacity peak — ideal time to swap scene content */
    onPeak?: () => void;
    /** Callback fired once the flash fades completely back out */
    onComplete?: () => void;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the stage container */
    ref?: React.Ref<HTMLDivElement>;
}

type FlashPhase = 'idle' | 'rising' | 'fading';

export const FlashFade: React.FC<FlashFadeProps> = ({
    children,
    active,
    color = 'var(--manga-paper, #ffffff)',
    duration = 600,
    trigger,
    onPeak,
    onComplete,
    className = '',
    style,
    ref,
}) => {
    const safeDuration = sanitizeNonNegative(duration, 600);
    const riseMs = Math.round(safeDuration * 0.35);
    const fallMs = Math.max(0, safeDuration - riseMs);

    const [phase, setPhase] = useState<FlashPhase>(active && safeDuration > 0 ? 'rising' : 'idle');
    const [prevKey, setPrevKey] = useState({ active, trigger });

    if (active !== prevKey.active || trigger !== prevKey.trigger) {
        setPrevKey({ active, trigger });
        setPhase(active && safeDuration > 0 ? 'rising' : 'idle');
    }

    const onPeakRef = useRef(onPeak);
    const onCompleteRef = useRef(onComplete);
    useEffect(() => {
        onPeakRef.current = onPeak;
        onCompleteRef.current = onComplete;
    }, [onPeak, onComplete]);

    useEffect(() => {
        if (phase === 'rising') {
            const timer = window.setTimeout(() => {
                onPeakRef.current?.();
                setPhase('fading');
            }, riseMs);
            return () => window.clearTimeout(timer);
        }
        if (phase === 'fading') {
            const timer = window.setTimeout(() => {
                setPhase('idle');
                onCompleteRef.current?.();
            }, fallMs);
            return () => window.clearTimeout(timer);
        }
        return undefined;
    }, [phase, riseMs, fallMs, trigger]);

    const overlayClass = [
        styles.flashLayer,
        phase === 'rising' ? styles.flashRising : '',
        phase === 'fading' ? styles.flashFading : '',
    ]
        .filter(Boolean)
        .join(' ');

    const overlayStyle: React.CSSProperties & Record<string, string | number> = {
        backgroundColor: color,
        '--flash-rise': `${riseMs}ms`,
        '--flash-fall': `${fallMs}ms`,
    };

    return (
        <div
            ref={ref}
            className={className ? `${styles.stage} ${className}` : styles.stage}
            data-phase={phase}
            style={style}
        >
            {children}
            <div aria-hidden="true" className={overlayClass} style={overlayStyle} />
        </div>
    );
};
