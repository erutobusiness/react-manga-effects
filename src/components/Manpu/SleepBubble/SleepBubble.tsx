import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './SleepBubble.module.css';

export interface SleepBubbleProps extends ManpuBaseProps {
    /**
     * Primary tint/outline color of the sleep bubble.
     * @default '#ffffff'
     */
    color?: string;
}

const INK = '#1a1423';
// Balloon-like manga snot bubble with a subtle tapered pinch toward the nose (top-left)
const BUBBLE_PATH =
    'M 18 22 C 26 20 34 15 50 15 C 74 15 90 32 90 54 C 90 76 73 91 52 91 C 31 91 17 75 17 55 C 17 41 21 31 18 22 Z';

export const SleepBubble: React.FC<SleepBubbleProps> = ({
    size = 100,
    color = '#ffffff',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Sleep Bubble',
    className = '',
    style,
    ref,
}) => {
    const uid = useManpuId('sleep');
    const animationClass = variant === 'anime' ? styles['animate-breathe'] : '';
    const is3D = mode === '3d';
    const tintColor = color === '#ffffff' ? '#bae6fd' : color;
    const outlineColor = color === '#ffffff' ? '#0284c7' : INK;

    return (
        <ManpuContainer
            ref={ref}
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
                        <radialGradient id={`${uid}-body`} cx="38%" cy="34%" r="62%">
                            <stop offset="0%" stopColor="white" stopOpacity="0.96" />
                            <stop offset="68%" stopColor={tintColor} stopOpacity="0.58" />
                            <stop offset="100%" stopColor={tintColor} stopOpacity="0.88" />
                        </radialGradient>
                        <clipPath id={`${uid}-clip`}>
                            <path d={BUBBLE_PATH} />
                        </clipPath>
                    </>
                )}
            </defs>

            {/* Hard cel offset shadow */}
            {is3D && (
                <path d={BUBBLE_PATH} transform="translate(3, 3.5)" fill={INK} opacity="0.16" />
            )}

            {/* Bubble body */}
            <path
                d={BUBBLE_PATH}
                fill={is3D ? `url(#${uid}-body)` : tintColor}
                fillOpacity={is3D ? 1 : 0.45}
            />

            {/* Lower-right cel crescent rim */}
            {is3D && (
                <g clipPath={`url(#${uid}-clip)`}>
                    <path
                        d="M 24 72 C 44 86 72 80 86 52 L 94 94 L 20 94 Z"
                        fill={outlineColor}
                        opacity="0.22"
                    />
                </g>
            )}

            {/* Crisp manga outline */}
            <path
                d={BUBBLE_PATH}
                fill="none"
                stroke={outlineColor}
                strokeWidth="3.6"
                strokeLinejoin="round"
            />

            {/* Glossy white curved highlight + small specular dot */}
            <path
                d="M 55 25 C 68 27 77 35 79 47"
                fill="none"
                stroke="white"
                strokeWidth="5.6"
                strokeLinecap="round"
                opacity="0.95"
            />
            <circle cx="79" cy="57" r="3.4" fill="white" opacity="0.92" />
            <circle cx="34" cy="70" r="2.5" fill="white" opacity="0.65" />
        </ManpuContainer>
    );
};
