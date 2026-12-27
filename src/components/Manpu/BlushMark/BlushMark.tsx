import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './BlushMark.module.css';

export interface BlushMarkProps extends ManpuBaseProps {
    /**
     * Primary blush pink color.
     * @default '#f43f5e'
     */
    color?: string;
}

const SLASHES: ReadonlyArray<{ x1: number; y1: number; x2: number; y2: number; w: number }> = [
    { x1: 22, y1: 62, x2: 33, y2: 38, w: 4.4 },
    { x1: 35, y1: 65, x2: 47, y2: 35, w: 5.0 },
    { x1: 49, y1: 66, x2: 61, y2: 35, w: 5.0 },
    { x1: 63, y1: 64, x2: 74, y2: 37, w: 4.6 },
    { x1: 75, y1: 60, x2: 83, y2: 42, w: 3.8 },
];

export const BlushMark: React.FC<BlushMarkProps> = ({
    size = 100,
    color = '#f43f5e',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Blush Mark',
    className = '',
    style,
    ref,
}) => {
    const uid = useManpuId('blush');
    const animationClass = variant === 'anime' ? styles['animate-blush'] : '';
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
                <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor={color} stopOpacity={is3D ? 0.42 : 0.22} />
                    <stop offset="70%" stopColor={color} stopOpacity={is3D ? 0.16 : 0.08} />
                    <stop offset="100%" stopColor={color} stopOpacity="0" />
                </radialGradient>
                {is3D && (
                    <linearGradient id={`${uid}-stroke`} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.3" />
                        <stop offset="35%" stopColor={color} stopOpacity="1" />
                        <stop offset="100%" stopColor="#9f1239" stopOpacity="1" />
                    </linearGradient>
                )}
            </defs>

            {/* Rosy oval cheek flush behind diagonal manga hash lines */}
            <ellipse cx="52" cy="51" rx="40" ry="22" fill={`url(#${uid}-glow)`} />

            {/* Crisp offset echo in 3d mode */}
            {is3D && (
                <g
                    transform="translate(2.5, 2.5)"
                    opacity="0.24"
                    stroke="#1a1423"
                    strokeLinecap="round"
                >
                    {SLASHES.map((s) => (
                        <line
                            key={`sh-${s.x1}`}
                            x1={s.x1}
                            y1={s.y1}
                            x2={s.x2}
                            y2={s.y2}
                            strokeWidth={s.w}
                        />
                    ))}
                </g>
            )}

            {/* Classic Japanese diagonal cheek blush strokes */}
            <g stroke={color} strokeLinecap="round">
                {SLASHES.map((s) => (
                    <line key={s.x1} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} strokeWidth={s.w} />
                ))}
            </g>

            {/* Cel inner sheen in 3d mode */}
            {is3D && (
                <g stroke="#ffffff" strokeOpacity="0.5" strokeLinecap="round">
                    <line x1="39" y1="45" x2="44" y2="37" strokeWidth="1.5" />
                    <line x1="53" y1="45" x2="58" y2="37" strokeWidth="1.5" />
                    <circle cx="80" cy="31" r="2.2" fill="#ffffff" stroke="none" opacity="0.9" />
                </g>
            )}
        </ManpuContainer>
    );
};
