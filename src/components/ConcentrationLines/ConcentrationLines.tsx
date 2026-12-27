import React from 'react';
import { SpeedLines } from '../SpeedLines';
import { SpeedLinesProps } from '../../types';

export type ConcentrationPreset = 'intense' | 'subtle' | 'darkened' | 'anime';

export interface ConcentrationLinesProps extends SpeedLinesProps {
    /**
     * Visual intensity preset tuned for manga attention/focus lines.
     * - `'subtle'`: light static attention framing
     * - `'intense'`: classic high-contrast black ink burst
     * - `'darkened'`: heavy dramatic focus with edge vignette
     * - `'anime'`: cel-anime cut-in palette (deep indigo + cobalt + hot pink accents)
     * Any explicit `SpeedLinesProps` override the preset defaults.
     * @default 'intense'
     */
    preset?: ConcentrationPreset;
    /**
     * Adds a radial edge vignette behind the lines to deepen dramatic focus.
     * Enabled automatically for the `'darkened'` preset unless explicitly set to `false`.
     */
    vignette?: boolean;
}

interface PresetConfig {
    lineCount: number;
    innerRadius: number;
    minLength: number;
    maxLength: number;
    color: string;
    accentColors?: string[];
    animated: boolean;
    animationSpeed: number;
    vignette: boolean;
}

const PRESETS: Record<ConcentrationPreset, PresetConfig> = {
    subtle: {
        lineCount: 64,
        innerRadius: 38,
        minLength: 16,
        maxLength: 36,
        color: 'rgba(17, 24, 39, 0.35)',
        animated: false,
        animationSpeed: 0.6,
        vignette: false,
    },
    intense: {
        lineCount: 160,
        innerRadius: 28,
        minLength: 28,
        maxLength: 58,
        color: 'rgba(15, 23, 42, 0.88)',
        animated: true,
        animationSpeed: 1.4,
        vignette: false,
    },
    darkened: {
        lineCount: 220,
        innerRadius: 24,
        minLength: 42,
        maxLength: 75,
        color: 'rgba(15, 23, 42, 0.92)',
        animated: true,
        animationSpeed: 0.8,
        vignette: true,
    },
    anime: {
        lineCount: 150,
        innerRadius: 30,
        minLength: 28,
        maxLength: 62,
        color: '#1a1446',
        accentColors: ['#5b5ce6', '#7c3aed', '#f43f8e'],
        animated: true,
        animationSpeed: 1.3,
        vignette: false,
    },
};

export const ConcentrationLines: React.FC<ConcentrationLinesProps> = ({
    preset = 'intense',
    vignette,
    center = { x: 50, y: 50 },
    lineCount,
    color,
    accentColors,
    minLength,
    maxLength,
    innerRadius,
    animated,
    animationSpeed,
    className = '',
    style,
    ref,
}) => {
    const defaults = PRESETS[preset] ?? PRESETS.intense;
    const showVignette = vignette ?? defaults.vignette;

    const mergedStyle: React.CSSProperties = {
        ...(showVignette
            ? {
                  background: `radial-gradient(circle at ${center.x}% ${center.y}%, transparent 32%, rgba(0, 0, 0, 0.55) 100%)`,
              }
            : {}),
        ...style,
    };

    return (
        <SpeedLines
            center={center}
            lineCount={lineCount ?? defaults.lineCount}
            color={color ?? defaults.color}
            accentColors={accentColors ?? defaults.accentColors}
            minLength={minLength ?? defaults.minLength}
            maxLength={maxLength ?? defaults.maxLength}
            innerRadius={innerRadius ?? defaults.innerRadius}
            animated={animated ?? defaults.animated}
            animationSpeed={animationSpeed ?? defaults.animationSpeed}
            className={className ? `concentration-lines ${className}` : 'concentration-lines'}
            style={mergedStyle}
            ref={ref}
        />
    );
};
