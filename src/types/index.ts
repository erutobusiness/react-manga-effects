import React from 'react';

/**
 * Represents a 2D point with coordinates.
 */
export interface Point {
    /** X coordinate */
    x: number;
    /** Y coordinate */
    y: number;
}

/**
 * A function that maps a time value t (0-1) to an eased value.
 * @param t - The time value between 0 and 1.
 * @returns The eased value.
 */
export type EasingFunction = (t: number) => number;

/**
 * Preset easing names available in the library.
 */
export type EasingPreset = 'linear' | 'easeIn' | 'easeOut' | 'easeInOut';

/**
 * Props for the IrisWipe component.
 */
export interface IrisWipeProps {
    /** The content to be revealed/hidden */
    children: React.ReactNode;
    /** Controls the open/close state of the iris. True for open, False for closed. */
    isOpen: boolean;
    /** Center point of the iris (0-100 percentage). Default: { x: 50, y: 50 } */
    center?: Point;
    /** Animation duration in milliseconds. Default: 1000 */
    duration?: number;
    /** Easing function or preset name for the animation. Default: 'easeInOut' */
    easing?: EasingPreset | EasingFunction | (string & {});
    /**
     * Optional radius percentage (0-100) where the wipe pauses briefly for a
     * classic anime "tame" (dramatic pause) effect before completing.
     */
    holdAt?: number;
    /**
     * Duration in milliseconds to hold at `holdAt` before continuing.
     * Only used when `holdAt` is specified. Default: 500
     */
    holdDuration?: number;
    /** Callback fired when animation completes */
    onComplete?: () => void;
    /** Additional CSS class for the container */
    className?: string;
    /** Additional inline styles for the container */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the container element */
    ref?: React.Ref<HTMLDivElement>;
}

/**
 * Props for the SpeedLines component.
 */
export interface SpeedLinesProps {
    /** Center point of the speed lines origin (0-100 percentage). Default: { x: 50, y: 50 } */
    center?: Point;
    /** Number of lines to render. Default: 60 */
    lineCount?: number;
    /** Line color (CSS color string). Default: 'rgba(0, 0, 0, 0.6)' */
    color?: string;
    /**
     * Optional array of accent colors mixed into ~25% of lines for vibrant anime-style
     * cut-in bursts (e.g. `['#4f46e5', '#f43f8e']`).
     */
    accentColors?: string[];
    /** Minimum line length as percentage of radius (0-100). Default: 30 */
    minLength?: number;
    /** Maximum line length as percentage of radius (0-100). Default: 30 */
    maxLength?: number;
    /** Radius of the clear center area as percentage of container size (0-100). Default: 0 */
    innerRadius?: number;
    /** Whether to animate the lines (subtle pulse). Default: false */
    animated?: boolean;
    /** Speed of the pulse animation if animated. Default: 1 */
    animationSpeed?: number;
    /** Additional CSS class for the container */
    className?: string;
    /** Additional inline styles for the container */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the container element */
    ref?: React.Ref<HTMLDivElement>;
}
