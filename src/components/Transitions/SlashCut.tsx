import React, { useEffect, useRef, useState } from 'react';
import { clamp, sanitizeNonNegative } from '../../utils/validation';
import styles from './Transitions.module.css';

export interface SlashCutProps {
    /** Scene revealed when the two curtain halves slice apart */
    children: React.ReactNode;
    /** `true` slices the curtain open; `false` closes the halves together */
    isOpen: boolean;
    /**
     * Diagonal slash tilt in degrees (-35 to 35).
     * @default -12
     */
    angle?: number;
    /**
     * Curtain color covering the closed state.
     * @default '#111111'
     */
    curtainColor?: string;
    /**
     * Glowing blade streak color along the cut line.
     * @default '#ffffff'
     */
    slashColor?: string;
    /**
     * Transition duration in milliseconds.
     * @default 650
     */
    duration?: number;
    /** Callback fired when the slice transition completes */
    onComplete?: () => void;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the stage container */
    ref?: React.Ref<HTMLDivElement>;
}

export const SlashCut: React.FC<SlashCutProps> = ({
    children,
    isOpen,
    angle = -12,
    curtainColor = 'var(--manga-ink, #111111)',
    slashColor = 'var(--manga-paper, #ffffff)',
    duration = 650,
    onComplete,
    className = '',
    style,
    ref,
}) => {
    const safeAngle = clamp(angle, -35, 35, -12);
    const safeDuration = sanitizeNonNegative(duration, 650);
    // Convert angle to left/right split percentages along the 0..100 vertical edge
    const offset = Math.tan((safeAngle * Math.PI) / 180) * 50;
    const leftPct = clamp(50 - offset, 5, 95, 60);
    const rightPct = clamp(50 + offset, 5, 95, 40);

    const [flashKey, setFlashKey] = useState(0);
    const [prevOpen, setPrevOpen] = useState(isOpen);
    if (isOpen !== prevOpen) {
        setPrevOpen(isOpen);
        setFlashKey((n) => n + 1);
    }

    const onCompleteRef = useRef(onComplete);
    useEffect(() => {
        onCompleteRef.current = onComplete;
    }, [onComplete]);

    const handleTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
        if (e.propertyName === 'transform') {
            onCompleteRef.current?.();
        }
    };

    const overlayStyle: React.CSSProperties & Record<string, string | number> = {
        '--slash-left': `${leftPct.toFixed(1)}%`,
        '--slash-right': `${rightPct.toFixed(1)}%`,
        '--slash-angle': `${safeAngle}deg`,
        '--slash-duration': `${safeDuration}ms`,
    };

    return (
        <div
            ref={ref}
            className={className ? `${styles.stage} ${className}` : styles.stage}
            data-state={isOpen ? 'open' : 'closed'}
            style={style}
        >
            {children}
            <div
                aria-hidden="true"
                className={`${styles.slashOverlay} ${isOpen ? styles.slashOpen : styles.slashClosed}`}
                style={overlayStyle}
            >
                <div
                    className={styles.slashHalfTop}
                    style={{ backgroundColor: curtainColor }}
                    onTransitionEnd={handleTransitionEnd}
                />
                <div className={styles.slashHalfBottom} style={{ backgroundColor: curtainColor }} />
                {flashKey > 0 && (
                    <div
                        key={flashKey}
                        className={`${styles.slashBlade} ${styles.slashBladeFlash}`}
                        style={{ backgroundColor: slashColor, color: slashColor }}
                    />
                )}
            </div>
        </div>
    );
};
