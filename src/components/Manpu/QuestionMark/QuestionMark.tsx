import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './QuestionMark.module.css';

export interface QuestionMarkProps extends ManpuBaseProps {
    /**
     * Primary color of the question mark.
     * @default '#2563eb'
     */
    color?: string;
}

export const QuestionMark: React.FC<QuestionMarkProps> = ({
    size = 100,
    color = '#2563eb',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Question Mark',
    className = '',
    style,
}) => {
    const gradientId = useManpuId('question-grad');
    const animationClass = variant === 'anime' ? styles['animate-tilt'] : '';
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
                            y1="10%"
                            x2="80%"
                            y2="90%"
                        >
                            <stop offset="0%" stopColor={color} style={{ stopOpacity: 1 }} />
                            <stop offset="100%" stopColor={color} style={{ stopOpacity: 0.65 }} />
                        </linearGradient>
                        <filter
                            id={`${gradientId}-shadow`}
                            x="-20%"
                            y="-20%"
                            width="140%"
                            height="140%"
                        >
                            <feDropShadow dx="2" dy="4" stdDeviation="2" floodOpacity="0.32" />
                        </filter>
                    </>
                )}
            </defs>

            <g
                fill={is3D ? `url(#${gradientId}-body)` : color}
                stroke={is3D ? 'none' : color}
                strokeWidth={is3D ? 0 : 1.5}
                filter={is3D ? `url(#${gradientId}-shadow)` : 'none'}
            >
                <path
                    d="M 28 34 C 28 17 40 9 52 9 C 66 9 76 18 76 31 C 76 43 66 48 59 53 C 56 56 55 59 55 64 L 42 64 C 42 54 45 48 52 43 C 57 39 62 36 62 30 C 62 24 58 21 52 21 C 46 21 42 25 42 34 Z"
                    strokeLinejoin="round"
                />
                <circle cx="49" cy="82" r="9.5" />
            </g>

            {is3D && (
                <path
                    d="M 41 18 C 48 14 57 15 64 21"
                    stroke="white"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.55"
                />
            )}
        </ManpuContainer>
    );
};
