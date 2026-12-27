import React, { useId } from 'react';
import styles from './ManpuBase.module.css';

export type ManpuMode = '2d' | '3d';
export type ManpuVariant = 'static' | 'anime';

export interface ManpuBaseProps {
    /**
     * Size of the mark. Number is interpreted as pixels; strings (e.g. '5rem') are passed through.
     * @default 100
     */
    size?: number | string;
    /**
     * Primary color of the mark.
     */
    color?: string;
    /**
     * Visual style: '2d' (flat) or '3d' (gradient and shadow).
     * @default '2d'
     */
    mode?: ManpuMode;
    /**
     * Animation preset.
     * @default 'static'
     */
    variant?: ManpuVariant;
    /**
     * Rotation angle in degrees.
     * @default 0
     */
    angle?: number;
    /**
     * Accessible label announced to assistive technologies.
     */
    ariaLabel?: string;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles for the outer container */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the outer container */
    ref?: React.Ref<HTMLDivElement>;
}

/**
 * Generates an SSR-safe unique prefix for SVG `<defs>` IDs (gradients, filters).
 */
export const useManpuId = (prefix: string): string => {
    const rawId = useId().replace(/:/g, '');
    return `${prefix}-${rawId}`;
};

interface ManpuContainerProps {
    size: number | string;
    angle: number;
    ariaLabel: string;
    animationClass?: string;
    className?: string;
    style?: React.CSSProperties;
    viewBox?: string;
    ref?: React.Ref<HTMLDivElement>;
    children: React.ReactNode;
}

export const ManpuContainer: React.FC<ManpuContainerProps> = ({
    size,
    angle,
    ariaLabel,
    animationClass = '',
    className = '',
    style,
    viewBox = '0 0 100 100',
    ref,
    children,
}) => {
    const safeAngle = Number.isFinite(angle) ? angle : 0;
    const outerClass = className ? `${styles.container} ${className}` : styles.container;
    const innerClass = animationClass ? `${styles.inner} ${animationClass}` : styles.inner;

    return (
        <div
            ref={ref}
            className={outerClass}
            style={{
                width: size,
                height: size,
                transform: `rotate(${safeAngle}deg)`,
                ...style,
            }}
            role="img"
            aria-label={ariaLabel}
        >
            <div className={innerClass}>
                <svg
                    viewBox={viewBox}
                    width="100%"
                    height="100%"
                    xmlns="http://www.w3.org/2000/svg"
                    className={styles.svg}
                >
                    {children}
                </svg>
            </div>
        </div>
    );
};
