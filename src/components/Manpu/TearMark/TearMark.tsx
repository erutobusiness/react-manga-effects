import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './TearMark.module.css';

export interface TearMarkProps extends ManpuBaseProps {
    /**
     * Primary fill color of the flying manga tears.
     * @default '#0ea5e9'
     */
    color?: string;
}

const INK = '#1a1423';
// Dynamic curved teardrop arching outward as if flung from the eye
const MAIN_TEAR =
    'M 22 24 C 46 22 72 40 76 62 C 79 76 68 88 54 86 C 40 84 36 69 40 56 C 42 46 34 32 22 24 Z';
const SUB_TEAR =
    'M 64 16 C 76 17 87 26 88 36 C 89 42 82 46 76 44 C 71 42 70 35 72 30 C 73 25 69 20 64 16 Z';

export const TearMark: React.FC<TearMarkProps> = ({
    size = 100,
    color = '#0ea5e9',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Tear Mark',
    className = '',
    style,
    ref,
}) => {
    const uid = useManpuId('tear');
    const animationClass = variant === 'anime' ? styles['animate-flow'] : '';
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
                        <path d={MAIN_TEAR} />
                    </clipPath>
                )}
            </defs>

            {/* Hard cel offset shadow */}
            {is3D && (
                <g transform="translate(3, 3.5)" fill={INK} opacity="0.22">
                    <path d={MAIN_TEAR} />
                    <path d={SUB_TEAR} />
                </g>
            )}

            {/* Main curved tear + trailing splash */}
            <path d={MAIN_TEAR} fill={color} />
            <path d={SUB_TEAR} fill={color} />

            {/* Two-tone cel shading along bottom curve */}
            {is3D && (
                <g clipPath={`url(#${uid}-clip)`}>
                    <path
                        d="M 40 68 C 52 76 68 74 78 58 L 82 90 L 34 90 Z"
                        fill={INK}
                        opacity="0.22"
                    />
                </g>
            )}

            {/* Bold manga ink outlines */}
            <g
                fill="none"
                stroke={INK}
                strokeWidth="3.6"
                strokeLinejoin="round"
                strokeLinecap="round"
            >
                <path d={MAIN_TEAR} />
                <path d={SUB_TEAR} />
            </g>

            {/* White specular arcs */}
            <path
                d="M 48 44 C 57 48 64 56 65 65"
                fill="none"
                stroke="white"
                strokeWidth="4.4"
                strokeLinecap="round"
                opacity="0.92"
            />
            <circle cx="80" cy="34" r="2.6" fill="white" opacity="0.9" />
            <circle cx="24" cy="44" r="3.6" fill={color} stroke={INK} strokeWidth="2.4" />
        </ManpuContainer>
    );
};
