import { useCallback, useEffect, useRef } from 'react';
import { resolveCssColor } from '../utils/theme';
import { clamp } from '../utils/validation';

export type MangaBurstPreset = 'impact' | 'sparkle' | 'slash' | 'shock';

export interface MangaBurstOptions {
    /**
     * Visual burst style:
     * - `'impact'`: spiky manga starburst wedges + ink puffs
     * - `'sparkle'`: scattering 4-point manga stars + glints
     * - `'slash'`: crisp diagonal katana crescent flash + sparks
     * - `'shock'`: sharp radial lightning spikes
     * @default 'impact'
     */
    preset?: MangaBurstPreset;
    /** Viewport X coordinate in pixels (defaults to `element` center or viewport center) */
    x?: number;
    /** Viewport Y coordinate in pixels (defaults to `element` center or viewport center) */
    y?: number;
    /** Optional target element whose viewport center is used when `x`/`y` are omitted */
    element?: Element | null;
    /** Optional comic sound effect text rendered crisp above the burst (e.g. "ドン!!", "キラッ!") */
    sfx?: string;
    /** Primary ink color (supports CSS variables like `var(--manga-ink, #111111)`) */
    color?: string;
    /** Accent fill/glow color (supports CSS variables like `var(--manga-accent, #facc15)`) */
    accentColor?: string;
    /** Number of rays or particles (6-40). Default: 14 */
    count?: number;
    /** Duration in milliseconds (220-1600). Default: 540 */
    duration?: number;
    /** Skips canvas particle bursts when `prefers-reduced-motion: reduce` is active. Default: true */
    respectReducedMotion?: boolean;
}

export interface UseMangaBurstResult {
    /** Fires a one-shot manga burst onto a pointer-events-none overlay canvas */
    burst: (options?: MangaBurstOptions) => void;
    /** Immediately clears any active bursts spawned by this hook */
    clear: () => void;
}

interface ActiveBurst {
    preset: MangaBurstPreset;
    x: number;
    y: number;
    sfx?: string;
    ink: string;
    accent: string;
    startTime: number;
    duration: number;
    particles: Array<{
        angle: number;
        speed: number;
        size: number;
        spin: number;
        isAccent: boolean;
    }>;
}

const prefersReducedMotion = (): boolean => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

const drawFourPointStar = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    rot: number,
) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    const inner = r * 0.28;
    for (let i = 0; i < 4; i += 1) {
        const aOuter = (i * Math.PI) / 2;
        const aInner = aOuter + Math.PI / 4;
        const ox = Math.cos(aOuter) * r;
        const oy = Math.sin(aOuter) * r;
        const ix = Math.cos(aInner) * inner;
        const iy = Math.sin(aInner) * inner;
        if (i === 0) ctx.moveTo(ox, oy);
        else ctx.lineTo(ox, oy);
        ctx.lineTo(ix, iy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
};

const drawBurstFrame = (ctx: CanvasRenderingContext2D, b: ActiveBurst, now: number): boolean => {
    const elapsed = now - b.startTime;
    const t = elapsed / b.duration;
    if (t >= 1) return false;

    const easeOut = 1 - Math.pow(1 - t, 3);
    const fade = t < 0.65 ? 1 : Math.max(0, 1 - (t - 0.65) / 0.35);

    ctx.save();
    ctx.globalAlpha = fade;

    if (b.preset === 'slash') {
        const len = 64 + easeOut * 78;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(-0.46);
        ctx.fillStyle = b.accent;
        ctx.strokeStyle = b.ink;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-len, 0);
        ctx.quadraticCurveTo(0, -14 * (1 - t * 0.6), len, 0);
        ctx.quadraticCurveTo(0, 6 * (1 - t * 0.6), -len, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }

    for (const p of b.particles) {
        const dist = 14 + easeOut * p.speed;
        const px = b.x + Math.cos(p.angle) * dist;
        const py = b.y + Math.sin(p.angle) * dist;

        if (b.preset === 'sparkle') {
            ctx.fillStyle = p.isAccent ? b.accent : '#ffffff';
            ctx.strokeStyle = b.ink;
            ctx.lineWidth = 1.8;
            drawFourPointStar(ctx, px, py, p.size * (1 - t * 0.3), p.spin * t);
        } else if (b.preset === 'shock') {
            const innerDist = Math.max(6, dist - p.size * 2.2);
            const midDist = (innerDist + dist) / 2;
            const perp = p.angle + Math.PI / 2;
            const zig = (p.isAccent ? 1 : -1) * 6;
            ctx.strokeStyle = p.isAccent ? b.accent : b.ink;
            ctx.lineWidth = 2.6;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(b.x + Math.cos(p.angle) * innerDist, b.y + Math.sin(p.angle) * innerDist);
            ctx.lineTo(
                b.x + Math.cos(p.angle) * midDist + Math.cos(perp) * zig,
                b.y + Math.sin(p.angle) * midDist + Math.sin(perp) * zig,
            );
            ctx.lineTo(px, py);
            ctx.stroke();
        } else {
            // Classic spiky manga impact wedges
            const tipLen = p.size * 1.9 * (1 - t * 0.25);
            const halfW = p.size * 0.36;
            const perp = p.angle + Math.PI / 2;
            const bx = px - Math.cos(p.angle) * tipLen;
            const by = py - Math.sin(p.angle) * tipLen;

            ctx.fillStyle = p.isAccent ? b.accent : b.ink;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(bx + Math.cos(perp) * halfW, by + Math.sin(perp) * halfW);
            ctx.lineTo(bx - Math.cos(perp) * halfW, by - Math.sin(perp) * halfW);
            ctx.closePath();
            ctx.fill();
        }
    }

    if (b.sfx) {
        const popScale = t < 0.22 ? 0.55 + (t / 0.22) * 0.55 : 1.05 - (t - 0.22) * 0.1;
        const floatY = b.y - 26 - easeOut * 28;
        ctx.save();
        ctx.translate(b.x, floatY);
        ctx.rotate(-0.1);
        ctx.scale(popScale, popScale);
        ctx.font = '900 28px "Hiragino Kaku Gothic StdN", "Yu Gothic", "Impact", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 7;
        ctx.strokeStyle = b.ink;
        ctx.strokeText(b.sfx, 0, 0);
        ctx.fillStyle = b.accent;
        ctx.fillText(b.sfx, 0, 0);
        ctx.restore();
    }

    ctx.restore();
    return true;
};

/**
 * Imperative one-shot manga VFX burst hook inspired by `canvas-confetti` and `sakuga-vfx`.
 * Lazily manages a `pointer-events: none` viewport `<canvas>`, resolves `<MangaTheme>`
 * CSS variables automatically, respects `prefers-reduced-motion`, and cleans up on unmount.
 */
export const useMangaBurst = (): UseMangaBurstResult => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const burstsRef = useRef<ActiveBurst[]>([]);
    const rafRef = useRef<number | null>(null);

    const teardown = useCallback(() => {
        if (rafRef.current !== null && typeof cancelAnimationFrame === 'function') {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
        }
        burstsRef.current = [];
        if (canvasRef.current) {
            canvasRef.current.remove();
            canvasRef.current = null;
        }
    }, []);

    useEffect(() => teardown, [teardown]);

    const ensureCanvas = useCallback((): HTMLCanvasElement | null => {
        if (typeof document === 'undefined' || typeof window === 'undefined') return null;
        if (canvasRef.current && canvasRef.current.isConnected) {
            return canvasRef.current;
        }
        const canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        canvas.setAttribute('data-manga-burst-overlay', 'true');
        canvas.style.position = 'fixed';
        canvas.style.inset = '0';
        canvas.style.width = '100vw';
        canvas.style.height = '100vh';
        canvas.style.pointerEvents = 'none';
        canvas.style.zIndex = '9999';
        document.body.appendChild(canvas);
        canvasRef.current = canvas;
        return canvas;
    }, []);

    const startLoop = useCallback(() => {
        if (rafRef.current !== null || typeof requestAnimationFrame !== 'function') return;

        const tick = (now: number) => {
            const canvas = canvasRef.current;
            if (!canvas) {
                rafRef.current = null;
                return;
            }
            const dpr = window.devicePixelRatio || 1;
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            if (canvas.width !== Math.round(vw * dpr) || canvas.height !== Math.round(vh * dpr)) {
                canvas.width = Math.round(vw * dpr);
                canvas.height = Math.round(vh * dpr);
            }

            const ctx = canvas.getContext('2d');
            if (!ctx) {
                rafRef.current = null;
                return;
            }

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, vw, vh);

            burstsRef.current = burstsRef.current.filter((b) => drawBurstFrame(ctx, b, now));

            if (burstsRef.current.length > 0) {
                rafRef.current = requestAnimationFrame(tick);
            } else {
                rafRef.current = null;
                canvas.remove();
                canvasRef.current = null;
            }
        };

        rafRef.current = requestAnimationFrame(tick);
    }, []);

    const burst = useCallback(
        (options: MangaBurstOptions = {}) => {
            if (typeof window === 'undefined') return;
            const {
                preset = 'impact',
                x,
                y,
                element,
                sfx,
                color = 'var(--manga-ink, #111111)',
                accentColor = 'var(--manga-accent, #facc15)',
                count = 14,
                duration = 540,
                respectReducedMotion = true,
            } = options;

            if (respectReducedMotion && prefersReducedMotion()) return;

            const canvas = ensureCanvas();
            if (!canvas) return;

            let originX = x;
            let originY = y;
            if ((originX === undefined || originY === undefined) && element) {
                const rect = element.getBoundingClientRect();
                originX = originX ?? rect.left + rect.width / 2;
                originY = originY ?? rect.top + rect.height / 2;
            }
            const finalX = originX ?? window.innerWidth / 2;
            const finalY = originY ?? window.innerHeight / 2;

            const safeCount = Math.round(clamp(count, 6, 40, 14));
            const safeDuration = clamp(duration, 220, 1600, 540);
            const themeSource = element ?? document.body;
            const ink = resolveCssColor(color, themeSource, '#111111');
            const accent = resolveCssColor(accentColor, themeSource, '#facc15');

            const particles = Array.from({ length: safeCount }, (_, i) => {
                const baseAngle = (i / safeCount) * Math.PI * 2;
                const jitter = (Math.random() - 0.5) * ((Math.PI * 2) / safeCount) * 0.55;
                return {
                    angle: baseAngle + jitter,
                    speed: 44 + Math.random() * 58,
                    size: 7 + Math.random() * 8,
                    spin: (Math.random() - 0.5) * 4,
                    isAccent: i % 3 === 0,
                };
            });

            burstsRef.current.push({
                preset,
                x: finalX,
                y: finalY,
                sfx,
                ink,
                accent,
                startTime: typeof performance !== 'undefined' ? performance.now() : Date.now(),
                duration: safeDuration,
                particles,
            });

            startLoop();
        },
        [ensureCanvas, startLoop],
    );

    return { burst, clear: teardown };
};
