import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './SweatMark.module.css';

export interface SweatMarkProps extends ManpuBaseProps {
    /**
     * Primary fill color of the sweat drop.
     * @default '#38bdf8'
     */
    color?: string;
}

const INK = '#1a1423';
const DROP_PATH =
    'M 52 7 C 52 7 20 44 20 65 C 20 82 34 93 50 93 C 66 93 80 82 80 65 C 80 44 52 7 52 7 Z';

export const SweatMark: React.FC<SweatMarkProps> = ({
    size = 100,
    color = '#38bdf8',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Sweat Mark',
    className = '',
    style,
    ref,
}) => {
    const uid = useManpuId('sweat');
    const animationClass = variant === 'anime' ? styles['animate-drop'] : '';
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
                    <clipPath id={`${uid}-clip`}>
                        <path d={DROP_PATH} />
                    </clipPath>
                )}
            </defs>

            {/* Crisp cel offset shadow */}
            {is3D && <path d={DROP_PATH} transform="translate(3.5, 4)" fill={INK} opacity="0.24" />}

            {/* Main drop body */}
            <path d={DROP_PATH} fill={color} />

            {/* Two-tone crescent cel shadow clipped inside the drop */}
            {is3D && (
                <g clipPath={`url(#${uid}-clip)`}>
                    <path
                        d="M 64 26 C 72 48 68 74 44 86 C 64 96 86 82 84 58 C 82 40 72 30 64 26 Z"
                        fill={INK}
                        opacity="0.22"
                    />
                </g>
            )}

            {/* Bold manga ink outline */}
            <path d={DROP_PATH} fill="none" stroke={INK} strokeWidth="3.8" strokeLinejoin="round" />

            {/* Crisp white banana specular reflection + dot */}
            <path
                d="M 41 34 C 33 47 30 58 32 68"
                fill="none"
                stroke="white"
                strokeWidth="5.2"
                strokeLinecap="round"
                opacity="0.92"
            />
            <circle cx="36" cy="77" r="3" fill="white" opacity="0.9" />

            {/* Tiny trailing splash droplet */}
            <circle cx="77" cy="24" r="4.5" fill={color} stroke={INK} strokeWidth="2.6" />
        </ManpuContainer>
    );
};
