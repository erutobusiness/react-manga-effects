import React, { useId } from 'react';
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
     * - `'pulse'`: heartbeat throb (ドキッ)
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
     * @default '#1a1423'
     */
    color?: string;
    /**
     * Inner outline color rendered behind the fill via `paint-order: stroke fill`.
     * @default '#ffffff'
     */
    strokeColor?: string;
    /**
     * Outline width in pixels.
     * @default 6
     */
    strokeWidth?: number;
    /**
     * Crisp outer ink edge color wrapping the inner stroke.
     * @default '#1a1423'
     */
    outerOutlineColor?: string;
    /**
     * Hard manga offset drop-shadow color.
     * @default 'rgba(26, 20, 35, 0.85)'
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
     * Gives each character organic manga scale, slant, and vertical stagger instead of uniform flat text.
     * @default true
     */
    stagger?: boolean;
    /**
     * Applies a subtle SVG ink displacement filter so edges feel hand-brushed rather than digital.
     * @default false
     */
    roughInk?: boolean;
    /**
     * Overrides whether the animation repeats indefinitely.
     * Defaults to `true` for `'rumble'`, `'pulse'`, `'float'` and `false` for one-shot variants.
     */
    loop?: boolean;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles for the outer wrapper */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the outer span */
    ref?: React.Ref<HTMLSpanElement>;
}

const INTENSITY_SCALE: Record<OnomatopoeiaIntensity, number> = {
    low: 0.6,
    medium: 1,
    high: 1.55,
};

const CONTINUOUS_VARIANTS = new Set<OnomatopoeiaVariant>(['rumble', 'pulse', 'float']);

const DEFAULT_FONT_STACK =
    '"Hiragino Kaku Gothic StdN", "Yu Gothic", "Meiryo", "Impact", "Arial Black", sans-serif';

const SMALL_CHARS = new Set(['ッ', 'っ', 'ャ', 'ュ', 'ョ', 'ァ', 'ィ', 'ゥ', 'ェ', 'ォ']);
const PUNCT_CHARS = new Set(['!', '！', '?', '？', '…', '・', '♪']);

const getGlyphTransform = (
    char: string,
    index: number,
    total: number,
    variant: OnomatopoeiaVariant,
    vertical: boolean,
): React.CSSProperties => {
    if (char === ' ' || char === '\u3000') {
        return { width: '0.28em' };
    }

    let scale: number;
    let rot: number;
    let shiftY = 0;
    let skewX: number;

    if (variant === 'rumble' || variant === 'float') {
        // Cascading perspective shrink like classic "ゴゴゴゴ"
        const ratio = total > 1 ? index / (total - 1) : 0;
        scale = 1.18 - ratio * 0.34;
        rot = index % 2 === 0 ? -5 : 4;
        shiftY = index % 2 === 0 ? -2 : 3;
        skewX = -10;
    } else if (variant === 'impact' || variant === 'brake') {
        // Strong lead glyph, dynamic kick on exclamation punctuation
        if (index === 0) {
            scale = 1.18;
            rot = -4;
        } else if (PUNCT_CHARS.has(char)) {
            scale = 1.12;
            rot = 8 + (index % 2) * 4;
            shiftY = -4;
        } else if (SMALL_CHARS.has(char)) {
            scale = 0.86;
            rot = 5;
            shiftY = 2;
        } else {
            scale = 0.96 + ((index % 3) - 1) * 0.05;
            rot = index % 2 === 0 ? -3 : 4;
            shiftY = index % 2 === 0 ? -2 : 2;
        }
        skewX = variant === 'brake' ? -15 : -9;
    } else {
        // Playful alternating bounce / heartbeat
        scale = index % 2 === 0 ? 1.08 : 0.95;
        rot = index % 2 === 0 ? -6 : 6;
        shiftY = index % 2 === 0 ? -3 : 2;
        skewX = -5;
    }

    const transform = vertical
        ? `scale(${scale.toFixed(2)}) rotate(${rot}deg)`
        : `translateY(${shiftY}px) scale(${scale.toFixed(2)}) skewX(${skewX}deg) rotate(${rot}deg)`;

    return { transform };
};

export const Onomatopoeia: React.FC<OnomatopoeiaProps> = ({
    text,
    children,
    variant = 'impact',
    intensity = 'medium',
    color = 'var(--manga-ink, #1a1423)',
    strokeColor = 'var(--manga-paper, #ffffff)',
    strokeWidth = 6,
    outerOutlineColor = 'var(--manga-ink, #1a1423)',
    shadowColor = 'rgba(26, 20, 35, 0.85)',
    fontSize = '3rem',
    fontFamily = `var(--manga-font, ${DEFAULT_FONT_STACK})`,
    angle = -6,
    writingMode = 'horizontal',
    stagger = true,
    roughInk = false,
    loop,
    className = '',
    style,
    ref,
}) => {
    const filterId = `ono-ink-${useId().replace(/:/g, '')}`;
    const rawContent = children ?? text ?? '';
    const safeAngle = Number.isFinite(angle) ? angle : 0;
    const safeStrokeWidth = sanitizeNonNegative(strokeWidth, 6);
    const shouldLoop = loop ?? CONTINUOUS_VARIANTS.has(variant);
    const scale = INTENSITY_SCALE[intensity] ?? 1;
    const isVertical = writingMode === 'vertical';

    const variantClass = styles[`variant-${variant}`] ?? styles['variant-impact'];
    const textClasses = [styles.text, variantClass, isVertical ? styles.vertical : '']
        .filter(Boolean)
        .join(' ');

    const textStyle: React.CSSProperties & Record<`--${string}`, string | number> = {
        color,
        fontSize,
        fontFamily,
        '--ono-stroke-color': strokeColor,
        '--ono-stroke-width': `${safeStrokeWidth}px`,
        '--ono-outer-color': outerOutlineColor,
        '--ono-shadow-color': shadowColor,
        '--ono-scale': scale,
        '--ono-iterations': shouldLoop ? 'infinite' : '1',
        ...(roughInk
            ? {
                  filter: `url(#${filterId}) drop-shadow(0 0 1.5px ${outerOutlineColor}) drop-shadow(4px 4px 0 ${shadowColor})`,
              }
            : {}),
    };

    const renderedContent =
        stagger && typeof rawContent === 'string'
            ? (() => {
                  const chars = Array.from(rawContent);
                  return chars.map((ch, idx) => (
                      <span
                          key={`${idx}-${ch}`}
                          aria-hidden="true"
                          className={styles.glyph}
                          style={getGlyphTransform(ch, idx, chars.length, variant, isVertical)}
                      >
                          {ch}
                      </span>
                  ));
              })()
            : rawContent;

    const ariaLabel = typeof rawContent === 'string' ? rawContent : undefined;

    return (
        <span
            ref={ref}
            className={className ? `${styles.wrapper} ${className}` : styles.wrapper}
            data-variant={variant}
            data-writing-mode={writingMode}
            data-stagger={stagger ? 'true' : 'false'}
            aria-label={stagger && ariaLabel ? ariaLabel : undefined}
            style={{
                transform: `rotate(${safeAngle}deg)`,
                ...style,
            }}
        >
            {roughInk && (
                <svg aria-hidden="true" className={styles.filterDefs}>
                    <defs>
                        <filter id={filterId} x="-15%" y="-15%" width="130%" height="130%">
                            <feTurbulence
                                type="fractalNoise"
                                baseFrequency="0.06"
                                numOctaves={2}
                                result="noise"
                            />
                            <feDisplacementMap
                                in="SourceGraphic"
                                in2="noise"
                                scale={2.4}
                                xChannelSelector="R"
                                yChannelSelector="G"
                            />
                        </filter>
                    </defs>
                </svg>
            )}
            <span className={textClasses} style={textStyle}>
                {renderedContent}
            </span>
        </span>
    );
};
