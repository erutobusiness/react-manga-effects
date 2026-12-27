import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { clamp, sanitizePoint } from '../../utils/validation';
import type { Point } from '../../types';
import styles from './BetaFlash.module.css';

export interface BetaFlashProps {
    /**
     * Center of the burst as container percentages (0-100).
     * @default { x: 50, y: 50 }
     */
    center?: Point;
    /**
     * Solid outer ink color (black beta fill). Supports CSS variables.
     * @default 'var(--manga-ink, #111111)'
     */
    color?: string;
    /**
     * Inner burst highlight fill color. Supports CSS variables.
     * @default 'var(--manga-paper, #ffffff)'
     */
    innerColor?: string;
    /**
     * Radius of the clear inner white core as a percentage of container min dimension (8-65).
     * @default 26
     */
    innerRadius?: number;
    /**
     * Number of radial white burst needles cutting into the solid black border (24-220).
     * @default 96
     */
    rayCount?: number;
    /**
     * Enables subtle manga flash pulse animation.
     * @default false
     */
    animated?: boolean;
    /** Content rendered inside the bright center of the beta flash */
    children?: React.ReactNode;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles for the outer container */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the outer container */
    ref?: React.Ref<HTMLDivElement>;
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const hash01 = (seed: number): number => {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
};

const fmt = (n: number): string => Number(n.toFixed(1)).toString();

export const BetaFlash: React.FC<BetaFlashProps> = ({
    center = { x: 50, y: 50 },
    color = 'var(--manga-ink, #111111)',
    innerColor = 'var(--manga-paper, #ffffff)',
    innerRadius = 26,
    rayCount = 96,
    animated = false,
    children,
    className = '',
    style,
    ref,
}) => {
    const innerRef = useRef<HTMLDivElement>(null);
    const [box, setBox] = useState({ width: 420, height: 260 });

    const safeCenter = sanitizePoint(center);
    const safeInner = clamp(innerRadius, 8, 65, 26);
    const safeCount = Math.round(clamp(rayCount, 24, 220, 96));

    useIsomorphicLayoutEffect(() => {
        const el = innerRef.current;
        if (!el) return;
        const measure = () => {
            const w = el.clientWidth;
            const h = el.clientHeight;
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
    }, []);

    const { whiteBurstPath, darkWedges } = useMemo(() => {
        const { width: w, height: h } = box;
        const cx = (safeCenter.x / 100) * w;
        const cy = (safeCenter.y / 100) * h;
        const maxR = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) + 12;
        const baseR = (safeInner / 100) * Math.min(w, h);

        // Starburst polygon of white core + alternating long/short radial white flashes
        const pts: string[] = [];
        const step = (Math.PI * 2) / safeCount;
        for (let i = 0; i < safeCount; i += 1) {
            const aValley = i * step;
            const aTip = (i + 0.5 + (hash01(i * 3 + 1) - 0.5) * 0.25) * step;

            const valleyR = baseR * (0.86 + hash01(i * 5 + 2) * 0.26);
            const tier = hash01(i * 7 + 3);
            // Stratified needle reach: long piercing flashes + medium + crisp short spikes
            const reachFrac =
                tier > 0.78
                    ? 0.62 + hash01(i * 11 + 4) * 0.34
                    : tier > 0.38
                      ? 0.34 + hash01(i * 13 + 5) * 0.24
                      : 0.16 + hash01(i * 17 + 6) * 0.14;
            const tipR = baseR + (maxR - baseR) * reachFrac;

            pts.push(
                `${fmt(cx + valleyR * Math.cos(aValley))},${fmt(cy + valleyR * Math.sin(aValley))}`,
            );
            pts.push(`${fmt(cx + tipR * Math.cos(aTip))},${fmt(cy + tipR * Math.sin(aTip))}`);
        }

        // Sharp black ink needles piercing slightly inward into the bright center (classic beta-flash)
        const wedgeCount = Math.max(16, Math.round(safeCount * 0.35));
        const wedges: string[] = [];
        const wStep = (Math.PI * 2) / wedgeCount;
        for (let i = 0; i < wedgeCount; i += 1) {
            const a = (i + hash01(i * 19 + 9) * 0.7) * wStep;
            const halfAng = 0.008 + hash01(i * 23 + 2) * 0.012;
            const outerR = maxR * 1.02;
            const innerTipR = baseR * (0.76 + hash01(i * 29 + 3) * 0.22);
            const ox1 = cx + outerR * Math.cos(a - halfAng);
            const oy1 = cy + outerR * Math.sin(a - halfAng);
            const ox2 = cx + outerR * Math.cos(a + halfAng);
            const oy2 = cy + outerR * Math.sin(a + halfAng);
            const ix = cx + innerTipR * Math.cos(a);
            const iy = cy + innerTipR * Math.sin(a);
            wedges.push(
                `M ${fmt(ox1)} ${fmt(oy1)} L ${fmt(ix)} ${fmt(iy)} L ${fmt(ox2)} ${fmt(oy2)} Z`,
            );
        }

        return {
            whiteBurstPath: `M ${pts.join(' L ')} Z`,
            darkWedges: wedges,
        };
    }, [box, safeCenter.x, safeCenter.y, safeInner, safeCount]);

    const setMergedRef = (node: HTMLDivElement | null) => {
        innerRef.current = node;
        if (typeof ref === 'function') {
            ref(node);
        } else if (ref && 'current' in ref) {
            (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }
    };

    const outerClass = [styles.container, className].filter(Boolean).join(' ');
    const svgClass = animated ? `${styles.svg} ${styles.animated}` : styles.svg;

    return (
        <div
            ref={setMergedRef}
            className={outerClass}
            data-manga-effect="beta-flash"
            style={{ backgroundColor: color, ...style }}
        >
            <svg
                aria-hidden="true"
                className={svgClass}
                viewBox={`0 0 ${box.width} ${box.height}`}
                preserveAspectRatio="none"
            >
                <rect x="0" y="0" width={box.width} height={box.height} fill={color} />
                <path d={whiteBurstPath} fill={innerColor} />
                <g fill={color}>
                    {darkWedges.map((d, idx) => (
                        <path key={idx} d={d} />
                    ))}
                </g>
            </svg>
            {children && <div className={styles.content}>{children}</div>}
        </div>
    );
};
