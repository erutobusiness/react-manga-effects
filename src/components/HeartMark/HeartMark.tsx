import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../Manpu/shared';
import styles from './HeartMark.module.css';

export interface HeartMarkProps extends Omit<ManpuBaseProps, 'variant'> {
    /**
     * Primary color of the heart.
     * @default '#ff4081'
     */
    color?: string;
    /**
     * Animation preset.
     * @default 'static'
     */
    variant?: 'static' | 'beat' | 'pop' | 'float';
}

export const HeartMark: React.FC<HeartMarkProps> = ({
    size = 100,
    color = '#ff4081',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Heart Mark',
    className = '',
    style,
}) => {
    const gradientId = useManpuId('heart-grad');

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
            size={size}
            angle={angle}
            ariaLabel={ariaLabel}
            animationClass={animationClass}
            className={className}
            style={style}
        >
            <defs>
                {is3D && (
                    <>
                        <linearGradient
                            id={`${gradientId}-body`}
                            x1="20%"
                            y1="20%"
                            x2="80%"
                            y2="80%"
                        >
                            <stop offset="0%" stopColor={color} style={{ stopOpacity: 1 }} />
                            <stop offset="100%" stopColor={color} style={{ stopOpacity: 0.6 }} />
                        </linearGradient>
                        <linearGradient
                            id={`${gradientId}-highlight`}
                            x1="0%"
                            y1="0%"
                            x2="0%"
                            y2="100%"
                        >
                            <stop offset="0%" stopColor="white" style={{ stopOpacity: 0.8 }} />
                            <stop offset="100%" stopColor="white" style={{ stopOpacity: 0 }} />
                        </linearGradient>
                        <filter
                            id={`${gradientId}-shadow`}
                            x="-20%"
                            y="-20%"
                            width="140%"
                            height="140%"
                        >
                            <feDropShadow dx="2" dy="4" stdDeviation="2" floodOpacity="0.3" />
                        </filter>
                    </>
                )}
            </defs>

            <path
                d="M50 85 C20 60 5 40 5 25 A22 22 0 0 1 50 25 A22 22 0 0 1 95 25 C95 40 80 60 50 85 Z"
                fill={is3D ? `url(#${gradientId}-body)` : color}
                stroke={is3D ? 'none' : color}
                strokeWidth="1"
                filter={is3D ? `url(#${gradientId}-shadow)` : 'none'}
            />

            {is3D && (
                <>
                    <path
                        d="M25 25 A12 12 0 0 1 45 20"
                        stroke={`url(#${gradientId}-highlight)`}
                        strokeWidth="5"
                        strokeLinecap="round"
                        fill="none"
                        opacity="0.8"
                    />
                    <circle cx="75" cy="22" r="3" fill="white" opacity="0.6" />
                </>
            )}
        </ManpuContainer>
    );
};
