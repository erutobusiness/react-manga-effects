import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './AngerMark.module.css';

export interface AngerMarkProps extends ManpuBaseProps {
    /**
     * Primary color of the mark.
     * @default '#ff0000'
     */
    color?: string;
}

const PATH_TL = 'M 45 15 Q 48 45 15 45 A 5 5 0 0 1 15 35 Q 38 35 35 15 A 5 5 0 0 1 45 15 Z';
const PATH_TR = 'M 55 15 Q 52 45 85 45 A 5 5 0 0 0 85 35 Q 62 35 65 15 A 5 5 0 0 0 55 15 Z';
const PATH_BL = 'M 45 85 Q 48 55 15 55 A 5 5 0 0 0 15 65 Q 38 65 35 85 A 5 5 0 0 0 45 85 Z';
const PATH_BR = 'M 55 85 Q 52 55 85 55 A 5 5 0 0 1 85 65 Q 62 65 65 85 A 5 5 0 0 1 55 85 Z';

export const AngerMark: React.FC<AngerMarkProps> = ({
    size = 100,
    color = '#ff0000',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Anger Mark',
    className = '',
    style,
}) => {
    const gradientId = useManpuId('anger-grad');
    const animationClass = variant === 'anime' ? styles['animate-pulse'] : '';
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
                            x1="0%"
                            y1="0%"
                            x2="100%"
                            y2="100%"
                        >
                            <stop offset="0%" stopColor={color} style={{ stopOpacity: 1 }} />
                            <stop offset="100%" stopColor={color} style={{ stopOpacity: 0.8 }} />
                        </linearGradient>
                        <linearGradient
                            id={`${gradientId}-highlight`}
                            x1="0%"
                            y1="0%"
                            x2="100%"
                            y2="100%"
                        >
                            <stop offset="0%" stopColor="white" style={{ stopOpacity: 0.9 }} />
                            <stop offset="100%" stopColor="white" style={{ stopOpacity: 0 }} />
                        </linearGradient>
                        <filter
                            id={`${gradientId}-shadow`}
                            x="-20%"
                            y="-20%"
                            width="140%"
                            height="140%"
                        >
                            <feDropShadow dx="1" dy="1" stdDeviation="1.5" floodOpacity="0.4" />
                        </filter>
                    </>
                )}
            </defs>

            <g
                fill={is3D ? `url(#${gradientId}-body)` : color}
                filter={is3D ? `url(#${gradientId}-shadow)` : 'none'}
            >
                <path d={PATH_TL} />
                <path d={PATH_TR} />
                <path d={PATH_BL} />
                <path d={PATH_BR} />
            </g>

            {is3D && (
                <g
                    stroke={`url(#${gradientId}-highlight)`}
                    strokeWidth="2"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.6"
                >
                    <path d="M 38 20 Q 40 35 25 38" />
                    <path d="M 62 20 Q 60 35 75 38" />
                </g>
            )}
        </ManpuContainer>
    );
};
