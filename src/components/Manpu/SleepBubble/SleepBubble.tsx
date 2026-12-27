import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './SleepBubble.module.css';

export interface SleepBubbleProps extends ManpuBaseProps {
    /**
     * Primary tint/stroke color of the bubble.
     * @default '#ffffff'
     */
    color?: string;
}

export const SleepBubble: React.FC<SleepBubbleProps> = ({
    size = 100,
    color = '#ffffff',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Sleep Bubble',
    className = '',
    style,
}) => {
    const gradientId = useManpuId('sleep-grad');
    const animationClass = variant === 'anime' ? styles['animate-breathe'] : '';
    const is3D = mode === '3d';
    const strokeColor = color === '#ffffff' ? '#87ceeb' : color;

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
                        <radialGradient id={`${gradientId}-body`} cx="40%" cy="40%" r="50%">
                            <stop offset="0%" stopColor="white" style={{ stopOpacity: 0.9 }} />
                            <stop
                                offset="100%"
                                stopColor={strokeColor}
                                style={{ stopOpacity: 0.45 }}
                            />
                        </radialGradient>
                        <filter
                            id={`${gradientId}-shadow`}
                            x="-20%"
                            y="-20%"
                            width="140%"
                            height="140%"
                        >
                            <feDropShadow dx="2" dy="4" stdDeviation="2" floodOpacity="0.12" />
                        </filter>
                    </>
                )}
            </defs>

            <circle
                cx="50"
                cy="50"
                r="45"
                fill={
                    is3D
                        ? `url(#${gradientId}-body)`
                        : color === '#ffffff'
                          ? 'rgba(186, 230, 253, 0.42)'
                          : color
                }
                fillOpacity={!is3D && color !== '#ffffff' ? 0.28 : 1}
                stroke={strokeColor}
                strokeWidth="3"
                filter={is3D ? `url(#${gradientId}-shadow)` : 'none'}
            />

            <path
                d="M 62 20 A 28 28 0 0 1 78 36"
                fill="none"
                stroke="white"
                strokeWidth="5"
                strokeLinecap="round"
                opacity="0.92"
            />
            <circle cx="80" cy="46" r="3.5" fill="white" opacity="0.85" />
        </ManpuContainer>
    );
};
