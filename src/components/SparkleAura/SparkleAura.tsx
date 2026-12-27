import React, { useId, useMemo } from 'react';
import { clamp } from '../../utils/validation';
import styles from './SparkleAura.module.css';

export type SparkleAuraVariant = 'shoujo' | 'sparkles' | 'fireflies';

export interface SparkleAuraProps {
    /**
     * Visual preset for the romantic / emotional glow overlay.
     * - `'shoujo'`: 4-point manga stars + soft glowing firefly orbs + diagonal light beams
     * - `'sparkles'`: crisp twinkling 4-point stars and glints
     * - `'fireflies'`: soft floating bokeh orbs ("ホタル" manga lighting)
     * @default 'shoujo'
     */
    variant?: SparkleAuraVariant;
    /**
     * Density of stars and light orbs (10-100).
     * @default 50
     */
    density?: number;
    /**
     * Primary star / glow highlight color.
     * @default 'var(--manga-accent, #f59e0b)'
     */
    color?: string;
    /**
     * Secondary orb / tint color.
     * @default '#f472b6'
     */
    accentColor?: string;
    /**
     * Optional soft container background color.
     * @default 'transparent'
     */
    backgroundColor?: string;
    /**
     * Enables gentle twinkling & drifting motion.
     * @default true
     */
    animated?: boolean;
    /** Content rendered over the sparkle aura */
    children?: React.ReactNode;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles for the outer container */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the outer container */
    ref?: React.Ref<HTMLDivElement>;
}

const hash01 = (seed: number): number => {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
};

const starPath = (cx: number, cy: number, r: number): string => {
    const inner = r * 0.24;
    return [
        `M ${cx} ${cy - r}`,
        `Q ${cx} ${cy - inner} ${cx + r} ${cy}`,
        `Q ${cx} ${cy + inner} ${cx} ${cy + r}`,
        `Q ${cx} ${cy + inner} ${cx - r} ${cy}`,
        `Q ${cx} ${cy - inner} ${cx} ${cy - r}`,
        'Z',
    ].join(' ');
};

export const SparkleAura: React.FC<SparkleAuraProps> = ({
    variant = 'shoujo',
    density = 50,
    color = 'var(--manga-accent, #f59e0b)',
    accentColor = '#f472b6',
    backgroundColor = 'transparent',
    animated = true,
    children,
    className = '',
    style,
    ref,
}) => {
    const uid = useId().replace(/:/g, '');
    const safeDensity = clamp(density, 10, 100, 50);

    const { stars, orbs } = useMemo(() => {
        const starCount =
            variant === 'fireflies' ? 0 : Math.max(8, Math.round((safeDensity / 100) * 26));
        const orbCount =
            variant === 'sparkles' ? 0 : Math.max(8, Math.round((safeDensity / 100) * 24));

        const generatedStars = Array.from({ length: starCount }, (_, i) => {
            // Bias slightly toward edges & corners so center subject remains legible
            const rawX = hash01(i * 3 + 1);
            const rawY = hash01(i * 5 + 2);
            const x = 6 + rawX * 88;
            const y = 8 + rawY * 84;
            const r = 2.6 + hash01(i * 7 + 3) * 6.4;
            const delay = (hash01(i * 11 + 4) * 2.2).toFixed(2);
            const isAlt = i % 3 === 0;
            return { x, y, r, delay, isAlt };
        });

        const generatedOrbs = Array.from({ length: orbCount }, (_, i) => {
            const x = 5 + hash01(i * 13 + 7) * 90;
            const y = 6 + hash01(i * 17 + 9) * 88;
            const r = 2.2 + hash01(i * 19 + 11) * 7.2;
            const opacity = 0.25 + hash01(i * 23 + 13) * 0.48;
            const delay = (hash01(i * 29 + 15) * 2.6).toFixed(2);
            const isAlt = i % 2 === 0;
            return { x, y, r, opacity, delay, isAlt };
        });

        return { stars: generatedStars, orbs: generatedOrbs };
    }, [variant, safeDensity]);

    const outerClass = [styles.container, className].filter(Boolean).join(' ');

    return (
        <div
            ref={ref}
            className={outerClass}
            data-manga-effect="sparkle-aura"
            data-variant={variant}
            style={{ backgroundColor, ...style }}
        >
            <svg
                aria-hidden="true"
                className={styles.svg}
                viewBox="0 0 100 100"
                preserveAspectRatio="xMidYMid slice"
            >
                <defs>
                    <linearGradient id={`${uid}-beam`} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={accentColor} stopOpacity="0.22" />
                        <stop offset="50%" stopColor="#ffffff" stopOpacity="0.06" />
                        <stop offset="100%" stopColor={color} stopOpacity="0.18" />
                    </linearGradient>
                    <radialGradient id={`${uid}-orb-a`} cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                        <stop offset="45%" stopColor={color} stopOpacity="0.55" />
                        <stop offset="100%" stopColor={color} stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id={`${uid}-orb-b`} cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                        <stop offset="45%" stopColor={accentColor} stopOpacity="0.52" />
                        <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
                    </radialGradient>
                </defs>

                {/* Dreamy shoujo diagonal light shafts */}
                {variant === 'shoujo' && (
                    <g opacity="0.65">
                        <polygon points="-10,15 35,-10 55,-10 -10,42" fill={`url(#${uid}-beam)`} />
                        <polygon points="35,110 110,25 110,55 62,110" fill={`url(#${uid}-beam)`} />
                    </g>
                )}

                {/* Soft glowing firefly ("ホタル") orbs */}
                {orbs.map((orb, idx) => (
                    <circle
                        key={`orb-${idx}`}
                        cx={orb.x}
                        cy={orb.y}
                        r={orb.r}
                        fill={orb.isAlt ? `url(#${uid}-orb-b)` : `url(#${uid}-orb-a)`}
                        opacity={orb.opacity}
                        className={animated ? styles.orbFloat : undefined}
                        style={animated ? { animationDelay: `${orb.delay}s` } : undefined}
                    />
                ))}

                {/* Crisp 4-point manga stars */}
                {stars.map((star, idx) => (
                    <g
                        key={`star-${idx}`}
                        className={animated ? styles.starTwinkle : undefined}
                        style={
                            animated
                                ? {
                                      transformOrigin: `${star.x}px ${star.y}px`,
                                      animationDelay: `${star.delay}s`,
                                  }
                                : undefined
                        }
                    >
                        <path
                            d={starPath(star.x, star.y, star.r)}
                            fill={star.isAlt ? accentColor : color}
                            stroke="#ffffff"
                            strokeWidth="0.6"
                        />
                    </g>
                ))}
            </svg>
            {children && <div className={styles.content}>{children}</div>}
        </div>
    );
};
