import { render, cleanup, act } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { ScreenShake } from './ScreenShake';

afterEach(() => {
    cleanup();
    vi.useRealTimers();
});

describe('ScreenShake', () => {
    it('shakes for the configured duration and invokes onComplete', () => {
        vi.useFakeTimers();
        const onComplete = vi.fn();
        const { container } = render(
            <ScreenShake active intensity={60} duration={300} onComplete={onComplete}>
                <div>BOOM</div>
            </ScreenShake>,
        );
        const root = container.firstElementChild as HTMLElement;
        expect(root.getAttribute('data-shaking')).toBe('true');

        act(() => {
            vi.advanceTimersByTime(300);
        });
        expect(root.getAttribute('data-shaking')).toBe('false');
        expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it('re-triggers a burst when trigger prop increments', () => {
        vi.useFakeTimers();
        const onComplete = vi.fn();
        const { container, rerender } = render(
            <ScreenShake active duration={200} trigger={1} onComplete={onComplete}>
                <span>hit</span>
            </ScreenShake>,
        );
        const root = container.firstElementChild as HTMLElement;
        act(() => {
            vi.advanceTimersByTime(200);
        });
        expect(root.getAttribute('data-shaking')).toBe('false');

        rerender(
            <ScreenShake active duration={200} trigger={2} onComplete={onComplete}>
                <span>hit</span>
            </ScreenShake>,
        );
        expect(root.getAttribute('data-shaking')).toBe('true');

        act(() => {
            vi.advanceTimersByTime(200);
        });
        expect(onComplete).toHaveBeenCalledTimes(2);
    });

    it('keeps shaking continuously when loop is enabled and stops when inactive', () => {
        vi.useFakeTimers();
        const { container, rerender } = render(
            <ScreenShake active loop direction="horizontal" intensity={50}>
                <span>rumble</span>
            </ScreenShake>,
        );
        const root = container.firstElementChild as HTMLElement;
        act(() => {
            vi.advanceTimersByTime(5000);
        });
        expect(root.getAttribute('data-shaking')).toBe('true');
        expect(root.getAttribute('data-direction')).toBe('horizontal');

        rerender(
            <ScreenShake active={false} loop direction="horizontal" intensity={50}>
                <span>rumble</span>
            </ScreenShake>,
        );
        expect(root.getAttribute('data-shaking')).toBe('false');
    });
});
