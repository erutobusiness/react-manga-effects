import React, { useId, useMemo } from 'react';
import { clamp } from '../../utils/validation';
import styles from './MangaAura.module.css';

export type MangaAuraVariant = 'menacing' | 'fire' | 'gloom';

export interface MangaAuraProps {
    /**
     * Manga aura preset:
     * - `'menacing'`: dark rising intimidation wisps & jagged pressure ripples
     * - `'fire'`: blazing cel-inked fighting spirit flames around the perimeter
     * - `'gloom'`: heavy descending vertical despair strokes & gloomy wash across the top
     * @default 'menacing'
     */
    variant?: MangaAuraVariant;
    /**
     * Visual strength of the aura (10-100).
     * @default 65
     */
    intensity?: number;
    /**
     * Primary ink / aura color.
     * @default 'var(--manga-ink, #1e1b4b)' (or fiery orange for `'fire'`)
     */
    color?: string;
    /**
     * Secondary accent color for highlights / inner glow.
     */
    accentColor?: string;
    /**
     * Enables subtle manga rising/flicker motion.
     * @default true
     */
    animated?: boolean;
    /** Content rendered inside the aura container */
    children?: React.ReactNode;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles for the outer container */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the outer container */
    ref?: React.Ref<HTMLDivElement>;
}

interface AuraWisp {
    x: number;
    w: number;
    len: number;
    lean: number;
    op: number;
}

const hash01 = (seed: number): number => {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
};

export const MangaAura: React.FC<MangaAuraProps> = ({
    variant = 'menacing',
    intensity = 65,
    color,
    accentColor,
    animated = true,
    children,
    className = '',
    style,
    ref,
}) => {
    const uid = useId().replace(/:/g, '');
    const safeIntensity = clamp(intensity, 10, 100, 65);
    const scale = 0.55 + (safeIntensity / 100) * 0.65;

    const primaryColor =
        color ??
        (variant === 'fire'
            ? '#ea580c'
            : variant === 'gloom'
              ? 'var(--manga-ink, #1e293b)'
              : 'var(--manga-ink, #1e1b4b)');
    const secondaryColor =
        accentColor ??
        (variant === 'fire' ? '#facc15' : variant === 'gloom' ? '#475569' : '#7c3aed');

    const wisps = useMemo<AuraWisp[]>(() => {
        if (variant === 'gloom') {
            const count = Math.max(18, Math.round(28 * scale));
            return Array.from({ length: count }, (_, i) => {
                const x = 2 + (i / (count - 1)) * 96 + (hash01(i * 3 + 1) - 0.5) * 2.2;
                const w = 0.6 + hash01(i * 5 + 2) * 1.9;
                const len = (24 + hash01(i * 7 + 3) * 44) * scale;
                const op = 0.45 + hash01(i * 11 + 4) * 0.5;
                return { x, w, len, lean: 0, op };
            });
        }

        // Rising edge wisps (menacing smoke or fighting-spirit flames along bottom + left/right edges)
        const count = Math.max(12, Math.round(18 * scale));
        return Array.from({ length: count }, (_, i) => {
            const x = 4 + (i / (count - 1)) * 92;
            const w = 4.5 + hash01(i * 5 + 2) * 6.5;
            const height = (22 + hash01(i * 7 + 3) * 34) * scale;
            const lean = (hash01(i * 11 + 4) - 0.5) * 10;
            const op = 0.55 + hash01(i * 13 + 5) * 0.4;
            return { x, w, len: height, lean, op };
        });
    }, [variant, scale]);

    const outerClass = [styles.container, className].filter(Boolean).join(' ');
    const animClass = animated
        ? variant === 'gloom'
            ? styles.gloomDrop
            : styles.auraRise
        : undefined;

    return (
        <div
            ref={ref}
            className={outerClass}
            data-manga-effect="manga-aura"
            data-variant={variant}
            style={style}
        >
            <svg
                aria-hidden="true"
                className={styles.svg}
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
            >
                <defs>
                    <linearGradient
                        id={`${uid}-grad`}
                        x1="0%"
                        y1={variant === 'gloom' ? '0%' : '100%'}
                        x2="0%"
                        y2={variant === 'gloom' ? '100%' : '0%'}
                    >
                        <stop offset="0%" stopColor={primaryColor} stopOpacity="0.88" />
                        <stop offset="55%" stopColor={secondaryColor} stopOpacity="0.45" />
                        <stop offset="100%" stopColor={secondaryColor} stopOpacity="0" />
                    </linearGradient>
                    <linearGradient
                        id={`${uid}-wash`}
                        x1="0%"
                        y1={variant === 'gloom' ? '0%' : '100%'}
                        x2="0%"
                        y2={variant === 'gloom' ? '100%' : '0%'}
                    >
                        <stop offset="0%" stopColor={primaryColor} stopOpacity="0.34" />
                        <stop offset="65%" stopColor={primaryColor} stopOpacity="0.08" />
                        <stop offset="100%" stopColor={primaryColor} stopOpacity="0" />
                    </linearGradient>
                </defs>

                {/* Atmospheric wash anchored to top (gloom) or bottom (menacing/fire) */}
                <rect x="0" y="0" width="100" height="100" fill={`url(#${uid}-wash)`} />

                <g className={animClass}>
                    {variant === 'gloom'
                        ? wisps.map((s, idx) => (
                              <path
                                  key={idx}
                                  d={`M ${(s.x - s.w / 2).toFixed(2)} 0 L ${(s.x + s.w / 2).toFixed(2)} 0 L ${s.x.toFixed(2)} ${s.len.toFixed(2)} Z`}
                                  fill={primaryColor}
                                  opacity={s.op}
                              />
                          ))
                        : wisps.map((w, idx) => {
                              const { lean } = w;
                              const topY = Math.max(8, 100 - w.len);
                              const midY = 100 - w.len * 0.52;
                              const d = [
                                  `M ${(w.x - w.w).toFixed(2)} 102`,
                                  `Q ${(w.x - w.w * 0.45 + lean * 0.5).toFixed(2)} ${midY.toFixed(2)} ${(w.x + lean).toFixed(2)} ${topY.toFixed(2)}`,
                                  `Q ${(w.x + w.w * 0.45 + lean * 0.3).toFixed(2)} ${(midY + 4).toFixed(2)} ${(w.x + w.w).toFixed(2)} 102`,
                                  'Z',
                              ].join(' ');
                              return (
                                  <path
                                      key={idx}
                                      d={d}
                                      fill={`url(#${uid}-grad)`}
                                      stroke={variant === 'fire' ? '#1a1423' : 'none'}
                                      strokeWidth={variant === 'fire' ? '0.6' : undefined}
                                      opacity={w.op}
                                  />
                              );
                          })}
                </g>
            </svg>
            {children && <div className={styles.content}>{children}</div>}
        </div>
    );
};
