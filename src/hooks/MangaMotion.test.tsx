import { render, cleanup, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { useMangaShake, useSquashAndStretch } from './index';

afterEach(() => {
    cleanup();
    vi.useRealTimers();
});

const ShakeDemo = () => {
    const shake = useMangaShake({ intensity: 70, duration: 250, direction: 'horizontal' });
    return (
        <div>
            <div
                data-testid="target"
                data-shaking={String(shake.isShaking)}
                className={shake.className}
                style={shake.style}
            >
                Target
            </div>
            <button type="button" onClick={shake.trigger}>
                Shake
            </button>
            <button type="button" onClick={shake.stop}>
                Stop
            </button>
        </div>
    );
};

const SquashDemo = () => {
    const squash = useSquashAndStretch({ preset: 'jump', intensity: 1.2, duration: 300 });
    return (
        <div>
            <div
                data-testid="box"
                data-animating={String(squash.isAnimating)}
                className={squash.className}
                style={squash.style}
            >
                Box
            </div>
            <button type="button" onClick={squash.trigger}>
                Jump
            </button>
        </div>
    );
};

describe('MangaMotion hooks', () => {
    it('useMangaShake triggers, stops early, and auto-resets after duration', () => {
        vi.useFakeTimers();
        const { getByTestId, getByText } = render(<ShakeDemo />);
        const target = getByTestId('target');
        expect(target.getAttribute('data-shaking')).toBe('false');

        fireEvent.click(getByText('Shake'));
        expect(target.getAttribute('data-shaking')).toBe('true');

        fireEvent.click(getByText('Stop'));
        expect(target.getAttribute('data-shaking')).toBe('false');

        fireEvent.click(getByText('Shake'));
        act(() => {
            vi.advanceTimersByTime(250);
        });
        expect(target.getAttribute('data-shaking')).toBe('false');
    });

    it('useSquashAndStretch plays for configured duration and resets', () => {
        vi.useFakeTimers();
        const { getByTestId, getByText } = render(<SquashDemo />);
        const box = getByTestId('box');
        expect(box.getAttribute('data-animating')).toBe('false');

        fireEvent.click(getByText('Jump'));
        expect(box.getAttribute('data-animating')).toBe('true');
        expect(box.style.getPropertyValue('--hook-ss-duration')).toBe('300ms');

        act(() => {
            vi.advanceTimersByTime(300);
        });
        expect(box.getAttribute('data-animating')).toBe('false');
    });
});
