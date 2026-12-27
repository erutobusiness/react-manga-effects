import React, { useRef, useEffect, useCallback, useContext, useState } from 'react';
import { assignRef, MangaThemeContext, resolveCssColor } from '../../utils/theme';
import { clamp, sanitizePositive, sanitizeRange } from '../../utils/validation';
import { useAnimationLoop } from '../SpeedLines/hooks/useAnimationLoop';

export type LinearSpeedDirection = 'horizontal' | 'vertical';

export interface LinearSpeedLinesProps {
    /**
     * Primary flow axis when `angle` is not explicitly specified.
     * @default 'horizontal'
     */
    direction?: LinearSpeedDirection;
    /**
     * Optional custom angle in degrees (overrides `direction`).
     * `0` flows left-to-right, `90` flows top-to-bottom.
     */
    angle?: number;
    /**
     * Number of parallel speed lines to render.
     * @default 50
     */
    lineCount?: number;
    /**
     * Line color (CSS color string).
     * @default 'rgba(0, 0, 0, 0.65)'
     */
    color?: string;
    /**
     * Minimum line length as percentage of travel span (0-100).
     * @default 20
     */
    minLength?: number;
    /**
     * Maximum line length as percentage of travel span (0-100).
     * @default 65
     */
    maxLength?: number;
    /**
     * Animation speed multiplier.
     * @default 1
     */
    speed?: number;
    /**
     * Whether lines stream continuously or stay frozen for a static manga panel.
     * @default true
     */
    animated?: boolean;
    /**
     * Reverses the flow direction.
     * @default false
     */
    reverse?: boolean;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles for the container */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the container element */
    ref?: React.Ref<HTMLDivElement>;
}

interface LinearStreak {
    /** Initial normalized position along the travel axis [0, 1] */
    initialProgress: number;
    /** Normalized position perpendicular to travel [0, 1] */
    lane: number;
    /** Normalized length fraction [0, 1] */
    length: number;
    /** Stroke thickness in px */
    thickness: number;
    /** Relative velocity multiplier */
    velocity: number;
    /** Individual alpha multiplier */
    opacity: number;
}

const createStreaks = (count: number, minLength: number, maxLength: number): LinearStreak[] =>
    Array.from({ length: count }, (_, idx) => {
        // Spread lanes evenly with small jitter so lines never clump awkwardly
        const baseLane = (idx + 0.5) / Math.max(1, count);
        const jitter = (Math.random() - 0.5) * (0.9 / Math.max(1, count));
        return {
            initialProgress: Math.random() * 1.4,
            lane: Math.min(1, Math.max(0, baseLane + jitter)),
            length: (minLength + Math.random() * (maxLength - minLength)) / 100,
            thickness: 1 + Math.random() * 4.5,
            velocity: 0.7 + Math.random() * 0.8,
            opacity: 0.45 + Math.random() * 0.55,
        };
    });

export const LinearSpeedLines: React.FC<LinearSpeedLinesProps> = ({
    direction = 'horizontal',
    angle,
    lineCount = 50,
    color = 'var(--manga-ink, rgba(0, 0, 0, 0.65))',
    minLength = 20,
    maxLength = 65,
    speed = 1,
    animated = true,
    reverse = false,
    className = '',
    style,
    ref,
}) => {
    const themeKey = useContext(MangaThemeContext);
    const safeLineCount = Math.round(clamp(lineCount, 0, 600, 50));
    const [safeMinLength, safeMaxLength] = sanitizeRange(minLength, maxLength, 1, 100, 20, 65);
    const safeSpeed = sanitizePositive(speed, 0.05, 1);
    const resolvedAngle =
        angle !== undefined && Number.isFinite(angle) ? angle : direction === 'vertical' ? 90 : 0;

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const setContainerRef = useCallback(
        (node: HTMLDivElement | null) => {
            containerRef.current = node;
            assignRef(ref, node);
        },
        [ref],
    );
    const streaksRef = useRef<LinearStreak[]>([]);
    const elapsedRef = useRef<number>(0);
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

    useEffect(() => {
        streaksRef.current =
            safeLineCount > 0 ? createStreaks(safeLineCount, safeMinLength, safeMaxLength) : [];
    }, [safeLineCount, safeMinLength, safeMaxLength]);

    const handleResize = useCallback(() => {
        if (!containerRef.current || !canvasRef.current) return;
        const { clientWidth, clientHeight } = containerRef.current;
        const dpr = window.devicePixelRatio || 1;

        if (
            canvasRef.current.width !== clientWidth * dpr ||
            canvasRef.current.height !== clientHeight * dpr
        ) {
            canvasRef.current.width = clientWidth * dpr;
            canvasRef.current.height = clientHeight * dpr;
            canvasRef.current.style.width = `${clientWidth}px`;
            canvasRef.current.style.height = `${clientHeight}px`;

            const ctx = canvasRef.current.getContext('2d');
            if (ctx) {
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            }
            setDimensions({ width: clientWidth, height: clientHeight });
        }
    }, []);

    useEffect(() => {
        handleResize();
        if (typeof ResizeObserver === 'undefined') {
            window.addEventListener('resize', handleResize);
            return () => window.removeEventListener('resize', handleResize);
        }
        const observer = new ResizeObserver(handleResize);
        if (containerRef.current) {
            observer.observe(containerRef.current);
        }
        return () => observer.disconnect();
    }, [handleResize]);

    const draw = useCallback(
        (deltaTime: number) => {
            const canvas = canvasRef.current;
            const container = containerRef.current;
            if (!canvas || !container || dimensions.width === 0 || dimensions.height === 0) return;

            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            const width = container.clientWidth;
            const height = container.clientHeight;
            const dpr = window.devicePixelRatio || 1;

            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.restore();

            const rad = (resolvedAngle * Math.PI) / 180;
            const absCos = Math.abs(Math.cos(rad));
            const absSin = Math.abs(Math.sin(rad));
            // Exact bounding projection along travel and lane axes so lineCount stays dense at any aspect ratio
            const travelSpan = (width * absCos + height * absSin) * 1.1;
            const laneSpan = width * absSin + height * absCos;
            const dirSign = reverse ? -1 : 1;
            // Seconds elapsed, clamped to avoid big jumps after tab switch
            const dtSec = Math.min(0.1, Math.max(0, deltaTime / 1000));

            ctx.save();
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.translate(width / 2, height / 2);
            ctx.rotate(rad);
            ctx.fillStyle = resolveCssColor(color, container, 'rgba(0, 0, 0, 0.65)');

            const halfTravel = travelSpan / 2;
            const halfLane = laneSpan / 2;
            if (animated && dtSec > 0) {
                elapsedRef.current += dtSec * safeSpeed * 1.8;
            }
            const travel = elapsedRef.current;

            for (const streak of streaksRef.current) {
                const rawProgress = streak.initialProgress + dirSign * streak.velocity * travel;
                const wrapped = (((rawProgress % 1.4) + 1.4) % 1.4) - 0.2;

                const lineLen = streak.length * travelSpan;
                const centerX = -halfTravel + wrapped * travelSpan;
                const y = -halfLane + streak.lane * laneSpan;
                const halfLen = lineLen / 2;
                const halfThick = streak.thickness / 2;

                // Tapered diamond-needle shape for authentic manga speed streaks
                ctx.globalAlpha = streak.opacity;
                ctx.beginPath();
                ctx.moveTo(centerX - halfLen, y);
                ctx.lineTo(centerX, y - halfThick);
                ctx.lineTo(centerX + halfLen, y);
                ctx.lineTo(centerX, y + halfThick);
                ctx.closePath();
                ctx.fill();
            }

            ctx.globalAlpha = 1;
            ctx.restore();
        },
        [animated, color, dimensions, resolvedAngle, reverse, safeSpeed],
    );

    useAnimationLoop(draw, animated);

    // Always paint the initial frame immediately so animated mode never flashes blank
    useEffect(() => {
        draw(0);
    }, [draw, animated, safeLineCount, safeMinLength, safeMaxLength, themeKey]);

    return (
        <div
            ref={setContainerRef}
            className={
                className
                    ? `linear-speed-lines-container ${className}`
                    : 'linear-speed-lines-container'
            }
            data-direction={direction}
            aria-hidden="true"
            style={{
                width: '100%',
                height: '100%',
                position: 'relative',
                overflow: 'hidden',
                pointerEvents: 'none',
                ...style,
            }}
        >
            <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
        </div>
    );
};
