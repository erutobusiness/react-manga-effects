import React, { useId } from 'react';
import { clamp } from '../../utils/validation';
import styles from './MangaToneFilter.module.css';

export type MangaToneFilterPreset = 'ink' | 'halftone' | 'duotone' | 'sketch';

export interface MangaToneFilterProps {
    /** Image, avatar, illustration, or UI card transformed into manga print */
    children: React.ReactNode;
    /**
     * Japanese manga print filter style:
     * - `'ink'`: high-contrast monochrome G-pen ink with subtle halftone dots
     * - `'halftone'`: balanced magazine grayscale print with visible halftone screen
     * - `'duotone'`: classic shonen magazine 2-color opening page (`inkColor` on `paperColor`)
     * - `'sketch'`: edge-emphasized ink contour lines on light manga paper
     * @default 'ink'
     */
    preset?: MangaToneFilterPreset;
    /**
     * Contrast multiplier for the ink curve (0.6-3.5).
     * @default 1.9
     */
    contrast?: number;
    /**
     * Opacity of the diagonal 45° halftone dot overlay (0-1).
     * @default 0.28
     */
    halftoneOpacity?: number;
    /**
     * Halftone screen tile size in px (2-14).
     * @default 4.5
     */
    dotSize?: number;
    /**
     * Shadow ink color (hex `#rrggbb` or `#rgb`) used for `'duotone'` color mapping and halftone dots.
     * Defaults to `'#111111'` (`'#be123c'` for `'duotone'`).
     */
    inkColor?: string;
    /**
     * Highlight paper color (hex `#rrggbb` or `#rgb`) used for `'duotone'` color mapping.
     * Defaults to `'#ffffff'` (`'#fff7ed'` for `'duotone'`).
     */
    paperColor?: string;
    /**
     * Adds a crisp comic panel ink border around the filtered element.
     * @default false
     */
    framed?: boolean;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles for the outer container */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the outer container */
    ref?: React.Ref<HTMLDivElement>;
}

const parseHexRgb01 = (
    hex: string,
    fallback: [number, number, number],
): [number, number, number] => {
    const clean = hex.trim().replace(/^#/, '');
    if (clean.length === 3 && /^[0-9a-fA-F]{3}$/.test(clean)) {
        return [
            parseInt(clean[0] + clean[0], 16) / 255,
            parseInt(clean[1] + clean[1], 16) / 255,
            parseInt(clean[2] + clean[2], 16) / 255,
        ];
    }
    if (clean.length === 6 && /^[0-9a-fA-F]{6}$/.test(clean)) {
        return [
            parseInt(clean.slice(0, 2), 16) / 255,
            parseInt(clean.slice(2, 4), 16) / 255,
            parseInt(clean.slice(4, 6), 16) / 255,
        ];
    }
    return fallback;
};

export const MangaToneFilter: React.FC<MangaToneFilterProps> = ({
    children,
    preset = 'ink',
    contrast = 1.9,
    halftoneOpacity,
    dotSize = 4.5,
    inkColor,
    paperColor,
    framed = false,
    className = '',
    style,
    ref,
}) => {
    const uid = useId().replace(/:/g, '');
    const filterId = `manga-tone-filter-${uid}`;
    const patternId = `manga-tone-dots-${uid}`;

    const safeContrast = clamp(contrast, 0.6, 3.5, 1.9);
    const safeDotSize = clamp(dotSize, 2, 14, 4.5);
    const defaultHalftone =
        preset === 'halftone'
            ? 0.42
            : preset === 'sketch'
              ? 0.16
              : preset === 'duotone'
                ? 0.24
                : 0.28;
    const safeHalftone = clamp(halftoneOpacity ?? defaultHalftone, 0, 1, defaultHalftone);

    const resolvedInk = inkColor ?? (preset === 'duotone' ? '#be123c' : '#111111');
    const resolvedPaper = paperColor ?? (preset === 'duotone' ? '#fff7ed' : '#ffffff');

    const inkRgb = parseHexRgb01(resolvedInk, [0.07, 0.07, 0.07]);
    const paperRgb = parseHexRgb01(resolvedPaper, [1, 1, 1]);

    // Steepness and midpoint offset for monochrome / halftone ink response
    const slope =
        preset === 'ink'
            ? Number((safeContrast * 1.45).toFixed(2))
            : preset === 'halftone'
              ? Number((safeContrast * 0.85).toFixed(2))
              : Number((safeContrast * 1.05).toFixed(2));
    const intercept = Number((0.5 * (1 - slope) + (preset === 'ink' ? 0.04 : 0.02)).toFixed(2));

    const dotRadius = Number((safeDotSize * 0.26).toFixed(2));
    const half = Number((safeDotSize / 2).toFixed(2));

    const outerClass = [styles.container, framed ? styles.framed : '', className]
        .filter(Boolean)
        .join(' ');

    return (
        <div
            ref={ref}
            className={outerClass}
            data-manga-effect="manga-tone-filter"
            data-preset={preset}
            style={style}
        >
            <svg aria-hidden="true" className={styles.defs}>
                <defs>
                    <filter id={filterId} colorInterpolationFilters="sRGB">
                        {/* Convert to perceptual luminance */}
                        <feColorMatrix
                            type="matrix"
                            values="0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0"
                            result="gray"
                        />

                        {preset === 'sketch' ? (
                            <>
                                <feConvolveMatrix
                                    in="gray"
                                    order="3"
                                    kernelMatrix="-1 -1 -1 -1 9 -1 -1 -1 -1"
                                    divisor="1"
                                    preserveAlpha="true"
                                    result="edged"
                                />
                                <feComponentTransfer in="edged">
                                    <feFuncR type="linear" slope={slope} intercept={intercept} />
                                    <feFuncG type="linear" slope={slope} intercept={intercept} />
                                    <feFuncB type="linear" slope={slope} intercept={intercept} />
                                </feComponentTransfer>
                            </>
                        ) : preset === 'duotone' ? (
                            <>
                                <feComponentTransfer in="gray" result="contrasted">
                                    <feFuncR type="linear" slope={slope} intercept={intercept} />
                                    <feFuncG type="linear" slope={slope} intercept={intercept} />
                                    <feFuncB type="linear" slope={slope} intercept={intercept} />
                                </feComponentTransfer>
                                <feComponentTransfer in="contrasted">
                                    <feFuncR
                                        type="table"
                                        tableValues={`${inkRgb[0].toFixed(3)} ${paperRgb[0].toFixed(3)}`}
                                    />
                                    <feFuncG
                                        type="table"
                                        tableValues={`${inkRgb[1].toFixed(3)} ${paperRgb[1].toFixed(3)}`}
                                    />
                                    <feFuncB
                                        type="table"
                                        tableValues={`${inkRgb[2].toFixed(3)} ${paperRgb[2].toFixed(3)}`}
                                    />
                                </feComponentTransfer>
                            </>
                        ) : (
                            <feComponentTransfer in="gray">
                                <feFuncR type="linear" slope={slope} intercept={intercept} />
                                <feFuncG type="linear" slope={slope} intercept={intercept} />
                                <feFuncB type="linear" slope={slope} intercept={intercept} />
                            </feComponentTransfer>
                        )}
                    </filter>
                </defs>
            </svg>

            <div className={styles.filtered} style={{ filter: `url(#${filterId})` }}>
                {children}
            </div>

            {safeHalftone > 0 && (
                <svg
                    aria-hidden="true"
                    className={styles.halftoneOverlay}
                    style={{ opacity: safeHalftone }}
                    width="100%"
                    height="100%"
                >
                    <defs>
                        <pattern
                            id={patternId}
                            width={safeDotSize}
                            height={safeDotSize}
                            patternUnits="userSpaceOnUse"
                            patternTransform="rotate(45)"
                        >
                            <circle cx={half} cy={half} r={dotRadius} fill={resolvedInk} />
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill={`url(#${patternId})`} />
                </svg>
            )}
        </div>
    );
};
