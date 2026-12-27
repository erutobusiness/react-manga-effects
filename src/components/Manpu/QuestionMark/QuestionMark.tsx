import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './QuestionMark.module.css';

export interface QuestionMarkProps extends ManpuBaseProps {
    /**
     * Primary fill color of the question mark.
     * @default '#2563eb'
     */
    color?: string;
}

const INK = '#1a1423';
const QUESTION_HOOK =
    'M 27 35 C 27 16 40 8 54 8 C 69 8 78 17 78 30 C 78 43 67 49 60 54 C 57 57 56 60 56 64 L 42 64 C 42 54 45 48 52 42 C 58 38 62 35 62 29 C 62 24 58 21 52 21 C 46 21 42 25 42 35 Z';

export const QuestionMark: React.FC<QuestionMarkProps> = ({
    size = 100,
    color = '#2563eb',
    mode = '2d',
    variant = 'static',
    angle = 0,
    ariaLabel = 'Question Mark',
    className = '',
    style,
    ref,
}) => {
    const uid = useManpuId('question');
    const animationClass = variant === 'anime' ? styles['animate-tilt'] : '';
    const is3D = mode === '3d';

    const renderShape = () => (
        <g transform="rotate(4, 50, 50)">
            <path d={QUESTION_HOOK} strokeLinejoin="round" />
            <circle cx="49" cy="82" r="9.4" />
        </g>
    );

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
            <defs>{is3D && <clipPath id={`${uid}-clip`}>{renderShape()}</clipPath>}</defs>

            {/* Hard cel offset shadow */}
            {is3D && (
                <g transform="translate(3.5, 4)" fill={INK} opacity="0.26">
                    {renderShape()}
                </g>
            )}

            {/* Main fill */}
            <g fill={color}>{renderShape()}</g>

            {/* Two-tone cel shadow across lower curves */}
            {is3D && (
                <g clipPath={`url(#${uid}-clip)`}>
                    <rect x="0" y="54" width="100" height="46" fill={INK} opacity="0.2" />
                </g>
            )}

            {/* Bold manga ink outline */}
            <g fill="none" stroke={INK} strokeWidth="3.6" strokeLinejoin="round">
                {renderShape()}
            </g>

            {/* Crisp white highlight arc */}
            <path
                d="M 41 16 C 48 13 58 14 65 20"
                stroke="white"
                strokeWidth="3.8"
                strokeLinecap="round"
                fill="none"
                opacity="0.85"
            />
        </ManpuContainer>
    );
};
