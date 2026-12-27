import React from 'react';
import { ManpuContainer, useManpuId, type ManpuBaseProps } from '../shared';
import styles from './ExclamationMark.module.css';

export type ExclamationSymbol = '!' | '!!' | '!?';

export interface ExclamationMarkProps extends ManpuBaseProps {
    /**
     * Primary fill color of the exclamation mark.
     * @default '#ef4444'
     */
    color?: string;
    /**
     * Variation of the surprise symbol.
     * @default '!'
     */
    symbol?: ExclamationSymbol;
}

const INK = '#1a1423';

const BangShapes = ({ offsetX = 0, tilt = 6 }: { offsetX?: number; tilt?: number }) => (
    <g transform={`translate(${offsetX}, 0) rotate(${tilt}, 50, 50)`}>
        <path d="M 40 10 L 61 10 L 55 62 L 45 62 Z" strokeLinejoin="round" />
        <circle cx="50" cy="80" r="9.2" />
    </g>
);

const CompactQuestionShapes = ({ offsetX = 0, tilt = 5 }: { offsetX?: number; tilt?: number }) => (
    <g transform={`translate(${offsetX}, 0) rotate(${tilt}, 50, 50)`}>
        <path
            d="M 33 32 C 33 17 44 10 55 10 C 67 10 74 18 74 30 C 74 41 65 46 58 51 C 55 54 54 57 54 62 L 43 62 C 43 53 45 47 51 42 C 56 38 60 35 60 30 C 60 25 57 22 52 22 C 47 22 44 26 44 32 Z"
            strokeLinejoin="round"
        />
        <circle cx="49" cy="80" r="8.6" />
    </g>
);

export const ExclamationMark: React.FC<ExclamationMarkProps> = ({
    size = 100,
    color = '#ef4444',
    mode = '2d',
    variant = 'static',
    angle = 0,
    symbol = '!',
    ariaLabel = 'Exclamation Mark',
    className = '',
    style,
    ref,
}) => {
    const uid = useManpuId('exclamation');
    const animationClass = variant === 'anime' ? styles['animate-bang'] : '';
    const is3D = mode === '3d';

    const renderSymbols = () => {
        if (symbol === '!!') {
            return (
                <>
                    <BangShapes offsetX={-17} tilt={4} />
                    <BangShapes offsetX={17} tilt={8} />
                </>
            );
        }
        if (symbol === '!?') {
            return (
                <>
                    <BangShapes offsetX={-20} tilt={3} />
                    <CompactQuestionShapes offsetX={18} tilt={7} />
                </>
            );
        }
        return <BangShapes tilt={5} />;
    };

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
            <defs>{is3D && <clipPath id={`${uid}-clip`}>{renderSymbols()}</clipPath>}</defs>

            {/* Crisp hard offset shadow */}
            {is3D && (
                <g transform="translate(3.5, 4)" fill={INK} opacity="0.28">
                    {renderSymbols()}
                </g>
            )}

            {/* Main fill */}
            <g fill={color}>{renderSymbols()}</g>

            {/* Two-tone cel shadow across lower portion */}
            {is3D && (
                <g clipPath={`url(#${uid}-clip)`}>
                    <rect x="0" y="54" width="100" height="46" fill={INK} opacity="0.18" />
                </g>
            )}

            {/* Bold manga ink outline */}
            <g fill="none" stroke={INK} strokeWidth="3.6" strokeLinejoin="round">
                {renderSymbols()}
            </g>

            {/* White specular streak on single bang */}
            {symbol === '!' && (
                <path
                    d="M 48 16 L 46 50"
                    stroke="white"
                    strokeWidth="3.6"
                    strokeLinecap="round"
                    opacity="0.82"
                />
            )}
        </ManpuContainer>
    );
};
