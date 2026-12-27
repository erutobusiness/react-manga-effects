import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './SparkleMark.module.css';

export interface SparkleMarkProps extends ManpuBaseProps {
    /**
     * Primary color.
     * @default '#ffd700'
     */
    color?: string;
}

export const SparkleMark: React.FC<SparkleMarkProps> = ({
    size = 100,
    color = '#ffd700',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Sparkle Mark',
    className = '',
    style,
}) => {
    const gradientId = useManpuId('sparkle-grad');
    const animationClass = variant === 'anime' ? styles['animate-twinkle'] : '';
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
                        <radialGradient id={`${gradientId}-body`} cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="white" style={{ stopOpacity: 1 }} />
                            <stop offset="20%" stopColor={color} style={{ stopOpacity: 0.85 }} />
                            <stop offset="100%" stopColor={color} style={{ stopOpacity: 0 }} />
                        </radialGradient>
                        <filter
                            id={`${gradientId}-glow`}
                            x="-50%"
                            y="-50%"
                            width="200%"
                            height="200%"
                        >
                            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                            <feMerge>
                                <feMergeNode in="coloredBlur" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    </>
                )}
            </defs>

            <path
                d="M 50 10
                   C 55 35 65 45 90 50
                   C 65 55 55 65 50 90
                   C 45 65 35 55 10 50
                   C 35 45 45 35 50 10 Z"
                fill={is3D ? `url(#${gradientId}-body)` : color}
                stroke={is3D ? 'none' : color}
                filter={is3D ? `url(#${gradientId}-glow)` : 'none'}
            />
        </ManpuContainer>
    );
};
