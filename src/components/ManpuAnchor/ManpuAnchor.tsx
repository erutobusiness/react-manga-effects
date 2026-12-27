import React from 'react';
import styles from './ManpuAnchor.module.css';

export type ManpuAnchorPosition =
    'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top' | 'bottom' | 'left' | 'right';

export interface ManpuAnchorProps {
    /** Target UI element (avatar, button, card, portrait) to decorate */
    children: React.ReactNode;
    /** Manpu emotion mark, SpeechBubble, or custom ReactNode to pin to the target */
    mark: React.ReactNode;
    /**
     * Corner or edge where `mark` is anchored around `children`.
     * @default 'top-right'
     */
    position?: ManpuAnchorPosition;
    /** Fine-grained pixel offset applied on top of the anchor position */
    offset?: { x?: number; y?: number };
    /**
     * Toggles visibility of the anchored mark.
     * @default true
     */
    show?: boolean;
    /**
     * Plays a crisp manga pop-in animation when `show` is `true`.
     * @default true
     */
    animate?: boolean;
    /**
     * CSS z-index for the anchored overlay.
     * @default 10
     */
    zIndex?: number;
    /** Additional CSS class names for the outer wrapper */
    className?: string;
    /** Inline styles for the outer wrapper */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the outer wrapper */
    ref?: React.Ref<HTMLDivElement>;
}

const POSITION_CLASS: Record<ManpuAnchorPosition, string> = {
    'top-right': styles.topRight,
    'top-left': styles.topLeft,
    'bottom-right': styles.bottomRight,
    'bottom-left': styles.bottomLeft,
    top: styles.top,
    bottom: styles.bottom,
    left: styles.left,
    right: styles.right,
};

export const ManpuAnchor: React.FC<ManpuAnchorProps> = ({
    children,
    mark,
    position = 'top-right',
    offset,
    show = true,
    animate = true,
    zIndex = 10,
    className = '',
    style,
    ref,
}) => {
    const ox = offset?.x ?? 0;
    const oy = offset?.y ?? 0;
    const outerClass = className ? `${styles.wrapper} ${className}` : styles.wrapper;
    const overlayClass = [styles.overlay, POSITION_CLASS[position], animate ? styles.popIn : '']
        .filter(Boolean)
        .join(' ');

    return (
        <div
            ref={ref}
            className={outerClass}
            data-manpu-anchor={position}
            data-visible={show ? 'true' : 'false'}
            style={style}
        >
            {children}
            {show && (
                <div
                    className={overlayClass}
                    style={{
                        zIndex,
                        marginLeft: ox ? `${ox}px` : undefined,
                        marginTop: oy ? `${oy}px` : undefined,
                    }}
                >
                    {mark}
                </div>
            )}
        </div>
    );
};
