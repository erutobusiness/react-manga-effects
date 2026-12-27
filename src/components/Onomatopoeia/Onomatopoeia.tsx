import React from 'react';
import { sanitizeNonNegative } from '../../utils/validation';
import styles from './Onomatopoeia.module.css';

export type OnomatopoeiaVariant = 'impact' | 'rumble' | 'brake' | 'bounce' | 'pulse' | 'float';
export type OnomatopoeiaIntensity = 'low' | 'medium' | 'high';
export type OnomatopoeiaWritingMode = 'horizontal' | 'vertical';

export interface OnomatopoeiaProps {
    /** Manga sound-effect text (e.g. "ドン!!", "ゴゴゴゴ", "BAM!"). Also supports `children`. */
    text?: string;
    /** Alternative to `text` for richer JSX markup */
    children?: React.ReactNode;
    /**
     * Motion preset tailored to classic manga sound effects.
     * - `'impact'`: slams in with shock vibration (ドン！)
     * - `'rumble'`: continuous ominous shake (ゴゴゴ)
     * - `'brake'`: slides in and skids to a stop (キキーッ)
     * - `'bounce'`: squash-and-stretch rebound (ボヨン)
     * - `'pulse'`: heartbeat throb with subtle blur (ドキッ)
     * - `'float'`: uneasy drifting sway (ざわ…)
     * @default 'impact'
     */
    variant?: OnomatopoeiaVariant;
    /**
     * Scales the motion amplitude.
     * @default 'medium'
     */
    intensity?: OnomatopoeiaIntensity;
    /**
     * Fill color of the lettering.
     * @default '#111111'
     */
    color?: string;
    /**
     * Outline color rendered behind the fill via `paint-order: stroke fill`.
     * @default '#ffffff'
     */
    strokeColor?: string;
    /**
     * Outline width in pixels.
     * @default 5
     */
    strokeWidth?: number;
    /**
     * Drop-shadow color.
     * @default 'rgba(0, 0, 0, 0.35)'
     */
    shadowColor?: string;
    /**
     * Font size (number treated as px, or any CSS length string).
     * @default '3rem'
     */
    fontSize?: number | string;
    /**
     * Custom manga/display font stack.
     */
    fontFamily?: string;
    /**
     * Tilt angle in degrees.
     * @default -6
     */
    angle?: number;
    /**
     * Horizontal or Japanese vertical manga lettering (`vertical-rl`).
     * @default 'horizontal'
     */
    writingMode?: OnomatopoeiaWritingMode;
    /**
     * Overrides whether the animation repeats indefinitely.
     * Defaults to `true` for `'rumble'`, `'pulse'`, `'float'` and `false` for one-shot variants.
     */
    loop?: boolean;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles for the outer wrapper */
    style?: React.CSSProperties;
}

const INTENSITY_SCALE: Record<OnomatopoeiaIntensity, number> = {
    low: 0.6,
    medium: 1,
    high: 1.55,
};

const CONTINUOUS_VARIANTS = new Set<OnomatopoeiaVariant>(['rumble', 'pulse', 'float']);

const DEFAULT_FONT_STACK =
    '"Hiragino Kaku Gothic StdN", "Yu Gothic", "Meiryo", "Impact", "Arial Black", sans-serif';

export const Onomatopoeia: React.FC<OnomatopoeiaProps> = ({
    text,
    children,
    variant = 'impact',
    intensity = 'medium',
    color = '#111111',
    strokeColor = '#ffffff',
    strokeWidth = 5,
    shadowColor = 'rgba(0, 0, 0, 0.35)',
    fontSize = '3rem',
    fontFamily = DEFAULT_FONT_STACK,
    angle = -6,
    writingMode = 'horizontal',
    loop,
    className = '',
    style,
}) => {
    const content = children ?? text ?? '';
    const safeAngle = Number.isFinite(angle) ? angle : 0;
    const safeStrokeWidth = sanitizeNonNegative(strokeWidth, 5);
    const shouldLoop = loop ?? CONTINUOUS_VARIANTS.has(variant);
    const scale = INTENSITY_SCALE[intensity] ?? 1;

    const variantClass = styles[`variant-${variant}`] ?? styles['variant-impact'];
    const textClasses = [
        styles.text,
        variantClass,
        writingMode === 'vertical' ? styles.vertical : '',
    ]
        .filter(Boolean)
        .join(' ');

    const textStyle: React.CSSProperties & Record<string, string | number> = {
        color,
        fontSize,
        fontFamily,
        '--ono-stroke-color': strokeColor,
        '--ono-stroke-width': `${safeStrokeWidth}px`,
        '--ono-shadow-color': shadowColor,
        '--ono-scale': scale,
        '--ono-iterations': shouldLoop ? 'infinite' : '1',
    };

    return (
        <span
            className={className ? `${styles.wrapper} ${className}` : styles.wrapper}
            data-variant={variant}
            data-writing-mode={writingMode}
            style={{
                transform: `rotate(${safeAngle}deg)`,
                ...style,
            }}
        >
            <span className={textClasses} style={textStyle}>
                {content}
            </span>
        </span>
    );
};
