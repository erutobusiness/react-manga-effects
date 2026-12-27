import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../Manpu/shared';
import styles from './HeartMark.module.css';

export interface HeartMarkProps extends Omit<ManpuBaseProps, 'variant'> {
    /**
     * Primary fill color of the heart.
     * @default '#ff4081'
     */
    color?: string;
    /**
     * Animation preset.
     * @default 'static'
     */
    variant?: 'static' | 'beat' | 'pop' | 'float';
}

const INK = '#1a1423';
const HEART_PATH =
    'M 50 86 C 22 66 8 46 8 30 C 8 16 19 8 32 8 C 41 8 47 13 50 20 C 53 13 59 8 68 8 C 81 8 92 16 92 30 C 92 46 78 66 50 86 Z';

export const HeartMark: React.FC<HeartMarkProps> = ({
    size = 100,
    color = '#ff4081',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Heart Mark',
    className = '',
    style,
    ref,
}) => {
    const uid = useManpuId('heart');

    const animationClass =
        variant === 'beat'
            ? styles['animate-beat']
            : variant === 'pop'
              ? styles['animate-pop']
              : variant === 'float'
                ? styles['animate-float']
                : '';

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
                        <path d={HEART_PATH} />
                    </clipPath>
                )}
            </defs>

            {/* Crisp hard offset shadow */}
            {is3D && (
                <path d={HEART_PATH} transform="translate(3.5, 4)" fill={INK} opacity="0.26" />
            )}

            {/* Main fill */}
            <path d={HEART_PATH} fill={color} />

            {/* Two-tone crescent anime cel shadow */}
            {is3D && (
                <g clipPath={`url(#${uid}-clip)`}>
                    <path
                        d="M 86 24 C 84 50 64 72 34 80 L 54 94 L 98 60 L 96 20 Z"
                        fill={INK}
                        opacity="0.2"
                    />
                </g>
            )}

            {/* Bold manga ink outline */}
            <path
                d={HEART_PATH}
                fill="none"
                stroke={INK}
                strokeWidth="3.8"
                strokeLinejoin="round"
            />

            {/* Crisp white glossy crescent highlight + sparkle dot */}
            <path
                d="M 22 30 C 22 21 28 16 36 16"
                fill="none"
                stroke="white"
                strokeWidth="5.2"
                strokeLinecap="round"
                opacity="0.92"
            />
            <circle cx="24" cy="40" r="2.8" fill="white" opacity="0.88" />

            {/* Subtle manga pop accents */}
            <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" opacity="0.75">
                <line x1="88" y1="12" x2="94" y2="6" />
                <line x1="12" y1="12" x2="6" y2="6" />
            </g>
        </ManpuContainer>
    );
};
