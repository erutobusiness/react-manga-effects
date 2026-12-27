import { render, fireEvent, cleanup, act } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { IrisWipe } from './IrisWipe';

afterEach(cleanup);

const root = (c: HTMLElement) => c.firstElementChild as HTMLElement;

describe('IrisWipe', () => {
    it('renders its children', () => {
        const { getByText } = render(
            <IrisWipe isOpen>
                <span>inside</span>
            </IrisWipe>,
        );
        expect(getByText('inside')).toBeInTheDocument();
    });

    it('exposes the open state as data-state', () => {
        const { container, rerender } = render(<IrisWipe isOpen>x</IrisWipe>);
        expect(root(container).getAttribute('data-state')).toBe('open');

        rerender(<IrisWipe isOpen={false}>x</IrisWipe>);
        expect(root(container).getAttribute('data-state')).toBe('closed');
    });

    it('publishes center, duration and easing as CSS custom properties', () => {
        const { container } = render(
            <IrisWipe isOpen center={{ x: 10, y: 90 }} duration={250} easing="linear">
                x
            </IrisWipe>,
        );
        const style = root(container).style;
        expect(style.getPropertyValue('--iris-cx')).toBe('10%');
        expect(style.getPropertyValue('--iris-cy')).toBe('90%');
        expect(style.getPropertyValue('--iris-duration')).toBe('250ms');
        expect(style.getPropertyValue('--iris-easing')).toBe('linear');
    });

    it('maps easing presets to CSS timing functions', () => {
        for (const [preset, css] of [
            ['easeIn', 'ease-in'],
            ['easeOut', 'ease-out'],
            ['easeInOut', 'ease-in-out'],
        ] as const) {
            const { container, unmount } = render(
                <IrisWipe isOpen easing={preset}>
                    x
                </IrisWipe>,
            );
            expect(root(container).style.getPropertyValue('--iris-easing')).toBe(css);
            unmount();
        }
    });

    it('keeps a caller className alongside its own', () => {
        const { container } = render(
            <IrisWipe isOpen className="caller-supplied">
                x
            </IrisWipe>,
        );
        expect(root(container).className).toContain('iris-wipe');
        expect(root(container).className).toContain('caller-supplied');
    });

    it('calls onComplete when the clip-path transition ends', () => {
        const onComplete = vi.fn();
        const { container } = render(
            <IrisWipe isOpen onComplete={onComplete}>
                x
            </IrisWipe>,
        );

        fireEvent.transitionEnd(root(container), { propertyName: 'clip-path' });
        expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it('ignores transitions of other properties', () => {
        const onComplete = vi.fn();
        const { container } = render(
            <IrisWipe isOpen onComplete={onComplete}>
                x
            </IrisWipe>,
        );

        fireEvent.transitionEnd(root(container), { propertyName: 'opacity' });
        expect(onComplete).not.toHaveBeenCalled();

        // Positive control: without this the test would also pass when the
        // handler is never wired up at all.
        fireEvent.transitionEnd(root(container), { propertyName: 'clip-path' });
        expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it('does not throw when onComplete is omitted', () => {
        const { container } = render(<IrisWipe isOpen>x</IrisWipe>);
        expect(() =>
            fireEvent.transitionEnd(root(container), { propertyName: 'clip-path' }),
        ).not.toThrow();
    });

    it('supports custom JS easing functions via CSS linear() sampling', () => {
        const { container } = render(
            <IrisWipe isOpen easing={(t) => t * t}>
                x
            </IrisWipe>,
        );
        expect(root(container).style.getPropertyValue('--iris-easing')).toMatch(/^linear\(/);
    });

    it('pauses at holdAt for holdDuration before completing when isOpen toggles', () => {
        vi.useFakeTimers();
        try {
            const onComplete = vi.fn();
            const { container, rerender } = render(
                <IrisWipe
                    isOpen
                    duration={800}
                    holdAt={20}
                    holdDuration={500}
                    onComplete={onComplete}
                >
                    x
                </IrisWipe>,
            );
            expect(root(container).getAttribute('data-state')).toBe('open');

            rerender(
                <IrisWipe
                    isOpen={false}
                    duration={800}
                    holdAt={20}
                    holdDuration={500}
                    onComplete={onComplete}
                >
                    x
                </IrisWipe>,
            );

            // Stage 1: moves to hold state with half duration
            expect(root(container).getAttribute('data-state')).toBe('hold');
            expect(root(container).style.getPropertyValue('--iris-hold-radius')).toBe('20%');
            expect(root(container).style.getPropertyValue('--iris-duration')).toBe('400ms');

            // Stage 1 transition completes -> enters hold pause
            fireEvent.transitionEnd(root(container), { propertyName: 'clip-path' });
            expect(root(container).getAttribute('data-holding')).toBe('true');
            expect(onComplete).not.toHaveBeenCalled();

            // Hold duration elapses -> resumes to closed
            act(() => {
                vi.advanceTimersByTime(500);
            });
            expect(root(container).getAttribute('data-state')).toBe('closed');
            expect(root(container).getAttribute('data-holding')).toBeNull();

            // Stage 2 transition completes -> calls onComplete once
            fireEvent.transitionEnd(root(container), { propertyName: 'clip-path' });
            expect(onComplete).toHaveBeenCalledTimes(1);
        } finally {
            vi.useRealTimers();
        }
    });
});
