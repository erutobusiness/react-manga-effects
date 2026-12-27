import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { sanitizeNonNegative } from '../../utils/validation';
import {
    buildNormalBubbleParts,
    buildShoutBubblePath,
    buildThoughtBubble,
    computeClosedLoopDash,
    computePhaseLockedDash,
    type BubbleTailPosition,
    type NormalBubbleParts,
    type ThoughtDot,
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
     * - `'normal'`: classic oval speech balloon with a seamlessly fused crescent tail
     * - `'shout'`: sharp concave spiky explosion balloon ("uni-flash" manga shout)
     * - `'thought'`: circular-arc cloud balloon with cleanly spaced trailing thought bubbles
     * - `'whisper'`: phase-locked dashed-ink balloon whose tail stays anchored to the outline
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
export const SPEECH_BUBBLE_SVG_BLEED = 68;

type BubbleGeometry =
    | { kind: 'normal' | 'whisper'; parts: NormalBubbleParts; dots: ThoughtDot[] }
    | { kind: 'shout'; path: string; dots: ThoughtDot[] }
    | { kind: 'thought'; path: string; dots: ThoughtDot[] };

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

    const geometry = useMemo<BubbleGeometry | null>(() => {
        if (variant === 'narration') return null;
        if (variant === 'shout') {
            return {
                kind: 'shout',
                path: buildShoutBubblePath(box.width, box.height),
                dots: [],
            };
        }
        if (variant === 'thought') {
            const thought = buildThoughtBubble(box.width, box.height, tailPosition);
            return {
                kind: 'thought',
                path: thought.path,
                dots: thought.dots,
            };
        }
        return {
            kind: variant,
            parts: buildNormalBubbleParts(box.width, box.height, tailPosition, 20),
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

    const activeStrokeWidth = isWhisper ? Math.max(1.8, safeBorderWidth * 0.82) : safeBorderWidth;
    const shadowOffset = isWhisper ? 2.5 : 3;
    const dotShadowOffset = 1.8;
    const shadowFill = isWhisper ? 'rgba(17, 17, 17, 0.14)' : borderColor;
    const mainPathD =
        geometry === null ? '' : 'parts' in geometry ? geometry.parts.fillPath : geometry.path;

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
                            top: -SPEECH_BUBBLE_SVG_BLEED,
                            left: -SPEECH_BUBBLE_SVG_BLEED,
                            width: box.width + SPEECH_BUBBLE_SVG_BLEED * 2,
                            height: box.height + SPEECH_BUBBLE_SVG_BLEED * 2,
                        }}
                        viewBox={`${-SPEECH_BUBBLE_SVG_BLEED} ${-SPEECH_BUBBLE_SVG_BLEED} ${box.width + SPEECH_BUBBLE_SVG_BLEED * 2} ${box.height + SPEECH_BUBBLE_SVG_BLEED * 2}`}
                    >
                        {/* Unified hard manga offset shadow matching exact outer stroke contour */}
                        {shadow && (
                            <>
                                <g transform={`translate(${shadowOffset}, ${shadowOffset})`}>
                                    <path
                                        d={mainPathD}
                                        fill={shadowFill}
                                        stroke={shadowFill}
                                        strokeWidth={isWhisper ? 0 : activeStrokeWidth}
                                        strokeLinejoin={variant === 'shout' ? 'miter' : 'round'}
                                        strokeMiterlimit={20}
                                    />
                                </g>
                                {geometry.dots.length > 0 && (
                                    <g
                                        transform={`translate(${dotShadowOffset}, ${dotShadowOffset})`}
                                    >
                                        {geometry.dots.map((dot, idx) => (
                                            <circle
                                                key={`shadow-dot-${idx}`}
                                                cx={dot.cx}
                                                cy={dot.cy}
                                                r={dot.r + Math.max(1, (safeBorderWidth - 0.5) / 2)}
                                                fill={shadowFill}
                                            />
                                        ))}
                                    </g>
                                )}
                            </>
                        )}

                        {/* Main inked balloon */}
                        {geometry.kind === 'whisper' ? (
                            <>
                                <path d={geometry.parts.fillPath} fill={backgroundColor} />
                                <path
                                    d={geometry.parts.bodyArcPath}
                                    fill="none"
                                    stroke={borderColor}
                                    strokeWidth={activeStrokeWidth}
                                    strokeLinecap="round"
                                    pathLength={geometry.parts.bodyArcLength}
                                    strokeDasharray={
                                        geometry.parts.tailLeg1Path
                                            ? computePhaseLockedDash(
                                                  geometry.parts.bodyArcLength,
                                                  7,
                                                  4.5,
                                                  6,
                                              )
                                            : computeClosedLoopDash(
                                                  geometry.parts.bodyArcLength,
                                                  7,
                                                  4.5,
                                              )
                                    }
                                />
                                {geometry.parts.tailLeg1Path && geometry.parts.tailLeg2Path && (
                                    <>
                                        <path
                                            d={geometry.parts.tailLeg1Path}
                                            fill="none"
                                            stroke={borderColor}
                                            strokeWidth={activeStrokeWidth}
                                            strokeLinecap="round"
                                            pathLength={geometry.parts.tailLeg1Length}
                                            strokeDasharray={computePhaseLockedDash(
                                                geometry.parts.tailLeg1Length,
                                                7.5,
                                                4.5,
                                                2,
                                            )}
                                        />
                                        <path
                                            d={geometry.parts.tailLeg2Path}
                                            fill="none"
                                            stroke={borderColor}
                                            strokeWidth={activeStrokeWidth}
                                            strokeLinecap="round"
                                            pathLength={geometry.parts.tailLeg2Length}
                                            strokeDasharray={computePhaseLockedDash(
                                                geometry.parts.tailLeg2Length,
                                                7.5,
                                                4.5,
                                                2,
                                            )}
                                        />
                                    </>
                                )}
                            </>
                        ) : (
                            <path
                                d={mainPathD}
                                fill={backgroundColor}
                                stroke={borderColor}
                                strokeWidth={activeStrokeWidth}
                                strokeLinejoin={variant === 'shout' ? 'miter' : 'round'}
                                strokeMiterlimit={20}
                                strokeLinecap="round"
                            />
                        )}

                        {/* Thought trail bubbles with crisp ink outline */}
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
