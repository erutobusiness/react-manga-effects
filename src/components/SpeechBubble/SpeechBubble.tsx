import React from 'react';
import { sanitizeNonNegative } from '../../utils/validation';
import styles from './SpeechBubble.module.css';

export type SpeechBubbleVariant = 'normal' | 'shout' | 'thought' | 'whisper' | 'narration';
export type SpeechBubbleTailPosition =
    'bottom-left' | 'bottom-right' | 'top-left' | 'top-right' | 'left' | 'right' | 'none';
export type SpeechBubbleAnimation = 'none' | 'pop' | 'shake';

export interface SpeechBubbleProps {
    /** Dialogue or narration text/content */
    children: React.ReactNode;
    /**
     * Visual style of the manga balloon.
     * - `'normal'`: classic rounded speech balloon with pointed tail
     * - `'shout'`: spiky explosion balloon for yelling or shock
     * - `'thought'`: fluffy cloud balloon with trailing thought dots
     * - `'whisper'`: dashed-border balloon for quiet dialogue
     * - `'narration'`: double-bordered rectangular narration / monologue box
     * @default 'normal'
     */
    variant?: SpeechBubbleVariant;
    /**
     * Tail or thought-trail attachment point. Ignored for `'narration'`.
     * @default 'bottom-left'
     */
    tailPosition?: SpeechBubbleTailPosition;
    /**
     * Horizontal or Japanese vertical manga lettering.
     * @default 'horizontal'
     */
    writingMode?: 'horizontal' | 'vertical';
    /**
     * Optional entrance or emphasis animation.
     * @default 'none'
     */
    animate?: SpeechBubbleAnimation;
    /** Fill color inside the balloon. Default: '#ffffff' */
    backgroundColor?: string;
    /** Ink stroke / border color. Default: '#111111' */
    borderColor?: string;
    /** Border thickness in pixels. Default: 3 */
    borderWidth?: number;
    /** Dialogue text color. Default: '#111111' */
    textColor?: string;
    /** Adds a crisp manga drop shadow. Default: true */
    shadow?: boolean;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles for the outer wrapper */
    style?: React.CSSProperties;
}

const TAIL_CLASS: Record<Exclude<SpeechBubbleTailPosition, 'none'>, string> = {
    'bottom-left': styles.tailBottomLeft,
    'bottom-right': styles.tailBottomRight,
    'top-left': styles.tailTopLeft,
    'top-right': styles.tailTopRight,
    left: styles.tailLeft,
    right: styles.tailRight,
};

const TRAIL_CLASS: Record<Exclude<SpeechBubbleTailPosition, 'none'>, string> = {
    'bottom-left': styles.trailBottomLeft,
    'bottom-right': styles.trailBottomRight,
    'top-left': styles.trailTopLeft,
    'top-right': styles.trailTopRight,
    left: styles.trailLeft,
    right: styles.trailRight,
};

// Spiky 16-point manga shout burst path within 0..100 x 0..100
const SHOUT_POLYGON =
    '50,2 58,15 71,4 72,18 89,11 84,26 98,29 88,42 99,52 87,61 96,75 82,77 86,92 71,84 67,98 55,87 46,98 39,85 24,95 25,80 9,85 16,69 2,66 13,54 2,42 15,35 7,20 23,23 21,8 36,16 41,3';

// Fluffy cloud outline path within 0..100 x 0..100
const THOUGHT_PATH =
    'M 22 78 C 8 78 4 64 11 54 C 4 44 10 26 24 25 C 28 11 46 6 58 14 C 70 6 88 14 87 29 C 98 34 99 52 90 61 C 96 73 85 86 72 82 C 63 92 44 92 36 83 C 29 88 20 84 22 78 Z';

export const SpeechBubble: React.FC<SpeechBubbleProps> = ({
    children,
    variant = 'normal',
    tailPosition = 'bottom-left',
    writingMode = 'horizontal',
    animate = 'none',
    backgroundColor = '#ffffff',
    borderColor = '#111111',
    borderWidth = 3,
    textColor = '#111111',
    shadow = true,
    className = '',
    style,
}) => {
    const safeBorderWidth = sanitizeNonNegative(borderWidth, 3);
    const showPointedTail =
        (variant === 'normal' || variant === 'whisper') && tailPosition !== 'none';
    const showThoughtTrail = variant === 'thought' && tailPosition !== 'none';

    const animClass =
        animate === 'pop' ? styles.animatePop : animate === 'shake' ? styles.animateShake : '';

    const bubbleClasses = [
        styles.bubble,
        styles[variant],
        writingMode === 'vertical' ? styles.vertical : '',
        animClass,
    ]
        .filter(Boolean)
        .join(' ');

    const bubbleStyle: React.CSSProperties & Record<`--${string}`, string | number> = {
        backgroundColor,
        borderColor,
        borderWidth: `${safeBorderWidth}px`,
        color: textColor,
        '--bubble-border': borderColor,
        ...(shadow && variant !== 'shout' && variant !== 'thought'
            ? {
                  boxShadow:
                      variant === 'whisper'
                          ? '3px 3px 0 rgba(17, 17, 17, 0.16)'
                          : `4px 4px 0 ${borderColor}`,
              }
            : {}),
    };

    const svgShadowStyle = shadow ? { filter: `drop-shadow(3px 3px 0 ${borderColor})` } : undefined;

    return (
        <div
            className={className ? `${styles.wrapper} ${className}` : styles.wrapper}
            data-variant={variant}
            data-tail={tailPosition}
            data-writing-mode={writingMode}
            style={style}
        >
            <div className={bubbleClasses} style={bubbleStyle}>
                {variant === 'shout' && (
                    <svg
                        aria-hidden="true"
                        className={styles.shapeSvg}
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        style={svgShadowStyle}
                    >
                        <polygon
                            points={SHOUT_POLYGON}
                            fill={backgroundColor}
                            stroke={borderColor}
                            strokeWidth={safeBorderWidth}
                            vectorEffect="non-scaling-stroke"
                            strokeLinejoin="miter"
                        />
                    </svg>
                )}

                {variant === 'thought' && (
                    <svg
                        aria-hidden="true"
                        className={styles.shapeSvg}
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        style={svgShadowStyle}
                    >
                        <path
                            d={THOUGHT_PATH}
                            fill={backgroundColor}
                            stroke={borderColor}
                            strokeWidth={safeBorderWidth}
                            vectorEffect="non-scaling-stroke"
                            strokeLinejoin="round"
                        />
                    </svg>
                )}

                <span className={styles.content}>{children}</span>

                {showPointedTail && (
                    <svg
                        aria-hidden="true"
                        className={`${styles.tail} ${TAIL_CLASS[tailPosition]}`}
                        width="24"
                        height="20"
                        viewBox="0 0 24 20"
                    >
                        <path d="M 2 0 L 10 18 L 22 0 Z" fill={backgroundColor} />
                        <path
                            d="M 2 0 L 10 18 L 22 0"
                            fill="none"
                            stroke={borderColor}
                            strokeWidth={safeBorderWidth}
                            strokeDasharray={variant === 'whisper' ? '3 2.5' : undefined}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                )}

                {showThoughtTrail && (
                    <span
                        aria-hidden="true"
                        className={`${styles.thoughtTrail} ${TRAIL_CLASS[tailPosition]}`}
                    >
                        <span
                            className={styles.thoughtDot}
                            style={{
                                width: 12,
                                height: 12,
                                backgroundColor,
                                borderColor,
                                borderWidth: Math.max(2, safeBorderWidth - 1),
                            }}
                        />
                        <span
                            className={styles.thoughtDot}
                            style={{
                                width: 7,
                                height: 7,
                                backgroundColor,
                                borderColor,
                                borderWidth: Math.max(2, safeBorderWidth - 1),
                            }}
                        />
                    </span>
                )}
            </div>
        </div>
    );
};
