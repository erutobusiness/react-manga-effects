import React, { CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { IrisWipeProps } from '../../types';
import { easingToCss } from '../../utils/easing';
import { assignRef } from '../../utils/theme';
import { clamp, sanitizeNonNegative, sanitizePoint } from '../../utils/validation';
import './IrisWipe.css';

type HoldPhase = 'idle' | 'to-hold' | 'holding' | 'to-target';

export const IrisWipe: React.FC<IrisWipeProps> = ({
    children,
    isOpen,
    center = { x: 50, y: 50 },
    duration = 1000,
    easing = 'easeInOut',
    holdAt,
    holdDuration = 500,
    onComplete,
    className = '',
    style,
    ref,
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const setContainerRef = useCallback(
        (node: HTMLDivElement | null) => {
            containerRef.current = node;
            assignRef(ref, node);
        },
        [ref],
    );

    const safeCenter = sanitizePoint(center);
    const safeDuration = sanitizeNonNegative(duration, 1000);
    const safeHoldAt = holdAt !== undefined ? clamp(holdAt, 0, 100, 20) : undefined;
    const safeHoldDuration = sanitizeNonNegative(holdDuration, 500);
    const easingString = easingToCss(easing);

    const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
    const [phase, setPhase] = useState<HoldPhase>('idle');

    if (isOpen !== prevIsOpen) {
        setPrevIsOpen(isOpen);
        if (safeHoldAt !== undefined) {
            setPhase('to-hold');
        } else if (phase !== 'idle') {
            setPhase('idle');
        }
    }

    useEffect(() => {
        if (phase !== 'holding') return;
        const timer = window.setTimeout(() => {
            setPhase('to-target');
        }, safeHoldDuration);
        return () => window.clearTimeout(timer);
    }, [phase, safeHoldDuration]);

    const handleTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
        if (e.propertyName !== 'clip-path') return;

        if (phase === 'to-hold') {
            setPhase('holding');
            return;
        }

        if (phase === 'to-target') {
            setPhase('idle');
            onComplete?.();
            return;
        }

        onComplete?.();
    };

    const isHoldingState = phase === 'to-hold' || phase === 'holding';
    const dataState = isHoldingState ? 'hold' : isOpen ? 'open' : 'closed';
    const effectiveDuration =
        safeHoldAt !== undefined && phase !== 'idle' ? Math.round(safeDuration / 2) : safeDuration;

    const dynamicStyles: CSSProperties & Record<string, string | number> = {
        '--iris-cx': `${safeCenter.x}%`,
        '--iris-cy': `${safeCenter.y}%`,
        '--iris-duration': `${effectiveDuration}ms`,
        '--iris-easing': easingString,
        ...(safeHoldAt !== undefined ? { '--iris-hold-radius': `${safeHoldAt}%` } : {}),
        ...style,
    };

    return (
        <div
            ref={setContainerRef}
            className={className ? `iris-wipe ${className}` : 'iris-wipe'}
            data-state={dataState}
            data-holding={phase === 'holding' ? 'true' : undefined}
            style={dynamicStyles}
            onTransitionEnd={handleTransitionEnd}
        >
            {children}
        </div>
    );
};
