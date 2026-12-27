import React from 'react';
import { SpeedLines } from '../SpeedLines';
import { SpeedLinesProps } from '../../types';

export type ConcentrationPreset = 'intense' | 'subtle' | 'darkened';

export interface ConcentrationLinesProps extends SpeedLinesProps {
    /**
     * Visual intensity preset tuned for manga attention/focus lines.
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

const PRESETS: Record<
    ConcentrationPreset,
    Required<
        Pick<
            SpeedLinesProps,
            | 'lineCount'
            | 'innerRadius'
            | 'minLength'
            | 'maxLength'
            | 'color'
            | 'animated'
            | 'animationSpeed'
        >
    > & { vignette: boolean }
> = {
    subtle: {
        lineCount: 64,
        innerRadius: 38,
        minLength: 16,
        maxLength: 36,
        color: 'rgba(0, 0, 0, 0.35)',
        animated: false,
        animationSpeed: 0.6,
        vignette: false,
    },
    intense: {
        lineCount: 160,
        innerRadius: 28,
        minLength: 28,
        maxLength: 58,
        color: 'rgba(0, 0, 0, 0.85)',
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
};

export const ConcentrationLines: React.FC<ConcentrationLinesProps> = ({
    preset = 'intense',
    vignette,
    center = { x: 50, y: 50 },
    lineCount,
    color,
    minLength,
    maxLength,
    innerRadius,
    animated,
    animationSpeed,
    className = '',
    style,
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
            minLength={minLength ?? defaults.minLength}
            maxLength={maxLength ?? defaults.maxLength}
            innerRadius={innerRadius ?? defaults.innerRadius}
            animated={animated ?? defaults.animated}
            animationSpeed={animationSpeed ?? defaults.animationSpeed}
            className={className ? `concentration-lines ${className}` : 'concentration-lines'}
            style={mergedStyle}
        />
    );
};
