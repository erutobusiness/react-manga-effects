import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './SweatMark.module.css';

export interface SweatMarkProps extends ManpuBaseProps {
    /**
     * Primary color of the mark.
     * @default '#00bfff'
     */
    color?: string;
}

export const SweatMark: React.FC<SweatMarkProps> = ({
    size = 100,
    color = '#00bfff',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Sweat Mark',
    className = '',
    style,
}) => {
    const gradientId = useManpuId('sweat-grad');
    const animationClass = variant === 'anime' ? styles['animate-drop'] : '';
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
                            x1="30%"
                            y1="20%"
                            x2="70%"
                            y2="80%"
                        >
                            <stop offset="0%" stopColor={color} style={{ stopOpacity: 0.8 }} />
                            <stop offset="100%" stopColor={color} style={{ stopOpacity: 1 }} />
                        </linearGradient>
                        <linearGradient
                            id={`${gradientId}-highlight`}
                            x1="0%"
                            y1="0%"
                            x2="100%"
                            y2="100%"
                        >
                            <stop offset="0%" stopColor="white" style={{ stopOpacity: 0.9 }} />
                            <stop offset="40%" stopColor="white" style={{ stopOpacity: 0.1 }} />
                            <stop offset="100%" stopColor="white" style={{ stopOpacity: 0 }} />
                        </linearGradient>
                        <filter
                            id={`${gradientId}-shadow`}
                            x="-20%"
                            y="-20%"
                            width="140%"
                            height="140%"
                        >
                            <feDropShadow dx="2" dy="2" stdDeviation="2" floodOpacity="0.3" />
                        </filter>
                    </>
                )}
            </defs>

            <path
                d="M 50 5
                   C 50 5 20 45 20 65
                   A 30 30 0 0 0 80 65
                   C 80 45 50 5 50 5 Z"
                fill={is3D ? `url(#${gradientId}-body)` : color}
                stroke={is3D ? 'none' : color}
                strokeWidth="0"
                filter={is3D ? `url(#${gradientId}-shadow)` : 'none'}
            />

            {is3D && (
                <>
                    <path
                        d="M 45 20 C 35 35 30 50 30 65 A 10 10 0 0 0 32 70"
                        stroke={`url(#${gradientId}-highlight)`}
                        strokeWidth="4"
                        strokeLinecap="round"
                        fill="none"
                        opacity="0.8"
                    />
                    <circle cx="65" cy="55" r="4" fill="white" opacity="0.6" />
                </>
            )}
        </ManpuContainer>
    );
};
