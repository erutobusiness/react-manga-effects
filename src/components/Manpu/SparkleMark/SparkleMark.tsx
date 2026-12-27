import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './SparkleMark.module.css';

export interface SparkleMarkProps extends ManpuBaseProps {
    /**
     * Primary fill color of the manga sparkle burst.
     * @default '#facc15'
     */
    color?: string;
}

const INK = '#1a1423';
const MAIN_STAR =
    'M 46 8 C 50 32 58 40 82 44 C 58 48 50 56 46 80 C 42 56 34 48 10 44 C 34 40 42 32 46 8 Z';
const SUB_STAR_TOP =
    'M 78 10 C 80 18 83 21 91 23 C 83 25 80 28 78 36 C 76 28 73 25 65 23 C 73 21 76 18 78 10 Z';
const SUB_STAR_BOTTOM =
    'M 76 62 C 78 70 81 73 89 75 C 81 77 78 80 76 88 C 74 80 71 77 63 75 C 71 73 74 70 76 62 Z';

export const SparkleMark: React.FC<SparkleMarkProps> = ({
    size = 100,
    color = '#facc15',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Sparkle Mark',
    className = '',
    style,
    ref,
}) => {
    const uid = useManpuId('sparkle');
    const animationClass = variant === 'anime' ? styles['animate-twinkle'] : '';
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
                    <radialGradient id={`${uid}-core`} cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="white" stopOpacity="1" />
                        <stop offset="48%" stopColor={color} stopOpacity="1" />
                        <stop offset="100%" stopColor={color} stopOpacity="1" />
                    </radialGradient>
                )}
            </defs>

            {/* Hard cel offset shadows */}
            {is3D && (
                <g transform="translate(3, 3.5)" fill={INK} opacity="0.22">
                    <path d={MAIN_STAR} />
                    <path d={SUB_STAR_TOP} />
                    <path d={SUB_STAR_BOTTOM} />
                </g>
            )}

            {/* Main 4-point manga flash + 2 companion twinkle stars */}
            <path
                d={MAIN_STAR}
                fill={is3D ? `url(#${uid}-core)` : color}
                stroke={INK}
                strokeWidth="3.4"
                strokeLinejoin="round"
            />
            <path
                d={SUB_STAR_TOP}
                fill={color}
                stroke={INK}
                strokeWidth="2.6"
                strokeLinejoin="round"
            />
            <path
                d={SUB_STAR_BOTTOM}
                fill={color}
                stroke={INK}
                strokeWidth="2.6"
                strokeLinejoin="round"
            />

            {/* Crisp bright core diamond */}
            <path d="M 46 31 L 52 44 L 46 57 L 40 44 Z" fill="white" opacity="0.9" />

            {/* Tiny floating glint dots */}
            <circle cx="20" cy="74" r="3.4" fill={color} stroke={INK} strokeWidth="2.2" />
            <circle cx="24" cy="18" r="2.6" fill="white" stroke={INK} strokeWidth="2" />
        </ManpuContainer>
    );
};
