import { render, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { useAnimationLoop } from './useAnimationLoop';

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

const Harness = ({ cb, active }: { cb: (dt: number) => void; active: boolean }) => {
    useAnimationLoop(cb, active);
    return null;
};

describe('useAnimationLoop', () => {
    it('invokes callback with frame delta while active and cancels on unmount', () => {
        const frames: FrameRequestCallback[] = [];
        let nextId = 1;
        const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((fn) => {
            frames.push(fn);
            return nextId++;
        });
        const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

        const cb = vi.fn();
        const { unmount } = render(<Harness cb={cb} active />);

        expect(rafSpy).toHaveBeenCalledTimes(1);
        // First tick records baseline timestamp
        frames[0](100);
        expect(cb).not.toHaveBeenCalled();
        // Second tick passes deltaTime
        frames[1](116);
        expect(cb).toHaveBeenCalledWith(16);

        unmount();
        expect(cancelSpy).toHaveBeenCalled();
    });

    it('does not schedule animation frames when inactive', () => {
        const rafSpy = vi.spyOn(window, 'requestAnimationFrame');
        render(<Harness cb={() => {}} active={false} />);
        expect(rafSpy).not.toHaveBeenCalled();
    });
});
