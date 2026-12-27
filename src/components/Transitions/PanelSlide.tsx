import React from 'react';
import { sanitizeNonNegative } from '../../utils/validation';
import styles from './Transitions.module.css';

export type PanelSlideDirection = 'left' | 'right' | 'up' | 'down';

export interface PanelSlideProps {
    /** Panel content sliding into view */
    children: React.ReactNode;
    /** `true` slides panel into place; `false` slides it out */
    isOpen: boolean;
    /**
     * Edge from which the panel enters.
     * @default 'left'
     */
    direction?: PanelSlideDirection;
    /**
     * Slide duration in milliseconds.
     * @default 450
     */
    duration?: number;
    /**
     * Comic panel border color.
     * @default '#111111'
     */
    borderColor?: string;
    /**
     * Comic panel border thickness in px.
     * @default 4
     */
    borderWidth?: number;
    /** Callback fired when the slide transform completes */
    onComplete?: () => void;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the outer container */
    ref?: React.Ref<HTMLDivElement>;
}

const CLOSED_CLASS: Record<PanelSlideDirection, string> = {
    left: styles.slideClosedLeft,
    right: styles.slideClosedRight,
    up: styles.slideClosedUp,
    down: styles.slideClosedDown,
};

export const PanelSlide: React.FC<PanelSlideProps> = ({
    children,
    isOpen,
    direction = 'left',
    duration = 450,
    borderColor = 'var(--manga-ink, #111111)',
    borderWidth = 4,
    onComplete,
    className = '',
    style,
    ref,
}) => {
    const safeDuration = sanitizeNonNegative(duration, 450);
    const safeBorderWidth = sanitizeNonNegative(borderWidth, 4);

    const handleTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
        if (e.propertyName === 'transform') {
            onComplete?.();
        }
    };

    const innerStyle: React.CSSProperties & Record<string, string | number> = {
        borderColor,
        borderWidth: `${safeBorderWidth}px`,
        '--slide-duration': `${safeDuration}ms`,
    };

    return (
        <div
            ref={ref}
            className={
                className ? `${styles.panelSlideOuter} ${className}` : styles.panelSlideOuter
            }
            data-state={isOpen ? 'open' : 'closed'}
            data-direction={direction}
            style={style}
        >
            <div
                className={`${styles.panelSlideInner} ${isOpen ? styles.slideOpen : CLOSED_CLASS[direction]}`}
                style={innerStyle}
                onTransitionEnd={handleTransitionEnd}
            >
                {children}
            </div>
        </div>
    );
};
