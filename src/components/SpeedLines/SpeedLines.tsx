import React, { useRef, useEffect, useCallback, useContext } from 'react';
import { SpeedLinesProps, Point } from '../../types';
import { assignRef, MangaThemeContext, resolveCssColor } from '../../utils/theme';
import { clamp, sanitizePoint, sanitizePositive, sanitizeRange } from '../../utils/validation';
import { useAnimationLoop } from './hooks/useAnimationLoop';
import { generateLines, drawLine } from './utils/lineGenerator';
import { Line } from './types';

export const SpeedLines: React.FC<SpeedLinesProps> = ({
    center = { x: 50, y: 50 },
    lineCount = 60,
    color = 'var(--manga-ink, rgba(0, 0, 0, 0.6))',
    accentColors,
    minLength = 30,
    maxLength = 60,
    innerRadius = 0,
    animated = false,
    animationSpeed = 1,
    className = '',
    style,
    ref,
}) => {
    const themeKey = useContext(MangaThemeContext);
    const accentKey = accentColors?.join('|') ?? '';
    const safeCenter = sanitizePoint(center);
    const safeLineCount = Math.round(clamp(lineCount, 0, 1000, 60));
    const [safeMinLength, safeMaxLength] = sanitizeRange(minLength, maxLength, 0, 100, 30, 60);
    const safeInnerRadius = clamp(innerRadius, 0, 100, 0);
    const safeAnimationSpeed = sanitizePositive(animationSpeed, 0.05, 1);

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const setContainerRef = useCallback(
        (node: HTMLDivElement | null) => {
            containerRef.current = node;
            assignRef(ref, node);
        },
        [ref],
    );
    // Store multiple frames of lines for chaotic animation
    const framesRef = useRef<Line[][]>([]);
    const currentFrameRef = useRef<number>(0);
    const centerRef = useRef<Point>(safeCenter);
    const timeRef = useRef<number>(0);
    const lastFrameTimeRef = useRef<number>(0);

    const [dimensions, setDimensions] = React.useState({ width: 0, height: 0 });

    // Update center ref.
    // Depends on the coordinates, not the object: callers usually pass an inline
    // literal, so depending on `center` itself would re-run this every render.
    const { x: centerX, y: centerY } = safeCenter;
    useEffect(() => {
        centerRef.current = { x: centerX, y: centerY };
    }, [centerX, centerY]);

    // Generate frames when config changes
    useEffect(() => {
        if (safeLineCount === 0) {
            framesRef.current = [[]];
            currentFrameRef.current = 0;
            return;
        }
        // Generate 3 sets of lines for chaotic swapping
        const framesToGenerate = animated ? 3 : 1;
        const accents = accentKey ? accentKey.split('|') : undefined;
        framesRef.current = Array.from({ length: framesToGenerate }, () =>
            generateLines({
                lineCount: safeLineCount,
                minLength: safeMinLength,
                maxLength: safeMaxLength,
                accentColors: accents,
            }),
        );
        currentFrameRef.current = 0;
    }, [safeLineCount, safeMinLength, safeMaxLength, animated, accentKey]);

    // Handle Resize
    const handleResize = useCallback(() => {
        if (containerRef.current && canvasRef.current) {
            const { clientWidth, clientHeight } = containerRef.current;
            const dpr = window.devicePixelRatio || 1;

            // Only update if dimensions actually changed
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
        }
    }, []);

    useEffect(() => {
        handleResize();

        // ResizeObserver is missing in jsdom, so constructing it unguarded made
        // this component throw inside any consumer's test suite. Fall back to a
        // window resize listener, which covers the common case of the container
        // tracking the viewport.
        if (typeof ResizeObserver === 'undefined') {
            window.addEventListener('resize', handleResize);
            return () => window.removeEventListener('resize', handleResize);
        }

        const resizeObserver = new ResizeObserver(handleResize);
        if (containerRef.current) {
            resizeObserver.observe(containerRef.current);
        }
        return () => resizeObserver.disconnect();
    }, [handleResize]);

    // Draw Frame
    const draw = useCallback(
        (deltaTime: number) => {
            const canvas = canvasRef.current;
            const container = containerRef.current;
            if (!canvas || !container || dimensions.width === 0 || dimensions.height === 0) return;

            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            // Reset transform before clearing
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.restore();

            const width = container.clientWidth;
            const height = container.clientHeight;

            const absCenter = {
                x: (centerRef.current.x / 100) * width,
                y: (centerRef.current.y / 100) * height,
            };

            const maxDistX = Math.max(absCenter.x, width - absCenter.x);
            const maxDistY = Math.max(absCenter.y, height - absCenter.y);
            const maxRadius = Math.hypot(maxDistX, maxDistY);

            if (animated && framesRef.current.length > 0) {
                timeRef.current += deltaTime;

                // Swap frames every ~80ms / animationSpeed
                const frameInterval = 80 / safeAnimationSpeed;

                if (timeRef.current - lastFrameTimeRef.current > frameInterval) {
                    currentFrameRef.current =
                        (currentFrameRef.current + 1) % framesRef.current.length;
                    lastFrameTimeRef.current = timeRef.current;
                }
            }

            const currentLines = framesRef.current[currentFrameRef.current] || [];
            const resolvedColor = resolveCssColor(color, container, 'rgba(0, 0, 0, 0.6)');

            currentLines.forEach((line) => {
                drawLine(
                    ctx,
                    line,
                    absCenter,
                    maxRadius,
                    safeInnerRadius,
                    resolvedColor,
                    width,
                    height,
                );
            });
        },
        [color, safeInnerRadius, animated, safeAnimationSpeed, dimensions],
    );

    useAnimationLoop(draw, animated);

    // Always draw immediately on mount, resize, or config changes so animated mode never flashes blank
    useEffect(() => {
        draw(0);
    }, [
        draw,
        animated,
        safeLineCount,
        safeMinLength,
        safeMaxLength,
        safeInnerRadius,
        color,
        dimensions,
        centerX,
        centerY,
        themeKey,
    ]);

    return (
        <div
            ref={setContainerRef}
            className={className ? `speed-lines-container ${className}` : 'speed-lines-container'}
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
