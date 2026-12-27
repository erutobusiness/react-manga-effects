import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './BrokenHeartMark.module.css';

export interface BrokenHeartMarkProps extends ManpuBaseProps {
    /**
     * Primary fill color of the cracked heart.
     * @default '#ef4444'
     */
    color?: string;
}

const LEFT_HALF =
    'M 46 84 C 24 68 12 52 12 36 C 12 22 22 14 33 14 C 40 14 45 18 48 24 L 42 38 L 49 48 L 40 62 L 47 72 Z';

const RIGHT_HALF =
    'M 54 84 L 53 70 L 46 60 L 55 46 L 48 36 L 54 24 C 57 18 62 14 69 14 C 80 14 88 22 88 36 C 88 52 76 68 54 84 Z';

export const BrokenHeartMark: React.FC<BrokenHeartMarkProps> = ({
    size = 100,
    color = '#ef4444',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Broken Heart Mark',
    className = '',
    style,
    ref,
}) => {
    const uid = useManpuId('broken-heart');
    const animationClass = variant === 'anime' ? styles['animate-broken-heart'] : '';
    const is3D = mode === '3d';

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
                        <linearGradient id={`${uid}-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#fca5a5" />
                            <stop offset="35%" stopColor={color} />
                            <stop offset="100%" stopColor="#991b1b" />
                        </linearGradient>
                        <clipPath id={`${uid}-clip-l`}>
                            <path d={LEFT_HALF} />
                        </clipPath>
                        <clipPath id={`${uid}-clip-r`}>
                            <path d={RIGHT_HALF} />
                        </clipPath>
                    </>
                )}
            </defs>

            {/* Hard comic offset shadow */}
            {is3D && (
                <g transform="translate(3.5, 3.5)" opacity="0.28" fill="#1a1423">
                    <path d={LEFT_HALF} transform="rotate(-4 30 50)" />
                    <path d={RIGHT_HALF} transform="rotate(4 70 50)" />
                </g>
            )}

            {/* Left parted heart half */}
            <g transform="rotate(-4 30 50)">
                <path
                    d={LEFT_HALF}
                    fill={is3D ? `url(#${uid}-grad)` : color}
                    stroke="#1a1423"
                    strokeWidth="4"
                    strokeLinejoin="round"
                />
                {is3D && (
                    <g clipPath={`url(#${uid}-clip-l)`}>
                        <path
                            d="M 20 35 C 20 26 26 21 33 21"
                            fill="none"
                            stroke="#ffffff"
                            strokeWidth="4"
                            strokeLinecap="round"
                            opacity="0.88"
                        />
                    </g>
                )}
            </g>

            {/* Right parted heart half */}
            <g transform="rotate(4 70 50)">
                <path
                    d={RIGHT_HALF}
                    fill={is3D ? `url(#${uid}-grad)` : color}
                    stroke="#1a1423"
                    strokeWidth="4"
                    strokeLinejoin="round"
                />
                {is3D && (
                    <g clipPath={`url(#${uid}-clip-r)`}>
                        <path
                            d="M 65 21 C 72 21 78 26 78 35"
                            fill="none"
                            stroke="#ffffff"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            opacity="0.72"
                        />
                    </g>
                )}
            </g>

            {/* Flying crack shards */}
            <polygon
                points="48,14 53,10 51,18"
                fill={color}
                stroke="#1a1423"
                strokeWidth="2.2"
                strokeLinejoin="round"
            />
            <polygon
                points="47,89 53,86 50,94"
                fill={color}
                stroke="#1a1423"
                strokeWidth="2.2"
                strokeLinejoin="round"
            />
        </ManpuContainer>
    );
};
