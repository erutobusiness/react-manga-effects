import React from 'react';
import { sanitizeNonNegative } from '../../utils/validation';
import styles from './Transitions.module.css';

export interface PaperTearProps {
    /** Content revealed when the paper layer tears open */
    children: React.ReactNode;
    /** `true` tears the paper halves apart; `false` closes the sheet over the content */
    isOpen: boolean;
    /**
     * Surface color of the torn paper overlay.
     * @default '#1e293b'
     */
    paperColor?: string;
    /**
     * Exposed torn paper fiber edge color along the jagged seam.
     * @default '#f8fafc'
     */
    tearEdgeColor?: string;
    /**
     * Tear animation duration in milliseconds.
     * @default 700
     */
    duration?: number;
    /** Callback fired when the tear transform finishes */
    onComplete?: () => void;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the stage container */
    ref?: React.Ref<HTMLDivElement>;
}

export const PaperTear: React.FC<PaperTearProps> = ({
    children,
    isOpen,
    paperColor = '#1e293b',
    tearEdgeColor = '#f8fafc',
    duration = 700,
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

    const overlayStyle: React.CSSProperties & Record<`--${string}`, string | number> = {
        '--tear-duration': `${safeDuration}ms`,
    };

    return (
        <div
            ref={ref}
            className={className ? `${styles.stage} ${className}` : styles.stage}
            data-state={isOpen ? 'open' : 'closed'}
            style={style}
        >
            {children}
            <div
                aria-hidden="true"
                className={`${styles.tearOverlay} ${isOpen ? styles.tearOpen : styles.tearClosed}`}
                style={overlayStyle}
            >
                <div className={styles.tearHalfLeft} onTransitionEnd={handleTransitionEnd}>
                    <div
                        className={styles.tearEdgeLeft}
                        style={{ backgroundColor: tearEdgeColor }}
                    />
                    <div className={styles.tearBodyLeft} style={{ backgroundColor: paperColor }} />
                </div>
                <div className={styles.tearHalfRight}>
                    <div
                        className={styles.tearEdgeRight}
                        style={{ backgroundColor: tearEdgeColor }}
                    />
                    <div className={styles.tearBodyRight} style={{ backgroundColor: paperColor }} />
                </div>
            </div>
        </div>
    );
};
