import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './MoyamoyaMark.module.css';

export interface MoyamoyaMarkProps extends ManpuBaseProps {
    /**
     * Primary ink color of the tangled frustration scribble.
     * @default '#2e1065'
     */
    color?: string;
}

// Tangled multi-loop manga frustration scribble paths (continuous chaotic ink loops)
const SCRIBBLE_PRIMARY =
    'M 22 64 C 8 52 12 28 30 24 C 46 20 56 38 42 48 C 28 58 20 34 38 20 C 56 8 76 22 70 42 C 64 60 40 62 36 46 C 32 30 56 18 76 28 C 92 36 90 62 72 72 C 54 82 36 68 48 54 C 60 40 84 48 80 68 C 76 86 44 90 28 76 C 14 64 26 44 46 50 C 66 56 64 78 44 80';

const SCRIBBLE_SECONDARY =
    'M 28 36 C 40 24 62 26 66 44 C 70 60 50 72 34 62 C 20 54 28 34 48 34 C 68 34 82 50 70 66';

export const MoyamoyaMark: React.FC<MoyamoyaMarkProps> = ({
    size = 100,
    color = '#2e1065',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Moyamoya Mark',
    className = '',
    style,
    ref,
}) => {
    const uid = useManpuId('moyamoya');
    const animationClass = variant === 'anime' ? styles['animate-float'] : '';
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
                    <radialGradient id={`${uid}-mist`} cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor={color} stopOpacity="0.28" />
                        <stop offset="68%" stopColor={color} stopOpacity="0.14" />
                        <stop offset="100%" stopColor={color} stopOpacity="0" />
                    </radialGradient>
                )}
            </defs>

            {/* Subtle gloomy mist puff behind the tangled ink loops */}
            <path
                d="M 24 72 C 10 70 7 50 18 40 C 16 24 34 14 50 18 C 66 10 86 22 84 38 C 96 46 92 68 78 74 C 72 88 50 90 40 82 C 30 86 20 80 24 72 Z"
                fill={is3D ? `url(#${uid}-mist)` : color}
                fillOpacity={is3D ? 1 : 0.1}
            />

            {/* Hard offset ink shadow in 3d cel mode */}
            {is3D && (
                <path
                    d={SCRIBBLE_PRIMARY}
                    transform="translate(2.5, 2.5)"
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.25"
                />
            )}

            {/* Main chaotic tangled scribble */}
            <path
                d={SCRIBBLE_PRIMARY}
                fill="none"
                stroke={color}
                strokeWidth="5.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />

            {/* Finer cross-tangled ink strand for manga density */}
            <path
                d={SCRIBBLE_SECONDARY}
                fill="none"
                stroke={color}
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.82"
            />

            {/* Crisp white inner glint lines in 3d cel mode */}
            {is3D && (
                <path
                    d="M 30 25 C 40 21 50 26 48 34 M 72 29 C 82 34 86 44 82 54"
                    fill="none"
                    stroke="white"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    opacity="0.6"
                />
            )}

            {/* Small agitated ink sparks around the tangle */}
            <g stroke={color} strokeWidth="2.4" strokeLinecap="round">
                <line x1="12" y1="22" x2="18" y2="27" />
                <line x1="88" y1="18" x2="82" y2="24" />
                <line x1="87" y1="80" x2="81" y2="75" />
            </g>
        </ManpuContainer>
    );
};
