import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './LightbulbMark.module.css';

export interface LightbulbMarkProps extends ManpuBaseProps {
    /**
     * Primary glow color of the lightbulb.
     * @default '#facc15'
     */
    color?: string;
}

const BULB_PATH =
    'M 50 22 C 34 22 26 33 26 46 C 26 56 33 62 37 69 L 38 74 L 62 74 L 63 69 C 67 62 74 56 74 46 C 74 33 66 22 50 22 Z';

const RAYS: ReadonlyArray<{ x1: number; y1: number; x2: number; y2: number }> = [
    { x1: 50, y1: 15, x2: 50, y2: 7 },
    { x1: 28, y1: 22, x2: 21, y2: 15 },
    { x1: 72, y1: 22, x2: 79, y2: 15 },
    { x1: 18, y1: 42, x2: 10, y2: 40 },
    { x1: 82, y1: 42, x2: 90, y2: 40 },
];

export const LightbulbMark: React.FC<LightbulbMarkProps> = ({
    size = 100,
    color = '#facc15',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Lightbulb Mark',
    className = '',
    style,
    ref,
}) => {
    const uid = useManpuId('bulb');
    const animationClass = variant === 'anime' ? styles['animate-bulb'] : '';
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
                        <clipPath id={`${uid}-clip`}>
                            <path d={BULB_PATH} />
                        </clipPath>
                        <radialGradient id={`${uid}-glow`} cx="45%" cy="38%" r="55%">
                            <stop offset="0%" stopColor="#fef9c3" />
                            <stop offset="55%" stopColor={color} />
                            <stop offset="100%" stopColor="#eab308" />
                        </radialGradient>
                    </>
                )}
            </defs>

            {/* Radiating inspiration flash rays */}
            <g stroke="#1a1423" strokeWidth="3.6" strokeLinecap="round">
                {RAYS.map((r) => (
                    <line key={`${r.x1}-${r.y1}`} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} />
                ))}
            </g>

            {/* Hard offset shadow in 3d cel mode */}
            {is3D && (
                <g transform="translate(3.5, 3.5)" opacity="0.28" fill="#1a1423">
                    <path d={BULB_PATH} />
                    <rect x="39" y="75" width="22" height="14" rx="4" />
                </g>
            )}

            {/* Bulb glass body */}
            <path
                d={BULB_PATH}
                fill={is3D ? `url(#${uid}-glow)` : color}
                stroke="#1a1423"
                strokeWidth="4"
                strokeLinejoin="round"
            />

            {/* Clipped cel shade & bright specular highlight */}
            {is3D && (
                <g clipPath={`url(#${uid}-clip)`}>
                    <path
                        d="M 60 20 C 76 34 74 62 46 76 L 80 76 L 80 20 Z"
                        fill="#ca8a04"
                        opacity="0.32"
                    />
                    <path
                        d="M 35 39 C 35 31 41 27 47 27"
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="4.2"
                        strokeLinecap="round"
                        opacity="0.92"
                    />
                    <circle cx="34" cy="48" r="2.4" fill="#ffffff" opacity="0.9" />
                </g>
            )}

            {/* Inner filament */}
            <path
                d="M 44 68 L 44 53 L 50 58 L 56 53 L 56 68"
                fill="none"
                stroke="#1a1423"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            />

            {/* Screw cap base */}
            <rect
                x="39"
                y="74"
                width="22"
                height="13"
                rx="4"
                fill={is3D ? '#cbd5e1' : '#e2e8f0'}
                stroke="#1a1423"
                strokeWidth="3.8"
                strokeLinejoin="round"
            />
            <line x1="40" y1="80.5" x2="60" y2="80.5" stroke="#1a1423" strokeWidth="2.6" />
            <path d="M 45 88 L 55 88" stroke="#1a1423" strokeWidth="3.6" strokeLinecap="round" />
        </ManpuContainer>
    );
};
