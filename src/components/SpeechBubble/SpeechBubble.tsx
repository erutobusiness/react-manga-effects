import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { sanitizeNonNegative } from '../../utils/validation';
import {
    buildNormalBubblePath,
    buildShoutBubblePath,
    buildThoughtBubble,
    type BubbleTailPosition,
} from './bubblePaths';
import styles from './SpeechBubble.module.css';

export type SpeechBubbleVariant = 'normal' | 'shout' | 'thought' | 'whisper' | 'narration';
export type SpeechBubbleTailPosition = BubbleTailPosition;
export type SpeechBubbleAnimation = 'none' | 'pop' | 'shake';

export interface SpeechBubbleProps {
    /** Dialogue or narration text/content */
    children: React.ReactNode;
    /**
     * Visual style of the manga balloon.
     * - `'normal'`: classic oval speech balloon with a seamlessly fused curved tail
     * - `'shout'`: sharp concave spiky explosion balloon ("uni-flash" manga shout)
     * - `'thought'`: circular-arc cloud balloon with curved trailing thought bubbles
     * - `'whisper'`: continuous dashed-ink balloon with soft shadow
     * - `'narration'`: double-bordered rectangular narration / monologue box
     * @default 'normal'
     */
    variant?: SpeechBubbleVariant;
    /**
     * Tail or thought-trail attachment point. Ignored for `'narration'` and `'shout'`.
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
    /** Adds a crisp manga offset drop shadow. Default: true */
    shadow?: boolean;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles for the outer wrapper */
    style?: React.CSSProperties;
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

// Generous bleed margin around the measured box so spikes, tails, and thought dots never clip
const SVG_BLEED = 44;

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
    const bubbleRef = useRef<HTMLDivElement>(null);
    const [box, setBox] = useState({ width: 180, height: 68 });

    const safeBorderWidth = sanitizeNonNegative(borderWidth, 3);

    useIsomorphicLayoutEffect(() => {
        const el = bubbleRef.current;
        if (!el || variant === 'narration') return;

        const measure = () => {
            const w = el.offsetWidth;
            const h = el.offsetHeight;
            if (w > 0 && h > 0) {
                setBox((prev) =>
                    prev.width === w && prev.height === h ? prev : { width: w, height: h },
                );
            }
        };

        measure();
        if (typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        return () => observer.disconnect();
    }, [variant, writingMode, children]);

    const geometry = useMemo(() => {
        if (variant === 'narration') return null;
        if (variant === 'shout') {
            return {
                path: buildShoutBubblePath(box.width, box.height),
                dots: [],
            };
        }
        if (variant === 'thought') {
            return buildThoughtBubble(box.width, box.height, tailPosition);
        }
        return {
            path: buildNormalBubblePath(box.width, box.height, tailPosition, 20),
            dots: [],
        };
    }, [variant, box.width, box.height, tailPosition]);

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

    const isNarration = variant === 'narration';
    const isWhisper = variant === 'whisper';

    const bubbleStyle: React.CSSProperties & Record<`--${string}`, string | number> = {
        color: textColor,
        '--bubble-border': borderColor,
        ...(isNarration
            ? {
                  backgroundColor,
                  borderColor,
                  borderWidth: `${safeBorderWidth}px`,
                  ...(shadow ? { boxShadow: `4px 4px 0 ${borderColor}` } : {}),
              }
            : {}),
    };

    const shadowOffset = isWhisper ? 3 : 4;
    const shadowFill = isWhisper ? 'rgba(17, 17, 17, 0.16)' : borderColor;

    return (
        <div
            className={className ? `${styles.wrapper} ${className}` : styles.wrapper}
            data-variant={variant}
            data-tail={tailPosition}
            data-writing-mode={writingMode}
            style={style}
        >
            <div ref={bubbleRef} className={bubbleClasses} style={bubbleStyle}>
                {geometry && (
                    <svg
                        aria-hidden="true"
                        className={styles.svgLayer}
                        style={{
                            top: -SVG_BLEED,
                            left: -SVG_BLEED,
                            width: box.width + SVG_BLEED * 2,
                            height: box.height + SVG_BLEED * 2,
                        }}
                        viewBox={`${-SVG_BLEED} ${-SVG_BLEED} ${box.width + SVG_BLEED * 2} ${box.height + SVG_BLEED * 2}`}
                    >
                        {/* Unified hard manga offset shadow (body + fused tail as one crisp contour) */}
                        {shadow && (
                            <g transform={`translate(${shadowOffset}, ${shadowOffset})`}>
                                <path d={geometry.path} fill={shadowFill} />
                                {geometry.dots.map((dot, idx) => (
                                    <circle
                                        key={`shadow-dot-${idx}`}
                                        cx={dot.cx}
                                        cy={dot.cy}
                                        r={dot.r}
                                        fill={shadowFill}
                                    />
                                ))}
                            </g>
                        )}

                        {/* Main inked balloon */}
                        <path
                            d={geometry.path}
                            fill={backgroundColor}
                            stroke={borderColor}
                            strokeWidth={safeBorderWidth}
                            strokeLinejoin={variant === 'shout' ? 'miter' : 'round'}
                            strokeMiterlimit={6}
                            strokeLinecap="round"
                            strokeDasharray={isWhisper ? '6 4' : undefined}
                        />

                        {/* Thought trail bubbles with crisp ink outline & top highlight */}
                        {geometry.dots.map((dot, idx) => (
                            <circle
                                key={`dot-${idx}`}
                                cx={dot.cx}
                                cy={dot.cy}
                                r={dot.r}
                                fill={backgroundColor}
                                stroke={borderColor}
                                strokeWidth={Math.max(2, safeBorderWidth - 0.5)}
                            />
                        ))}
                    </svg>
                )}

                <span className={styles.content}>{children}</span>
            </div>
        </div>
    );
};
