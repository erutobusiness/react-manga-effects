import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './TearMark.module.css';

export interface TearMarkProps extends ManpuBaseProps {
    /**
     * Primary color.
     * @default '#00acee'
     */
    color?: string;
}

export const TearMark: React.FC<TearMarkProps> = ({
    size = 100,
    color = '#00acee',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Tear Mark',
    className = '',
    style,
}) => {
    const gradientId = useManpuId('tear-grad');
    const animationClass = variant === 'anime' ? styles['animate-flow'] : '';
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
                            x1="40%"
                            y1="20%"
                            x2="60%"
                            y2="80%"
                        >
                            <stop offset="0%" stopColor={color} style={{ stopOpacity: 0.6 }} />
                            <stop offset="100%" stopColor={color} style={{ stopOpacity: 0.9 }} />
                        </linearGradient>
                        <linearGradient
                            id={`${gradientId}-highlight`}
                            x1="0%"
                            y1="0%"
                            x2="0%"
                            y2="100%"
                        >
                            <stop offset="0%" stopColor="white" style={{ stopOpacity: 0.9 }} />
                            <stop offset="100%" stopColor="white" style={{ stopOpacity: 0 }} />
                        </linearGradient>
                    </>
                )}
            </defs>

            <path
                d="M 50 10
                   Q 35 40 35 60
                   A 15 15 0 0 0 65 60
                   Q 65 40 50 10 Z"
                fill={is3D ? `url(#${gradientId}-body)` : color}
                stroke={is3D ? 'none' : color}
            />

            {is3D && (
                <path
                    d="M 45 30 Q 40 50 40 60"
                    stroke={`url(#${gradientId}-highlight)`}
                    strokeWidth="3"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.8"
                />
            )}
        </ManpuContainer>
    );
};
