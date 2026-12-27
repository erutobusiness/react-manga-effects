import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './MoyamoyaMark.module.css';

export interface MoyamoyaMarkProps extends ManpuBaseProps {
    /**
     * Primary color (usually dark/purple for gloomy mood).
     * @default '#555555'
     */
    color?: string;
}

export const MoyamoyaMark: React.FC<MoyamoyaMarkProps> = ({
    size = 100,
    color = '#555555',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Moyamoya Mark',
    className = '',
    style,
}) => {
    const gradientId = useManpuId('moyamoya-grad');
    const animationClass = variant === 'anime' ? styles['animate-float'] : '';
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
                            <stop offset="100%" stopColor="#222" style={{ stopOpacity: 0.8 }} />
                        </linearGradient>
                        <filter
                            id={`${gradientId}-shadow`}
                            x="-20%"
                            y="-20%"
                            width="140%"
                            height="140%"
                        >
                            <feDropShadow dx="2" dy="4" stdDeviation="3" floodOpacity="0.5" />
                        </filter>
                    </>
                )}
            </defs>

            <path
                d="M 20 65
                   Q 10 65 10 50
                   Q 10 35 25 35
                   Q 30 20 50 20
                   Q 70 20 75 35
                   Q 90 35 90 50
                   Q 90 65 80 65
                   Q 80 80 60 80
                   Q 40 80 35 70
                   Q 20 75 20 65 Z"
                fill={is3D ? `url(#${gradientId}-body)` : color}
                stroke={is3D ? 'none' : color}
                filter={is3D ? `url(#${gradientId}-shadow)` : 'none'}
            />

            {!is3D && (
                <path
                    d="M 30 40 Q 40 30 50 40 T 70 40"
                    fill="none"
                    stroke="rgba(255,255,255,0.3)"
                    strokeWidth="2"
                />
            )}
        </ManpuContainer>
    );
};
