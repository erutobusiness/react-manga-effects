import React, { useCallback, useEffect, useRef } from 'react';
import { useMangaBurst, type MangaBurstPreset } from '../../hooks/useMangaBurst';
import { useMangaShake } from '../../hooks/useMangaShake';
import { useSquashAndStretch } from '../../hooks/useSquashAndStretch';
import styles from './MangaReaction.module.css';

export type MangaReactionTrigger = 'click' | 'hover' | 'inView';

export interface MangaReactionProps {
    /** Any existing React button, card, badge, or heading to enhance with manga VFX */
    children: React.ReactNode;
    /**
     * Interaction that fires the manga reaction.
     * - `'click'`: fires on click/tap at pointer coordinates
     * - `'hover'`: fires on mouse enter at element center
     * - `'inView'`: fires via IntersectionObserver when scrolled into view
     * @default 'click'
     */
    trigger?: MangaReactionTrigger;
    /**
     * Burst visual style.
     * @default 'impact'
     */
    effect?: MangaBurstPreset;
    /** Optional comic sound effect floating above the reaction (e.g. "ドン!!", "キラッ!") */
    sfx?: string;
    /**
     * Adds brief recoil vibration using `useMangaShake`.
     * @default true for `'impact'` and `'shock'`, `false` otherwise
     */
    shake?: boolean;
    /**
     * Adds comic squash-and-stretch elasticity using `useSquashAndStretch`.
     * @default true for `'impact'` and `'sparkle'`, `false` otherwise
     */
    squash?: boolean;
    /** Fires at most once (especially helpful for `trigger="inView"`). Default: false */
    once?: boolean;
    /** Primary ink color (defaults to `<MangaTheme>` `--manga-ink`) */
    color?: string;
    /** Accent highlight color (defaults to `<MangaTheme>` `--manga-accent`) */
    accentColor?: string;
    /** Disables reaction firing when `true`. Default: false */
    disabled?: boolean;
    /** Optional callback invoked whenever the reaction fires */
    onTrigger?: () => void;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles for the outer wrapper */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the outer wrapper */
    ref?: React.Ref<HTMLDivElement>;
}

export const MangaReaction: React.FC<MangaReactionProps> = ({
    children,
    trigger = 'click',
    effect = 'impact',
    sfx,
    shake,
    squash,
    once = false,
    color,
    accentColor,
    disabled = false,
    onTrigger,
    className = '',
    style,
    ref,
}) => {
    const innerRef = useRef<HTMLDivElement>(null);
    const hasFiredRef = useRef(false);

    const shouldShake = shake ?? (effect === 'impact' || effect === 'shock');
    const shouldSquash = squash ?? (effect === 'impact' || effect === 'sparkle');

    const { burst } = useMangaBurst();
    const shakeAnim = useMangaShake({ intensity: 42, duration: 280 });
    const squashAnim = useSquashAndStretch({
        preset: effect === 'sparkle' ? 'jump' : 'impact',
        intensity: 0.75,
        duration: 320,
    });

    const fire = useCallback(
        (coords?: { x: number; y: number }) => {
            if (disabled) return;
            if (once && hasFiredRef.current) return;
            hasFiredRef.current = true;

            burst({
                preset: effect,
                x: coords?.x,
                y: coords?.y,
                element: innerRef.current,
                sfx,
                color,
                accentColor,
            });
            if (shouldShake) shakeAnim.trigger();
            if (shouldSquash) squashAnim.trigger();
            onTrigger?.();
        },
        [
            disabled,
            once,
            burst,
            effect,
            sfx,
            color,
            accentColor,
            shouldShake,
            shouldSquash,
            shakeAnim,
            squashAnim,
            onTrigger,
        ],
    );

    useEffect(() => {
        if (trigger !== 'inView' || disabled) return;
        const el = innerRef.current;
        if (!el || typeof IntersectionObserver === 'undefined') return;

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        fire();
                        if (once) observer.disconnect();
                    }
                }
            },
            { threshold: 0.35 },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [trigger, disabled, once, fire]);

    const setMergedRef = (node: HTMLDivElement | null) => {
        innerRef.current = node;
        if (typeof ref === 'function') {
            ref(node);
        } else if (ref && 'current' in ref) {
            (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }
    };

    const outerClass = [styles.wrapper, shakeAnim.className, className].filter(Boolean).join(' ');
    const innerClass = [styles.inner, squashAnim.className].filter(Boolean).join(' ');

    return (
        <div
            ref={setMergedRef}
            className={outerClass}
            data-manga-reaction={effect}
            data-trigger={trigger}
            style={{ ...shakeAnim.style, ...style }}
            onClick={
                trigger === 'click'
                    ? (e) => {
                          const x = e.clientX || undefined;
                          const y = e.clientY || undefined;
                          fire(x !== undefined && y !== undefined ? { x, y } : undefined);
                      }
                    : undefined
            }
            onMouseEnter={trigger === 'hover' ? () => fire() : undefined}
        >
            <div className={innerClass} style={squashAnim.style}>
                {children}
            </div>
        </div>
    );
};
