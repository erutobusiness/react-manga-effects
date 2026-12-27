import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './ExclamationMark.module.css';

export type ExclamationSymbol = '!' | '!!' | '!?';

export interface ExclamationMarkProps extends ManpuBaseProps {
    /**
     * Primary color of the exclamation mark.
     * @default '#ef4444'
     */
    color?: string;
    /**
     * Variation of the surprise symbol.
     * @default '!'
     */
    symbol?: ExclamationSymbol;
}

const SingleExclamation = ({ offsetX = 0 }: { offsetX?: number }) => (
    <g transform={`translate(${offsetX}, 0)`}>
        <path d="M 41 12 L 59 12 L 55 62 L 45 62 Z" strokeLinejoin="round" />
        <circle cx="50" cy="80" r="9.5" />
    </g>
);

const CompactQuestion = ({ offsetX = 0 }: { offsetX?: number }) => (
    <g transform={`translate(${offsetX}, 0)`}>
        <path
            d="M 33 32 C 33 17 44 11 54 11 C 66 11 73 19 73 30 C 73 41 64 46 58 51 C 55 54 54 57 54 62 L 43 62 C 43 53 45 48 51 43 C 56 39 60 36 60 30 C 60 25 57 22 52 22 C 47 22 44 26 44 32 Z"
            strokeLinejoin="round"
        />
        <circle cx="49" cy="80" r="8.5" />
    </g>
);

export const ExclamationMark: React.FC<ExclamationMarkProps> = ({
    size = 100,
    color = '#ef4444',
    mode = '2d',
    variant = 'static',
    angle = 0,
    symbol = '!',
    ariaLabel = 'Exclamation Mark',
    className = '',
    style,
}) => {
    const gradientId = useManpuId('exclamation-grad');
    const animationClass = variant === 'anime' ? styles['animate-bang'] : '';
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
                            x1="15%"
                            y1="10%"
                            x2="85%"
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
                            <feDropShadow dx="2" dy="4" stdDeviation="2" floodOpacity="0.35" />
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
                {symbol === '!' && <SingleExclamation />}
                {symbol === '!!' && (
                    <>
                        <SingleExclamation offsetX={-17} />
                        <SingleExclamation offsetX={17} />
                    </>
                )}
                {symbol === '!?' && (
                    <>
                        <SingleExclamation offsetX={-20} />
                        <CompactQuestion offsetX={18} />
                    </>
                )}
            </g>

            {is3D && symbol === '!' && (
                <path
                    d="M 46 18 L 48 54"
                    stroke="white"
                    strokeWidth="3"
                    strokeLinecap="round"
                    opacity="0.55"
                />
            )}
        </ManpuContainer>
    );
};
