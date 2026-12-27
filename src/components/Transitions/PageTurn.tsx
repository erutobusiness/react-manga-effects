import React from 'react';
import { sanitizeNonNegative } from '../../utils/validation';
import styles from './Transitions.module.css';

export type PageTurnDirection = 'rtl' | 'ltr';

export interface PageTurnProps {
    /** Front page content shown when `isFlipped` is `false` */
    front: React.ReactNode;
    /** Back page content shown when `isFlipped` is `true` */
    back: React.ReactNode;
    /** Controls which face of the page is visible */
    isFlipped: boolean;
    /**
     * Reading / turn direction: `'rtl'` matches traditional Japanese right-to-left manga,
     * `'ltr'` matches Western left-to-right comics.
     * @default 'rtl'
     */
    direction?: PageTurnDirection;
    /**
     * Page turn duration in milliseconds.
     * @default 700
     */
    duration?: number;
    /**
     * Adds a subtle paper crease highlight/shadow overlay.
     * @default true
     */
    paperShadow?: boolean;
    /** Callback fired when the 3D flip transform completes */
    onComplete?: () => void;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the page stage */
    ref?: React.Ref<HTMLDivElement>;
}

export const PageTurn: React.FC<PageTurnProps> = ({
    front,
    back,
    isFlipped,
    direction = 'rtl',
    duration = 700,
    paperShadow = true,
    onComplete,
    className = '',
    style,
    ref,
}) => {
    const safeDuration = sanitizeNonNegative(duration, 700);

    const handleTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
        if (e.propertyName === 'transform') {
            onComplete?.();
        }
    };

    const cardClasses = [
        styles.pageCard,
        direction === 'rtl' ? styles.pageTurnRtl : styles.pageTurnLtr,
        isFlipped ? (direction === 'rtl' ? styles.pageFlippedRtl : styles.pageFlippedLtr) : '',
    ]
        .filter(Boolean)
        .join(' ');

    const cardStyle: React.CSSProperties & Record<string, string | number> = {
        '--page-duration': `${safeDuration}ms`,
    };

    return (
        <div
            ref={ref}
            className={className ? `${styles.pageStage} ${className}` : styles.pageStage}
            data-flipped={isFlipped ? 'true' : 'false'}
            data-direction={direction}
            style={style}
        >
            <div className={cardClasses} style={cardStyle} onTransitionEnd={handleTransitionEnd}>
                <div className={styles.pageFace}>
                    {front}
                    {paperShadow && <div aria-hidden="true" className={styles.pageFoldShadow} />}
                </div>
                <div className={`${styles.pageFace} ${styles.pageBack}`}>
                    {back}
                    {paperShadow && <div aria-hidden="true" className={styles.pageFoldShadow} />}
                </div>
            </div>
        </div>
    );
};
