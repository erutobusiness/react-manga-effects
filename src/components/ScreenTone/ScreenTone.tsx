import React, { useId } from 'react';
import { clamp, sanitizePositive } from '../../utils/validation';
import styles from './ScreenTone.module.css';

export type ScreenTonePattern = 'dots' | 'lines' | 'hatching' | 'noise';

export interface ScreenToneProps {
    /**
     * Manga tone pattern style.
     * - `'dots'`: classic halftone dot screen (網点)
     * - `'lines'`: parallel ruled tone lines (万線)
     * - `'hatching'`: cross-hatched shading (カケアミ)
     * - `'noise'`: grainy sand tone (砂目トーン)
     * @default 'dots'
     */
    pattern?: ScreenTonePattern;
    /**
     * Visual density from 0 (lightest) to 100 (darkest).
     * @default 40
     */
    density?: number;
    /**
     * Pattern tile scale multiplier. Higher values make dots/lines larger.
     * @default 1
     */
    scale?: number;
    /**
     * Foreground ink color of the tone pattern.
     * @default '#111111'
     */
    color?: string;
    /**
     * Base background color behind the tone.
     * @default 'transparent'
     */
    backgroundColor?: string;
    /**
     * Rotation angle of the tone screen in degrees (45° is traditional manga halftone).
     * @default 45
     */
    angle?: number;
    /**
     * Overall opacity of the tone layer (0-1).
     * @default 0.35
     */
    opacity?: number;
    /**
     * Animates the screen tone sweeping in when mounted.
     * @default false
     */
    animate?: boolean;
    /** Optional content rendered on top of the screen tone */
    children?: React.ReactNode;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles for the outer container */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the outer container */
    ref?: React.Ref<HTMLDivElement>;
}

export const ScreenTone: React.FC<ScreenToneProps> = ({
    pattern = 'dots',
    density = 40,
    scale = 1,
    color = 'var(--manga-ink, #111111)',
    backgroundColor = 'transparent',
    angle = 45,
    opacity = 0.35,
    animate = false,
    children,
    className = '',
    style,
    ref,
}) => {
    const uid = useId().replace(/:/g, '');
    const patternId = `screentone-pat-${uid}`;
    const filterId = `screentone-noise-${uid}`;

    const safeDensity = clamp(density, 0, 100, 40);
    const safeScale = sanitizePositive(scale, 0.25, 1);
    const safeAngle = Number.isFinite(angle) ? angle : 45;
    const safeOpacity = clamp(opacity, 0, 1, 0.35);

    const tile = Number((10 * safeScale).toFixed(2));
    const half = tile / 2;
    const dotRadius = Number(((0.12 + (safeDensity / 100) * 0.36) * tile).toFixed(2));
    const lineStroke = Number(((0.08 + (safeDensity / 100) * 0.42) * tile).toFixed(2));
    const hatchStroke = Number(((0.05 + (safeDensity / 100) * 0.22) * tile).toFixed(2));
    const noiseFreq = Number((0.55 / safeScale).toFixed(3));
    const noiseSlope = 8;
    const noiseThreshold = 0.78 - (safeDensity / 100) * 0.52;
    const noiseIntercept = Number((0.5 - noiseSlope * noiseThreshold).toFixed(2));

    const layerStyle: React.CSSProperties & Record<string, string | number> = {
        opacity: safeOpacity,
        '--tone-opacity': safeOpacity,
    };

    return (
        <div
            ref={ref}
            className={className ? `${styles.container} ${className}` : styles.container}
            data-pattern={pattern}
            data-animated={animate ? 'true' : 'false'}
            style={{
                backgroundColor,
                ...style,
            }}
        >
            <svg
                aria-hidden="true"
                className={
                    animate ? `${styles.patternLayer} ${styles.animated}` : styles.patternLayer
                }
                style={layerStyle}
                width="100%"
                height="100%"
                xmlns="http://www.w3.org/2000/svg"
            >
                <defs>
                    {pattern === 'dots' && (
                        <pattern
                            id={patternId}
                            width={tile}
                            height={tile}
                            patternUnits="userSpaceOnUse"
                            patternTransform={`rotate(${safeAngle})`}
                        >
                            <circle cx={half} cy={half} r={dotRadius} fill={color} />
                        </pattern>
                    )}

                    {pattern === 'lines' && (
                        <pattern
                            id={patternId}
                            width={tile}
                            height={tile}
                            patternUnits="userSpaceOnUse"
                            patternTransform={`rotate(${safeAngle})`}
                        >
                            <line
                                x1="0"
                                y1={half}
                                x2={tile}
                                y2={half}
                                stroke={color}
                                strokeWidth={lineStroke}
                            />
                        </pattern>
                    )}

                    {pattern === 'hatching' && (
                        <pattern
                            id={patternId}
                            width={tile}
                            height={tile}
                            patternUnits="userSpaceOnUse"
                            patternTransform={`rotate(${safeAngle})`}
                        >
                            <line
                                x1="0"
                                y1={half}
                                x2={tile}
                                y2={half}
                                stroke={color}
                                strokeWidth={hatchStroke}
                            />
                            <line
                                x1={half}
                                y1="0"
                                x2={half}
                                y2={tile}
                                stroke={color}
                                strokeWidth={hatchStroke}
                            />
                        </pattern>
                    )}

                    {pattern === 'noise' && (
                        <filter
                            id={filterId}
                            x="0"
                            y="0"
                            width="100%"
                            height="100%"
                            colorInterpolationFilters="sRGB"
                        >
                            <feTurbulence
                                type="fractalNoise"
                                baseFrequency={noiseFreq}
                                numOctaves={3}
                                stitchTiles="stitch"
                                result="turbulence"
                            />
                            <feColorMatrix
                                type="matrix"
                                values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.33 0.34 0.33 0 0"
                                in="turbulence"
                                result="noiseAlpha"
                            />
                            <feComponentTransfer in="noiseAlpha" result="shapedAlpha">
                                <feFuncA
                                    type="linear"
                                    slope={noiseSlope}
                                    intercept={noiseIntercept}
                                />
                            </feComponentTransfer>
                            <feComposite in="SourceGraphic" in2="shapedAlpha" operator="in" />
                        </filter>
                    )}
                </defs>

                {pattern === 'noise' ? (
                    <rect width="100%" height="100%" fill={color} filter={`url(#${filterId})`} />
                ) : (
                    <rect width="100%" height="100%" fill={`url(#${patternId})`} />
                )}
            </svg>

            {children !== undefined && <div className={styles.content}>{children}</div>}
        </div>
    );
};
