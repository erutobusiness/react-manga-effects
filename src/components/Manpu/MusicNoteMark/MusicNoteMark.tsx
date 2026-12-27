import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './MusicNoteMark.module.css';

export interface MusicNoteMarkProps extends ManpuBaseProps {
    /**
     * Primary fill color of the musical notes.
     * @default '#ec4899'
     */
    color?: string;
}

const DOUBLE_NOTE_PATH =
    'M 34 65 L 34 26 L 76 18 L 76 57 C 76 64 70 70 62 70 C 54 70 50 65 50 60 C 50 54 56 50 63 50 C 66 50 68 51 69 52 L 69 30 L 41 36 L 41 68 C 41 75 35 81 27 81 C 19 81 15 76 15 71 C 15 65 21 61 28 61 C 31 61 33 62 34 63 Z';

const SINGLE_NOTE_PATH =
    'M 80 79 L 80 57 L 90 54 L 90 61 L 84 63 L 84 81 C 84 85 80 88 76 88 C 72 88 70 85 70 82 C 70 79 73 76 77 76 C 78.5 76 79.5 76.5 80 77 Z';

export const MusicNoteMark: React.FC<MusicNoteMarkProps> = ({
    size = 100,
    color = '#ec4899',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Music Note Mark',
    className = '',
    style,
    ref,
}) => {
    const uid = useManpuId('note');
    const animationClass = variant === 'anime' ? styles['animate-note'] : '';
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
                            <stop offset="0%" stopColor="#f9a8d4" />
                            <stop offset="35%" stopColor={color} />
                            <stop offset="100%" stopColor="#9d174d" />
                        </linearGradient>
                        <clipPath id={`${uid}-clip`}>
                            <path d={DOUBLE_NOTE_PATH} />
                        </clipPath>
                    </>
                )}
            </defs>

            {/* Hard comic offset shadow in 3d mode */}
            {is3D && (
                <g transform="translate(3.5, 3.5)" opacity="0.28" fill="#1a1423">
                    <path d={DOUBLE_NOTE_PATH} />
                    <path d={SINGLE_NOTE_PATH} />
                </g>
            )}

            {/* Main beamed eighth note */}
            <path
                d={DOUBLE_NOTE_PATH}
                fill={is3D ? `url(#${uid}-grad)` : color}
                stroke="#1a1423"
                strokeWidth="4"
                strokeLinejoin="round"
            />

            {/* Crisp specular highlights in 3d mode */}
            {is3D && (
                <g clipPath={`url(#${uid}-clip)`} fill="#ffffff" opacity="0.82">
                    <ellipse cx="24" cy="68" rx="4.2" ry="2.4" transform="rotate(-20 24 68)" />
                    <ellipse cx="59" cy="57" rx="4.2" ry="2.4" transform="rotate(-20 59 57)" />
                    <line
                        x1="39"
                        y1="29"
                        x2="71"
                        y2="23"
                        stroke="#ffffff"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                    />
                </g>
            )}

            {/* Companion floating mini note */}
            <path
                d={SINGLE_NOTE_PATH}
                fill={is3D ? `url(#${uid}-grad)` : color}
                stroke="#1a1423"
                strokeWidth="3"
                strokeLinejoin="round"
            />
        </ManpuContainer>
    );
};
