import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './ShockMark.module.css';

export interface ShockMarkProps extends ManpuBaseProps {
    /**
     * Primary color.
     * @default '#2c3e50'
     */
    color?: string;
}

export const ShockMark: React.FC<ShockMarkProps> = ({
    size = 100,
    color = '#2c3e50',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Shock Mark',
    className = '',
    style,
}) => {
    const gradientId = useManpuId('shock-grad');
    const animationClass = variant === 'anime' ? styles['animate-shock'] : '';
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
                        <linearGradient id={`${gradientId}-body`} x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor={color} style={{ stopOpacity: 1 }} />
                            <stop offset="100%" stopColor="#000" style={{ stopOpacity: 0.8 }} />
                        </linearGradient>
                        <filter
                            id={`${gradientId}-shadow`}
                            x="-20%"
                            y="-20%"
                            width="140%"
                            height="140%"
                        >
                            <feDropShadow dx="2" dy="2" stdDeviation="2" floodOpacity="0.5" />
                        </filter>
                    </>
                )}
            </defs>

            <path
                d="M 10 10 L 20 80 L 30 10
                   M 40 10 L 50 90 L 60 10
                   M 70 10 L 80 80 L 90 10"
                fill={is3D ? `url(#${gradientId}-body)` : color}
                stroke={is3D ? 'none' : color}
                strokeWidth={is3D ? 0 : 2}
                strokeLinejoin="round"
                filter={is3D ? `url(#${gradientId}-shadow)` : 'none'}
            />
        </ManpuContainer>
    );
};
