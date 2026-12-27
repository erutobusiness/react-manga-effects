import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './AngerMark.module.css';

export interface AngerMarkProps extends ManpuBaseProps {
    /**
     * Primary fill color of the throbbing vein mark.
     * @default '#ef4444'
     */
    color?: string;
}

const INK = '#1a1423';

// Four sharp curved manga vein quadrants with expressive tapered tips
const PATH_TL =
    'M 44 12 C 45 34 35 44 12 44 C 9 44 9 36 13 35 C 29 34 34 28 35 13 C 36 9 44 9 44 12 Z';
const PATH_TR =
    'M 56 12 C 55 34 65 44 88 44 C 91 44 91 36 87 35 C 71 34 66 28 65 13 C 64 9 56 9 56 12 Z';
const PATH_BL =
    'M 44 88 C 45 66 35 56 12 56 C 9 56 9 64 13 65 C 29 66 34 72 35 87 C 36 91 44 91 44 88 Z';
const PATH_BR =
    'M 56 88 C 55 66 65 56 88 56 C 91 56 91 64 87 65 C 71 66 66 72 65 87 C 64 91 56 91 56 88 Z';

export const AngerMark: React.FC<AngerMarkProps> = ({
    size = 100,
    color = '#ef4444',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Anger Mark',
    className = '',
    style,
    ref,
}) => {
    const uid = useManpuId('anger');
    const animationClass = variant === 'anime' ? styles['animate-pulse'] : '';
    const is3D = mode === '3d';

    return (
        <ManpuContainer
            ref={ref}
            size={size}
            angle={angle}
            ariaLabel={ariaLabel}
            animationClass={animationClass}
            className={className}
            style={style}
        >
            <defs>
                {is3D && (
                    <clipPath id={`${uid}-clip`}>
                        <path d={PATH_TL} />
                        <path d={PATH_TR} />
                        <path d={PATH_BL} />
                        <path d={PATH_BR} />
                    </clipPath>
                )}
            </defs>

            {/* Crisp hard manga offset shadow in 3d cel mode */}
            {is3D && (
                <g transform="translate(3, 3.5)" fill={INK} opacity="0.28">
                    <path d={PATH_TL} />
                    <path d={PATH_TR} />
                    <path d={PATH_BL} />
                    <path d={PATH_BR} />
                </g>
            )}

            {/* Main colored vein quadrants with bold ink outlines */}
            <g fill={color} stroke={INK} strokeWidth="3.2" strokeLinejoin="round">
                <path d={PATH_TL} />
                <path d={PATH_TR} />
                <path d={PATH_BL} />
                <path d={PATH_BR} />
            </g>

            {/* Two-tone anime cel shading band clipped inside the veins */}
            {is3D && (
                <g clipPath={`url(#${uid}-clip)`}>
                    <rect x="0" y="54" width="100" height="46" fill={INK} opacity="0.18" />
                </g>
            )}

            {/* Sharp white manga specular streaks along the upper curves */}
            <g
                stroke="white"
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
                opacity={is3D ? 0.85 : 0.6}
            >
                <path d="M 38 17 C 37 28 32 35 20 37" />
                <path d="M 62 17 C 63 28 68 35 80 37" />
            </g>

            {/* Tiny snapping tension ticks around the corners */}
            <g stroke={INK} strokeWidth="2.6" strokeLinecap="round">
                <line x1="18" y1="18" x2="23" y2="23" />
                <line x1="82" y1="18" x2="77" y2="23" />
                <line x1="18" y1="82" x2="23" y2="77" />
                <line x1="82" y1="82" x2="77" y2="77" />
            </g>
        </ManpuContainer>
    );
};
