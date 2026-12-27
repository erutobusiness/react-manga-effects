import React, { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { sanitizeNonNegative } from '../../utils/validation';
import {
    buildCheerfulBubble,
    buildCloudSpokenBubbleParts,
    buildFlashBubbleGeometry,
    buildHanddrawnBubbleParts,
    buildNormalBubbleParts,
    buildPolygonBubbleParts,
    buildRectBubbleParts,
    buildShoutBubblePath,
    buildThoughtBubble,
    buildThoughtDots,
    buildUnderlineBubble,
    buildWavyBubbleParts,
    computeClosedLoopDash,
    computePhaseLockedDash,
    type BubbleTailPosition,
    type BubbleTailStyle,
    type LineSegment,
    type NormalBubbleParts,
    type ResolvedTailStyle,
    type ThoughtDot,
} from './bubblePaths';
import styles from './SpeechBubble.module.css';

export type SpeechBubbleVariant =
    | 'normal'
    | 'rounded'
    | 'rect'
    | 'polygon'
    | 'cloud'
    | 'thought'
    | 'shout'
    | 'explosion'
    | 'flash'
    | 'whisper'
    | 'wavy'
    | 'handdrawn'
    | 'underline'
    | 'cheerful'
    | 'narration';

export type SpeechBubbleTailPosition = BubbleTailPosition;
export type SpeechBubbleTailStyle = BubbleTailStyle;
export type SpeechBubbleShadowStyle = 'solid' | 'hatched' | 'offset-fill';
export type SpeechBubbleAnimation = 'none' | 'pop' | 'shake';

export interface SpeechBubbleProps {
    /** Dialogue or narration text/content */
    children: React.ReactNode;
    /**
     * Visual style of the manga balloon covering classic Japanese manga and fukidesign.com styles.
     * - `'normal'`: classic oval speech balloon with slim curved tail
     * - `'rounded'`: soft rounded-rectangle speech balloon
     * - `'rect'`: crisp geometric rectangle dialogue balloon
     * - `'polygon'`: asymmetric faceted comic hexagon (pairs well with `tailStyle="lightning"`)
     * - `'cloud'`: fluffy cloud balloon with a spoken tail
     * - `'thought'`: fluffy cloud balloon with tucked 3-dot trail
     * - `'shout'`: clean balanced spiky jagged balloon
     * - `'explosion'`: intense alternating long/short punk burst balloon
     * - `'flash'`: dense radiating fine ink bristles ("gejigeji" inner shock / realization halo)
     * - `'whisper'`: phase-locked delicate dashed-ink balloon whose tail stays anchored to the outline
     * - `'wavy'`: trembling sinusoidal worry / eerie balloon with squiggly tail
     * - `'handdrawn'`: organic hand-inked subtly wobbly oval balloon
     * - `'underline'`: minimalist bottom underline with crisp V-notch
     * - `'cheerful'`: upbeat pop balloon accented with radiating joy ticks
     * - `'narration'`: double-bordered rectangular narration / monologue frame
     * @default 'normal'
     */
    variant?: SpeechBubbleVariant;
    /**
     * Tail or thought-trail attachment point. Ignored for `'narration'`, `'shout'`, `'explosion'`, and `'flash'`.
     * @default 'bottom-left'
     */
    tailPosition?: SpeechBubbleTailPosition;
    /**
     * Tail shape modifier (`'auto'` selects each variant's signature tail).
     * Combine `'slash'` (modern diagonal cut), `'lightning'` (electronic/radio zigzag),
     * `'straight'`, `'curved'`, `'wavy'`, `'dots'`, or `'none'` with any balloon silhouette.
     * @default 'auto'
     */
    tailStyle?: SpeechBubbleTailStyle;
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
    /**
     * Toggles the offset shadow layer. Defaults to `false` for crisp flat Japanese manga ink;
     * set to `true` for comic offset shadows (`solid`, `hatched`, or `offset-fill`).
     * @default false
     */
    shadow?: boolean;
    /**
     * Shadow rendering style when `shadow` is `true`.
     * - `'solid'`: hard crisp manga offset shadow
     * - `'hatched'`: diagonal pen-hatched 3D comic extrusion
     * - `'offset-fill'`: modern pop offset color block peeking behind a clean ink outline
     * @default 'solid'
     */
    shadowStyle?: SpeechBubbleShadowStyle;
    /**
     * Adds an inset secondary ink line on closed balloon variants for double-outline comic emphasis.
     * @default false
     */
    doubleBorder?: boolean;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles for the outer wrapper */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the outer wrapper */
    ref?: React.Ref<HTMLDivElement>;
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

// Generous bleed margin around the measured box so spikes, tails, rays, and thought dots never clip
export const SPEECH_BUBBLE_SVG_BLEED = 68;

const resolveTailStyle = (
    variant: SpeechBubbleVariant,
    tailStyle: SpeechBubbleTailStyle,
): ResolvedTailStyle => {
    if (tailStyle !== 'auto') return tailStyle;
    switch (variant) {
        case 'thought':
            return 'dots';
        case 'wavy':
            return 'wavy';
        case 'polygon':
            return 'straight';
        case 'shout':
        case 'explosion':
        case 'flash':
        case 'narration':
            return 'none';
        default:
            return 'curved';
    }
};

type BubbleGeometry =
    | {
          kind: 'parts';
          isWhisper: boolean;
          parts: NormalBubbleParts;
          dots: ThoughtDot[];
          accents: LineSegment[];
      }
    | { kind: 'shout' | 'explosion'; path: string; dots: ThoughtDot[] }
    | { kind: 'thought'; path: string; dots: ThoughtDot[] }
    | { kind: 'flash'; corePath: string; rays: LineSegment[] }
    | { kind: 'underline'; path: string; fillPath: string };

const isWhiteLike = (color: string): boolean => {
    const normalized = color.trim().toLowerCase();
    return (
        normalized === '#fff' ||
        normalized === '#ffffff' ||
        normalized === 'white' ||
        normalized === 'rgb(255, 255, 255)' ||
        normalized === 'var(--manga-paper, #ffffff)'
    );
};

export const SpeechBubble: React.FC<SpeechBubbleProps> = ({
    children,
    variant = 'normal',
    tailPosition = 'bottom-left',
    tailStyle = 'auto',
    writingMode = 'horizontal',
    animate = 'none',
    backgroundColor = 'var(--manga-paper, #ffffff)',
    borderColor = 'var(--manga-ink, #111111)',
    borderWidth = 3,
    textColor = 'var(--manga-ink, #111111)',
    shadow = false,
    shadowStyle = 'solid',
    doubleBorder = false,
    className = '',
    style,
    ref,
}) => {
    const uid = useId().replace(/:/g, '');
    const bubbleRef = useRef<HTMLDivElement>(null);
    const [box, setBox] = useState({ width: 180, height: 68 });

    const safeBorderWidth = sanitizeNonNegative(borderWidth, 3);
    const resolvedTail = resolveTailStyle(variant, tailStyle);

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

        if (variant === 'shout' || variant === 'explosion') {
            return {
                kind: variant,
                path: buildShoutBubblePath(
                    box.width,
                    box.height,
                    variant === 'explosion' ? 'explosion' : 'balanced',
                ),
                dots: [],
            };
        }

        if (variant === 'flash') {
            const flash = buildFlashBubbleGeometry(box.width, box.height);
            return { kind: 'flash', corePath: flash.corePath, rays: flash.rays };
        }

        if (variant === 'underline') {
            const ul = buildUnderlineBubble(box.width, box.height, tailPosition);
            return { kind: 'underline', path: ul.path, fillPath: ul.fillPath };
        }

        if (variant === 'thought') {
            if (resolvedTail === 'dots' || resolvedTail === 'none') {
                const thought = buildThoughtBubble(
                    box.width,
                    box.height,
                    resolvedTail === 'none' ? 'none' : tailPosition,
                );
                return { kind: 'thought', path: thought.path, dots: thought.dots };
            }
            const parts = buildCloudSpokenBubbleParts(
                box.width,
                box.height,
                tailPosition,
                resolvedTail,
            );
            return { kind: 'parts', isWhisper: false, parts, dots: [], accents: [] };
        }

        const dots =
            resolvedTail === 'dots' ? buildThoughtDots(box.width, box.height, tailPosition, 3) : [];
        const shapeTail: ResolvedTailStyle = resolvedTail === 'dots' ? 'none' : resolvedTail;

        if (variant === 'rounded') {
            const r = Math.min(18, box.height * 0.34);
            return {
                kind: 'parts',
                isWhisper: false,
                parts: buildRectBubbleParts(box.width, box.height, r, tailPosition, shapeTail),
                dots,
                accents: [],
            };
        }

        if (variant === 'rect') {
            return {
                kind: 'parts',
                isWhisper: false,
                parts: buildRectBubbleParts(box.width, box.height, 2, tailPosition, shapeTail),
                dots,
                accents: [],
            };
        }

        if (variant === 'polygon') {
            return {
                kind: 'parts',
                isWhisper: false,
                parts: buildPolygonBubbleParts(box.width, box.height, tailPosition, shapeTail),
                dots,
                accents: [],
            };
        }

        if (variant === 'cloud') {
            return {
                kind: 'parts',
                isWhisper: false,
                parts: buildCloudSpokenBubbleParts(box.width, box.height, tailPosition, shapeTail),
                dots,
                accents: [],
            };
        }

        if (variant === 'wavy') {
            return {
                kind: 'parts',
                isWhisper: false,
                parts: buildWavyBubbleParts(box.width, box.height, tailPosition, shapeTail),
                dots,
                accents: [],
            };
        }

        if (variant === 'handdrawn') {
            return {
                kind: 'parts',
                isWhisper: false,
                parts: buildHanddrawnBubbleParts(box.width, box.height, tailPosition, shapeTail),
                dots,
                accents: [],
            };
        }

        if (variant === 'cheerful') {
            const cheerful = buildCheerfulBubble(box.width, box.height, tailPosition, shapeTail);
            return {
                kind: 'parts',
                isWhisper: false,
                parts: cheerful.parts,
                dots,
                accents: cheerful.accents,
            };
        }

        return {
            kind: 'parts',
            isWhisper: variant === 'whisper',
            parts: buildNormalBubbleParts(
                box.width,
                box.height,
                tailPosition,
                undefined,
                shapeTail,
            ),
            dots,
            accents: [],
        };
    }, [variant, box.width, box.height, tailPosition, resolvedTail]);

    const animClass =
        animate === 'pop' ? styles.animatePop : animate === 'shake' ? styles.animateShake : '';

    const variantPaddingClass = styles[variant] ?? styles.normal;
    const bubbleClasses = [
        styles.bubble,
        variantPaddingClass,
        writingMode === 'vertical' ? styles.vertical : '',
        animClass,
    ]
        .filter(Boolean)
        .join(' ');

    const isNarration = variant === 'narration';
    const isWhisper = variant === 'whisper';
    const isOffsetFill = shadow && shadowStyle === 'offset-fill';
    const isHatched = shadow && shadowStyle === 'hatched';
    const offsetTintColor = isWhiteLike(backgroundColor) ? '#fde047' : backgroundColor;

    const narrationShadow = !shadow
        ? undefined
        : shadowStyle === 'offset-fill'
          ? `5px 5px 0 ${offsetTintColor}`
          : shadowStyle === 'hatched'
            ? `5px 5px 0 rgba(17, 17, 17, 0.35)`
            : `4px 4px 0 ${borderColor}`;

    const bubbleStyle: React.CSSProperties & Record<`--${string}`, string | number> = {
        color: textColor,
        '--bubble-border': borderColor,
        ...(isNarration
            ? {
                  backgroundColor: isOffsetFill ? 'transparent' : backgroundColor,
                  borderColor,
                  borderWidth: `${safeBorderWidth}px`,
                  ...(narrationShadow ? { boxShadow: narrationShadow } : {}),
              }
            : {}),
    };

    const activeStrokeWidth = isWhisper ? Math.max(1.8, safeBorderWidth * 0.8) : safeBorderWidth;
    const isSpiky = variant === 'shout' || variant === 'explosion';
    const isSharpJoin =
        isSpiky || variant === 'rect' || variant === 'polygon' || resolvedTail === 'lightning';
    const shadowOffset = isHatched ? 5 : isOffsetFill ? 4.5 : isWhisper ? 2.5 : 3;
    const dotShadowOffset = 1.6;
    const solidShadowFill = isWhisper ? 'rgba(17, 17, 17, 0.14)' : borderColor;
    const hatchPatternId = `bubble-hatch-${uid}`;

    const mainPathD =
        geometry === null
            ? ''
            : geometry.kind === 'parts'
              ? geometry.parts.fillPath
              : geometry.kind === 'flash'
                ? geometry.corePath
                : geometry.kind === 'underline'
                  ? geometry.fillPath
                  : geometry.path;

    const doubleBorderPathD =
        geometry === null
            ? ''
            : geometry.kind === 'parts'
              ? geometry.parts.bodyClosedPath
              : mainPathD;

    const geometryDots =
        geometry && (geometry.kind === 'parts' || geometry.kind === 'thought') ? geometry.dots : [];

    return (
        <div
            ref={ref}
            className={className ? `${styles.wrapper} ${className}` : styles.wrapper}
            data-variant={variant}
            data-tail={tailPosition}
            data-tail-style={resolvedTail}
            data-shadow={shadow ? shadowStyle : 'none'}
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
                        {isHatched && (
                            <defs>
                                <pattern
                                    id={hatchPatternId}
                                    width="6"
                                    height="6"
                                    patternUnits="userSpaceOnUse"
                                    patternTransform="rotate(45)"
                                >
                                    <rect width="6" height="6" fill="#ffffff" />
                                    <line
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="6"
                                        stroke={borderColor}
                                        strokeWidth="2.4"
                                    />
                                </pattern>
                            </defs>
                        )}

                        {/* Offset shadow / hatched extrusion / modern offset-fill layer */}
                        {shadow && geometry.kind !== 'flash' && geometry.kind !== 'underline' && (
                            <>
                                <g transform={`translate(${shadowOffset}, ${shadowOffset})`}>
                                    <path
                                        d={mainPathD}
                                        fill={
                                            isOffsetFill
                                                ? offsetTintColor
                                                : isHatched
                                                  ? `url(#${hatchPatternId})`
                                                  : solidShadowFill
                                        }
                                        stroke={
                                            isOffsetFill
                                                ? 'none'
                                                : isHatched
                                                  ? borderColor
                                                  : isWhisper
                                                    ? 'none'
                                                    : solidShadowFill
                                        }
                                        strokeWidth={
                                            isOffsetFill
                                                ? 0
                                                : isHatched
                                                  ? Math.max(1.5, activeStrokeWidth * 0.75)
                                                  : isWhisper
                                                    ? 0
                                                    : activeStrokeWidth
                                        }
                                        strokeLinejoin={isSharpJoin ? 'miter' : 'round'}
                                        strokeMiterlimit={20}
                                    />
                                </g>
                                {geometryDots.length > 0 && (
                                    <g
                                        transform={`translate(${dotShadowOffset}, ${dotShadowOffset})`}
                                    >
                                        {geometryDots.map((dot, idx) => (
                                            <circle
                                                key={`shadow-dot-${idx}`}
                                                cx={dot.cx}
                                                cy={dot.cy}
                                                r={
                                                    dot.r +
                                                    (isOffsetFill
                                                        ? 0
                                                        : Math.max(
                                                              0.8,
                                                              (safeBorderWidth - 0.8) / 2,
                                                          ))
                                                }
                                                fill={
                                                    isOffsetFill ? offsetTintColor : solidShadowFill
                                                }
                                            />
                                        ))}
                                    </g>
                                )}
                            </>
                        )}

                        {/* Main inked balloon rendering */}
                        {geometry.kind === 'flash' ? (
                            <>
                                <path d={geometry.corePath} fill={backgroundColor} />
                                <g stroke={borderColor} strokeLinecap="round">
                                    {geometry.rays.map((ray, idx) => (
                                        <line
                                            key={`ray-${idx}`}
                                            x1={ray.x1}
                                            y1={ray.y1}
                                            x2={ray.x2}
                                            y2={ray.y2}
                                            strokeWidth={ray.width ?? 1.1}
                                        />
                                    ))}
                                </g>
                            </>
                        ) : geometry.kind === 'underline' ? (
                            <>
                                {!isWhiteLike(backgroundColor) && (
                                    <path d={geometry.fillPath} fill={backgroundColor} />
                                )}
                                <path
                                    d={geometry.path}
                                    fill="none"
                                    stroke={borderColor}
                                    strokeWidth={activeStrokeWidth}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </>
                        ) : geometry.kind === 'parts' && geometry.isWhisper ? (
                            <>
                                <path
                                    d={geometry.parts.fillPath}
                                    fill={isOffsetFill ? 'none' : backgroundColor}
                                />
                                <path
                                    d={geometry.parts.bodyArcPath}
                                    fill="none"
                                    stroke={borderColor}
                                    strokeWidth={activeStrokeWidth}
                                    strokeLinecap="round"
                                    pathLength={geometry.parts.bodyArcLength}
                                    strokeDasharray={
                                        geometry.parts.tailLeg1Path || geometry.parts.slashLine
                                            ? computePhaseLockedDash(
                                                  geometry.parts.bodyArcLength,
                                                  6.5,
                                                  4.2,
                                                  6,
                                              )
                                            : computeClosedLoopDash(
                                                  geometry.parts.bodyArcLength,
                                                  6.5,
                                                  4.2,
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
                                                6.2,
                                                3.4,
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
                                                6.2,
                                                3.4,
                                                2,
                                            )}
                                        />
                                    </>
                                )}
                                {geometry.parts.slashLine && (
                                    <line
                                        x1={geometry.parts.slashLine.x1}
                                        y1={geometry.parts.slashLine.y1}
                                        x2={geometry.parts.slashLine.x2}
                                        y2={geometry.parts.slashLine.y2}
                                        stroke={borderColor}
                                        strokeWidth={activeStrokeWidth}
                                        strokeLinecap="round"
                                    />
                                )}
                            </>
                        ) : geometry.kind === 'parts' && geometry.parts.slashLine ? (
                            <>
                                <path
                                    d={geometry.parts.fillPath}
                                    fill={isOffsetFill ? 'none' : backgroundColor}
                                />
                                <path
                                    d={geometry.parts.bodyArcPath}
                                    fill="none"
                                    stroke={borderColor}
                                    strokeWidth={activeStrokeWidth}
                                    strokeLinejoin={isSharpJoin ? 'miter' : 'round'}
                                    strokeMiterlimit={20}
                                    strokeLinecap="round"
                                />
                                <line
                                    x1={geometry.parts.slashLine.x1}
                                    y1={geometry.parts.slashLine.y1}
                                    x2={geometry.parts.slashLine.x2}
                                    y2={geometry.parts.slashLine.y2}
                                    stroke={borderColor}
                                    strokeWidth={activeStrokeWidth}
                                    strokeLinecap="round"
                                />
                            </>
                        ) : (
                            <path
                                d={mainPathD}
                                fill={isOffsetFill ? 'none' : backgroundColor}
                                stroke={borderColor}
                                strokeWidth={activeStrokeWidth}
                                strokeLinejoin={isSharpJoin ? 'miter' : 'round'}
                                strokeMiterlimit={20}
                                strokeLinecap="round"
                            />
                        )}

                        {/* Optional inset double-border emphasis line (clean closed body without duplicated tail) */}
                        {doubleBorder &&
                            geometry.kind !== 'flash' &&
                            geometry.kind !== 'underline' && (
                                <g
                                    transform={`translate(${box.width / 2}, ${box.height / 2}) scale(${Math.max(0.84, (box.width - 12) / Math.max(1, box.width))}, ${Math.max(0.76, (box.height - 10) / Math.max(1, box.height))}) translate(${-box.width / 2}, ${-box.height / 2})`}
                                >
                                    <path
                                        d={doubleBorderPathD}
                                        fill="none"
                                        stroke={borderColor}
                                        strokeWidth={Math.max(1.2, activeStrokeWidth * 0.5)}
                                        strokeLinejoin={isSharpJoin ? 'miter' : 'round'}
                                        strokeMiterlimit={20}
                                    />
                                </g>
                            )}

                        {/* Cheerful accent rays */}
                        {geometry.kind === 'parts' && geometry.accents.length > 0 && (
                            <g
                                stroke={borderColor}
                                strokeWidth={Math.max(2, activeStrokeWidth * 0.85)}
                                strokeLinecap="round"
                            >
                                {geometry.accents.map((ray, idx) => (
                                    <line
                                        key={`accent-${idx}`}
                                        x1={ray.x1}
                                        y1={ray.y1}
                                        x2={ray.x2}
                                        y2={ray.y2}
                                    />
                                ))}
                            </g>
                        )}

                        {/* Thought trail bubbles with crisp ink outline */}
                        {geometryDots.map((dot, idx) => (
                            <circle
                                key={`dot-${idx}`}
                                cx={dot.cx}
                                cy={dot.cy}
                                r={dot.r}
                                fill={isOffsetFill ? 'none' : backgroundColor}
                                stroke={borderColor}
                                strokeWidth={Math.max(1.8, safeBorderWidth - 0.6)}
                            />
                        ))}
                    </svg>
                )}

                <span className={styles.content}>{children}</span>
            </div>
        </div>
    );
};
