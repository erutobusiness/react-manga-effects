import React from 'react';
import { clamp, sanitizeNonNegative } from '../../utils/validation';
import styles from './PanelLayout.module.css';

export type MangaPanelClip =
    'none' | 'slant-left' | 'slant-right' | 'trapezoid-top' | 'trapezoid-bottom';

export interface PanelLayoutProps {
    /** Comic panels (`MangaPanel` or any elements) */
    children: React.ReactNode;
    /**
     * Number of equal columns or a custom CSS `grid-template-columns` string (e.g. `'2fr 1fr'`).
     * @default 2
     */
    columns?: number | string;
    /**
     * Optional number of equal rows or CSS `grid-template-rows` string.
     */
    rows?: number | string;
    /**
     * Gap (gutter) between panels in pixels or any CSS length string.
     * @default 12
     */
    gutter?: number | string;
    /**
     * Default border thickness inherited by child `MangaPanel` items (px).
     * @default 4
     */
    borderWidth?: number;
    /**
     * Default ink border color inherited by child `MangaPanel` items.
     * @default '#111111'
     */
    borderColor?: string;
    /**
     * Page paper color visible in the gutters.
     * @default '#ffffff'
     */
    backgroundColor?: string;
    /**
     * Outer page margin padding around the panel grid.
     * @default 12
     */
    padding?: number | string;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the grid container */
    ref?: React.Ref<HTMLDivElement>;
}

export interface MangaPanelProps {
    /** Content rendered inside the comic panel */
    children?: React.ReactNode;
    /** Number of grid columns this panel spans */
    colSpan?: number;
    /** Number of grid rows this panel spans */
    rowSpan?: number;
    /**
     * Horizontal skew angle in degrees for dynamic action panels (clamped to -25..25).
     * @default 0
     */
    skew?: number;
    /**
     * Counter-skews inner children when `skew` is non-zero so text remains upright.
     * @default true
     */
    counterSkew?: boolean;
    /**
     * Non-rectangular manga panel polygon cut. Renders a matching outer ink border cleanly.
     * @default 'none'
     */
    clip?: MangaPanelClip;
    /**
     * Background color or gradient inside the panel.
     * @default '#ffffff'
     */
    background?: string;
    /** Overrides parent `PanelLayout` border width (px) */
    borderWidth?: number;
    /** Overrides parent `PanelLayout` border color */
    borderColor?: string;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the panel element */
    ref?: React.Ref<HTMLDivElement>;
}

const CLIP_POLYGONS: Record<Exclude<MangaPanelClip, 'none'>, string> = {
    'slant-left': 'polygon(8% 0%, 100% 0%, 92% 100%, 0% 100%)',
    'slant-right': 'polygon(0% 0%, 92% 0%, 100% 100%, 8% 100%)',
    'trapezoid-top': 'polygon(0% 0%, 100% 8%, 100% 100%, 0% 100%)',
    'trapezoid-bottom': 'polygon(0% 0%, 100% 0%, 100% 92%, 0% 100%)',
};

const toGridTemplate = (value: number | string | undefined): string | undefined => {
    if (value === undefined) return undefined;
    if (typeof value === 'number') {
        const count = Math.max(1, Math.round(Number.isFinite(value) ? value : 1));
        return `repeat(${count}, minmax(0, 1fr))`;
    }
    return value;
};

export const PanelLayout: React.FC<PanelLayoutProps> = ({
    children,
    columns = 2,
    rows,
    gutter = 12,
    borderWidth = 4,
    borderColor = 'var(--manga-ink, #111111)',
    backgroundColor = 'var(--manga-paper, #ffffff)',
    padding = 12,
    className = '',
    style,
    ref,
}) => {
    const safeBorderWidth = sanitizeNonNegative(borderWidth, 4);

    const layoutStyle: React.CSSProperties & Record<`--${string}`, string | number> = {
        gridTemplateColumns: toGridTemplate(columns),
        ...(rows !== undefined ? { gridTemplateRows: toGridTemplate(rows) } : {}),
        gap: gutter,
        padding,
        backgroundColor,
        '--panel-border-width': `${safeBorderWidth}px`,
        '--panel-border-color': borderColor,
        ...style,
    };

    return (
        <div
            ref={ref}
            className={className ? `${styles.layout} ${className}` : styles.layout}
            style={layoutStyle}
        >
            {children}
        </div>
    );
};

export const MangaPanel: React.FC<MangaPanelProps> = ({
    children,
    colSpan,
    rowSpan,
    skew = 0,
    counterSkew = true,
    clip = 'none',
    background = 'var(--manga-paper, #ffffff)',
    borderWidth,
    borderColor,
    className = '',
    style,
    ref,
}) => {
    const safeSkew = clamp(skew, -25, 25, 0);
    const polygon = clip !== 'none' ? CLIP_POLYGONS[clip] : undefined;

    const frameStyle: React.CSSProperties & Record<`--${string}`, string | number> = {
        ...(colSpan && colSpan > 1 ? { gridColumn: `span ${Math.round(colSpan)}` } : {}),
        ...(rowSpan && rowSpan > 1 ? { gridRow: `span ${Math.round(rowSpan)}` } : {}),
        ...(borderWidth !== undefined
            ? { '--panel-border-width': `${sanitizeNonNegative(borderWidth, 4)}px` }
            : {}),
        ...(borderColor !== undefined ? { '--panel-border-color': borderColor } : {}),
        ...(safeSkew !== 0 ? { transform: `skewX(${safeSkew}deg)` } : {}),
        ...(polygon ? { clipPath: polygon } : { background }),
        ...style,
    };

    const frameClass = [
        styles.panelFrame,
        polygon ? styles.panelClipped : styles.panelRect,
        className,
    ]
        .filter(Boolean)
        .join(' ');

    const body =
        safeSkew !== 0 && counterSkew ? (
            <div className={styles.counterSkew} style={{ transform: `skewX(${-safeSkew}deg)` }}>
                {children}
            </div>
        ) : (
            children
        );

    return (
        <div ref={ref} className={frameClass} data-clip={clip} style={frameStyle}>
            {polygon ? (
                <div className={styles.panelInner} style={{ background, clipPath: polygon }}>
                    {body}
                </div>
            ) : (
                <div className={styles.panelInner}>{body}</div>
            )}
        </div>
    );
};
