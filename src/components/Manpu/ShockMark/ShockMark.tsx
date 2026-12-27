import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './ShockMark.module.css';

export interface ShockMarkProps extends ManpuBaseProps {
    /**
     * Primary ink color of the vertical gloom/shock lines.
     * @default '#1e293b'
     */
    color?: string;
}

// Irregular hand-inked vertical gloom lines (x center, top width, bottom y, optional opacity)
const SHOCK_LINES: ReadonlyArray<{
    x: number;
    w: number;
    y1: number;
    y2: number;
    opacity?: number;
}> = [
    { x: 10, w: 3.4, y1: 18, y2: 64, opacity: 0.82 },
    { x: 17, w: 1.8, y1: 14, y2: 78, opacity: 0.68 },
    { x: 24, w: 4.8, y1: 10, y2: 88 },
    { x: 32, w: 2.0, y1: 12, y2: 70, opacity: 0.74 },
    { x: 39, w: 3.8, y1: 7, y2: 94 },
    { x: 47, w: 5.2, y1: 5, y2: 96 },
    { x: 55, w: 1.7, y1: 11, y2: 66, opacity: 0.66 },
    { x: 61, w: 4.2, y1: 6, y2: 92 },
    { x: 69, w: 2.2, y1: 10, y2: 80, opacity: 0.78 },
    { x: 76, w: 4.6, y1: 12, y2: 86 },
    { x: 84, w: 1.9, y1: 16, y2: 68, opacity: 0.7 },
    { x: 90, w: 3.4, y1: 20, y2: 60, opacity: 0.84 },
];

export const ShockMark: React.FC<ShockMarkProps> = ({
    size = 100,
    color = '#1e293b',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Shock Mark',
    className = '',
    style,
    ref,
}) => {
    const uid = useManpuId('shock');
    const animationClass = variant === 'anime' ? styles['animate-shock'] : '';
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
                <radialGradient id={`${uid}-aura`} cx="50%" cy="32%" r="50%" fx="50%" fy="20%">
                    <stop offset="0%" stopColor={color} stopOpacity={is3D ? 0.44 : 0.22} />
                    <stop offset="58%" stopColor={color} stopOpacity={is3D ? 0.16 : 0.06} />
                    <stop offset="100%" stopColor={color} stopOpacity="0" />
                </radialGradient>
                {is3D && (
                    <linearGradient id={`${uid}-line`} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#0f172a" stopOpacity="1" />
                        <stop offset="45%" stopColor={color} stopOpacity="0.95" />
                        <stop offset="100%" stopColor={color} stopOpacity="0.12" />
                    </linearGradient>
                )}
            </defs>

            {/* Soft domed gloomy aura feathering seamlessly to 0 on all sides */}
            <ellipse cx="50" cy="36" rx="46" ry="30" fill={`url(#${uid}-aura)`} />

            {/* Hard subtle offset echo in 3d cel mode for manga depth */}
            {is3D && (
                <g transform="translate(2, 2)" opacity="0.22" fill="#0f172a">
                    {SHOCK_LINES.filter((_, idx) => idx % 2 === 0).map((line) => (
                        <path
                            key={`echo-${line.x}`}
                            d={`M ${line.x - line.w / 2} ${line.y1} Q ${line.x} ${line.y1 - 1.6} ${line.x + line.w / 2} ${line.y1} L ${line.x + 0.4} ${line.y2} Z`}
                        />
                    ))}
                </g>
            )}

            {/* Irregular G-pen tapered vertical gloom strokes */}
            <g fill={is3D ? `url(#${uid}-line)` : color}>
                {SHOCK_LINES.map((line) => {
                    const hw = line.w / 2;
                    const midY = line.y1 + (line.y2 - line.y1) * 0.62;
                    return (
                        <path
                            key={line.x}
                            d={`M ${line.x - hw} ${line.y1} Q ${line.x} ${line.y1 - 1.6} ${line.x + hw} ${line.y1} Q ${line.x + hw * 0.55} ${midY} ${line.x} ${line.y2} Q ${line.x - hw * 0.55} ${midY} ${line.x - hw} ${line.y1} Z`}
                            opacity={line.opacity ?? 1}
                        />
                    );
                })}
            </g>

            {/* Broken dry-brush accent dashes near the bottom for hand-drawn feel */}
            <g stroke={color} strokeLinecap="round" opacity="0.65">
                <line x1="24" y1="91" x2="24" y2="96" strokeWidth="1.4" />
                <line x1="61" y1="94" x2="61" y2="98" strokeWidth="1.3" />
                <line x1="76" y1="89" x2="76" y2="94" strokeWidth="1.4" />
            </g>
        </ManpuContainer>
    );
};
