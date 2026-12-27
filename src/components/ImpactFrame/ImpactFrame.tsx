import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { clamp, sanitizeNonNegative } from '../../utils/validation';
import styles from './ImpactFrame.module.css';

export type ImpactFrameVariant = 'shatter' | 'invert' | 'flash';

export interface ImpactFrameProps {
    /** Content wrapped inside the impact frame stage */
    children?: React.ReactNode;
    /**
     * Triggers a single high-contrast sakuga impact frame beat when `true`.
     * Uses a single non-strobing beat (WCAG 2.3.1 photosensitivity safe).
     * @default false
     */
    active?: boolean;
    /**
     * Increment or change this token to replay the impact frame while `active` stays `true`.
     */
    trigger?: number | string;
    /**
     * Visual style of the impact frame:
     * - `'shatter'`: inverted high-contrast subject with razor-sharp radial fracture shards & core flash
     * - `'invert'`: pure stark black-and-white negative frame with bold angular ink border spikes
     * - `'flash'`: dark ink blackout surround with blazing radial white strike needles
     * @default 'shatter'
     */
    variant?: ImpactFrameVariant;
    /**
     * Duration of the single impact beat in milliseconds.
     * @default 240
     */
    duration?: number;
    /**
     * Density/strength of the fracture streaks (10-100).
     * @default 65
     */
    intensity?: number;
    /**
     * Primary ink color. Supports CSS variables.
     * @default 'var(--manga-ink, #111111)'
     */
    inkColor?: string;
    /**
     * Stark highlight flash color. Supports CSS variables.
     * @default 'var(--manga-paper, #ffffff)'
     */
    flashColor?: string;
    /**
     * Subtle accent color for the kinetic slash spark. Supports CSS variables.
     * @default 'var(--manga-accent, #ef4444)'
     */
    accentColor?: string;
    /**
     * Locks the impact frame statically at peak contrast without auto-clearing.
     * Useful for dramatic manga posters, thumbnails, or Storybook snapshots.
     * @default false
     */
    holdPreview?: boolean;
    /** Callback fired when the impact beat finishes */
    onComplete?: () => void;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles for the outer container */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the outer container */
    ref?: React.Ref<HTMLDivElement>;
}

const hash01 = (seed: number): number => {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
};

export const ImpactFrame: React.FC<ImpactFrameProps> = ({
    children,
    active = false,
    trigger,
    variant = 'shatter',
    duration = 240,
    intensity = 65,
    inkColor = 'var(--manga-ink, #111111)',
    flashColor = 'var(--manga-paper, #ffffff)',
    accentColor = 'var(--manga-accent, #ef4444)',
    holdPreview = false,
    onComplete,
    className = '',
    style,
    ref,
}) => {
    const uid = useId().replace(/:/g, '');
    const safeDuration = sanitizeNonNegative(duration, 240);
    const safeIntensity = clamp(intensity, 10, 100, 65);

    const [bursting, setBursting] = useState(Boolean(active && !holdPreview && safeDuration > 0));
    const [beatKey, setBeatKey] = useState(0);
    const [prevKey, setPrevKey] = useState({ active, trigger, holdPreview });

    if (
        active !== prevKey.active ||
        trigger !== prevKey.trigger ||
        holdPreview !== prevKey.holdPreview
    ) {
        setPrevKey({ active, trigger, holdPreview });
        if (holdPreview) {
            setBursting(false);
        } else if (active && safeDuration > 0) {
            setBursting(true);
            setBeatKey((k) => k + 1);
        } else {
            setBursting(false);
        }
    }

    const onCompleteRef = useRef(onComplete);
    useEffect(() => {
        onCompleteRef.current = onComplete;
    }, [onComplete]);

    useEffect(() => {
        if (!bursting || holdPreview || safeDuration === 0) return undefined;
        const timer = window.setTimeout(() => {
            setBursting(false);
            onCompleteRef.current?.();
        }, safeDuration);
        return () => window.clearTimeout(timer);
    }, [bursting, holdPreview, safeDuration, beatKey]);

    const isVisible = holdPreview || bursting;

    const shards = useMemo(() => {
        const count = Math.max(14, Math.round(16 + (safeIntensity / 100) * 24));
        return Array.from({ length: count }, (_, i) => {
            const angle = (i / count) * Math.PI * 2 + (hash01(i * 3 + 1) - 0.5) * 0.14;
            const innerR = (variant === 'flash' ? 24 : 18) + hash01(i * 5 + 2) * 16;
            const outerR = 76;
            const spread = 0.025 + hash01(i * 7 + 3) * 0.055;
            const isLight = i % 2 === 0;
            const isAccent = variant === 'shatter' && i % 9 === 0;

            const xTip = 50 + Math.cos(angle) * innerR;
            const yTip = 50 + Math.sin(angle) * innerR;
            const x1 = 50 + Math.cos(angle - spread) * outerR;
            const y1 = 50 + Math.sin(angle - spread) * outerR;
            const x2 = 50 + Math.cos(angle + spread) * outerR;
            const y2 = 50 + Math.sin(angle + spread) * outerR;

            const d = `M ${xTip.toFixed(2)} ${yTip.toFixed(2)} L ${x1.toFixed(2)} ${y1.toFixed(2)} L ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
            return { d, isLight, isAccent };
        });
    }, [safeIntensity, variant]);

    const crackBolts = useMemo(() => {
        const count = variant === 'invert' ? 6 : 8;
        return Array.from({ length: count }, (_, i) => {
            const angle = (i / count) * Math.PI * 2 + 0.32;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            const perpX = -sin;
            const perpY = cos;
            const r0 = 10 + hash01(i * 11 + 1) * 6;
            const r1 = 26 + hash01(i * 13 + 2) * 8;
            const r2 = 44 + hash01(i * 17 + 3) * 8;
            const r3 = 72;
            const j1 = (hash01(i * 19 + 4) - 0.5) * 8;
            const j2 = (hash01(i * 23 + 5) - 0.5) * 10;

            const p0x = 50 + cos * r0;
            const p0y = 50 + sin * r0;
            const p1x = 50 + cos * r1 + perpX * j1;
            const p1y = 50 + sin * r1 + perpY * j1;
            const p2x = 50 + cos * r2 + perpX * j2;
            const p2y = 50 + sin * r2 + perpY * j2;
            const p3x = 50 + cos * r3;
            const p3y = 50 + sin * r3;

            return {
                d: `M ${p0x.toFixed(2)} ${p0y.toFixed(2)} L ${p1x.toFixed(2)} ${p1y.toFixed(2)} L ${p2x.toFixed(2)} ${p2y.toFixed(2)} L ${p3x.toFixed(2)} ${p3y.toFixed(2)}`,
                width: 0.7 + hash01(i * 29 + 6) * 1.1,
            };
        });
    }, [variant]);

    const contentClass = [
        styles.content,
        isVisible
            ? variant === 'flash'
                ? holdPreview
                    ? styles.contentFlashStatic
                    : styles.contentFlash
                : holdPreview
                  ? styles.contentInvertStatic
                  : styles.contentInvert
            : '',
    ]
        .filter(Boolean)
        .join(' ');

    const overlayStyle: React.CSSProperties & Record<`--${string}`, string | number> = {
        '--impact-duration': `${safeDuration}ms`,
    };

    return (
        <div
            ref={ref}
            className={className ? `${styles.container} ${className}` : styles.container}
            data-manga-effect="impact-frame"
            data-variant={variant}
            data-active={isVisible ? 'true' : 'false'}
            style={style}
        >
            <div className={contentClass}>{children}</div>
            {isVisible && (
                <svg
                    key={holdPreview ? 'preview' : beatKey}
                    aria-hidden="true"
                    className={
                        holdPreview ? styles.overlay : `${styles.overlay} ${styles.overlayAnimate}`
                    }
                    style={overlayStyle}
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                >
                    {variant === 'flash' && (
                        <>
                            <defs>
                                <radialGradient
                                    id={`${uid}-flash-cutout`}
                                    cx="50%"
                                    cy="50%"
                                    r="62%"
                                >
                                    <stop offset="0%" stopColor={flashColor} stopOpacity="0" />
                                    <stop offset="38%" stopColor={inkColor} stopOpacity="0.1" />
                                    <stop offset="68%" stopColor={inkColor} stopOpacity="0.82" />
                                    <stop offset="100%" stopColor={inkColor} stopOpacity="0.96" />
                                </radialGradient>
                            </defs>
                            <rect
                                x="0"
                                y="0"
                                width="100"
                                height="100"
                                fill={`url(#${uid}-flash-cutout)`}
                            />
                        </>
                    )}

                    {shards.map((shard, idx) => (
                        <path
                            key={idx}
                            d={shard.d}
                            fill={
                                shard.isAccent ? accentColor : shard.isLight ? flashColor : inkColor
                            }
                            opacity={
                                variant === 'invert'
                                    ? shard.isLight
                                        ? 0.52
                                        : 0.85
                                    : shard.isAccent
                                      ? 0.82
                                      : shard.isLight
                                        ? 0.9
                                        : 0.78
                            }
                        />
                    ))}

                    {variant !== 'invert' &&
                        crackBolts.map((bolt, idx) => (
                            <path
                                key={`bolt-${idx}`}
                                d={bolt.d}
                                fill="none"
                                stroke={idx % 2 === 0 ? flashColor : inkColor}
                                strokeWidth={bolt.width}
                                strokeLinecap="square"
                                strokeLinejoin="miter"
                                opacity="0.92"
                            />
                        ))}
                </svg>
            )}
        </div>
    );
};
