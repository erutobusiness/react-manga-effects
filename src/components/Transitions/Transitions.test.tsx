import { render, cleanup, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { HalftoneWipe, FlashFade, SlashCut, PanelSlide, PageTurn, PaperTear } from './index';

afterEach(() => {
    cleanup();
    vi.useRealTimers();
});

describe('HalftoneWipe', () => {
    it('renders dot grid and fires onComplete when isOpen toggles', () => {
        vi.useFakeTimers();
        const onComplete = vi.fn();
        const { container, rerender } = render(
            <HalftoneWipe isOpen columns={6} rows={4} duration={500} onComplete={onComplete}>
                <span>Page</span>
            </HalftoneWipe>,
        );
        expect(container.querySelectorAll('circle')).toHaveLength(24);
        expect(onComplete).not.toHaveBeenCalled();

        rerender(
            <HalftoneWipe
                isOpen={false}
                columns={6}
                rows={4}
                duration={500}
                onComplete={onComplete}
            >
                <span>Page</span>
            </HalftoneWipe>,
        );
        expect((container.firstElementChild as HTMLElement).getAttribute('data-state')).toBe(
            'closed',
        );
        act(() => {
            vi.advanceTimersByTime(500);
        });
        expect(onComplete).toHaveBeenCalledTimes(1);
    });
});

describe('FlashFade', () => {
    it('runs rising -> onPeak -> fading -> onComplete sequence', () => {
        vi.useFakeTimers();
        const onPeak = vi.fn();
        const onComplete = vi.fn();
        const { container } = render(
            <FlashFade active duration={1000} onPeak={onPeak} onComplete={onComplete}>
                <span>Memory</span>
            </FlashFade>,
        );
        const root = container.firstElementChild as HTMLElement;
        expect(root.getAttribute('data-phase')).toBe('rising');

        act(() => {
            vi.advanceTimersByTime(350);
        });
        expect(onPeak).toHaveBeenCalledTimes(1);
        expect(root.getAttribute('data-phase')).toBe('fading');

        act(() => {
            vi.advanceTimersByTime(650);
        });
        expect(onComplete).toHaveBeenCalledTimes(1);
        expect(root.getAttribute('data-phase')).toBe('idle');
    });
});

describe('SlashCut', () => {
    it('tracks open/closed state and calls onComplete when transform transition finishes', () => {
        const onComplete = vi.fn();
        const { container, rerender } = render(
            <SlashCut isOpen={false} angle={-15} onComplete={onComplete}>
                <span>Duel</span>
            </SlashCut>,
        );
        const root = container.firstElementChild as HTMLElement;
        expect(root.getAttribute('data-state')).toBe('closed');

        rerender(
            <SlashCut isOpen angle={-15} onComplete={onComplete}>
                <span>Duel</span>
            </SlashCut>,
        );
        expect(root.getAttribute('data-state')).toBe('open');
        const overlay = root.children[1] as HTMLElement;
        const topHalf = overlay.children[0] as HTMLElement;
        fireEvent.transitionEnd(topHalf, { propertyName: 'transform' });
        expect(onComplete).toHaveBeenCalledTimes(1);
    });
});

describe('PanelSlide', () => {
    it('reflects state and direction and fires onComplete on transform transition end', () => {
        const onComplete = vi.fn();
        const { container } = render(
            <PanelSlide isOpen direction="right" onComplete={onComplete}>
                <span>Next Panel</span>
            </PanelSlide>,
        );
        const root = container.firstElementChild as HTMLElement;
        expect(root.getAttribute('data-state')).toBe('open');
        expect(root.getAttribute('data-direction')).toBe('right');

        fireEvent.transitionEnd(root.firstElementChild as HTMLElement, {
            propertyName: 'transform',
        });
        expect(onComplete).toHaveBeenCalledTimes(1);
    });
});

describe('PageTurn', () => {
    it('renders front and back faces and invokes onComplete on flip', () => {
        const onComplete = vi.fn();
        const { container, getByText } = render(
            <PageTurn
                isFlipped
                direction="rtl"
                front={<div>Front Page</div>}
                back={<div>Back Page</div>}
                onComplete={onComplete}
            />,
        );
        expect(getByText('Front Page')).toBeInTheDocument();
        expect(getByText('Back Page')).toBeInTheDocument();
        const root = container.firstElementChild as HTMLElement;
        expect(root.getAttribute('data-flipped')).toBe('true');
        expect(root.getAttribute('data-direction')).toBe('rtl');

        fireEvent.transitionEnd(root.firstElementChild as HTMLElement, {
            propertyName: 'transform',
        });
        expect(onComplete).toHaveBeenCalledTimes(1);
    });
});

describe('PaperTear', () => {
    it('reflects open/closed state and triggers onComplete on left half transform end', () => {
        const onComplete = vi.fn();
        const { container } = render(
            <PaperTear isOpen paperColor="#1e293b" tearEdgeColor="#ffffff" onComplete={onComplete}>
                <span>Revealed</span>
            </PaperTear>,
        );
        const root = container.firstElementChild as HTMLElement;
        expect(root.getAttribute('data-state')).toBe('open');
        const overlay = root.children[1] as HTMLElement;
        fireEvent.transitionEnd(overlay.children[0] as HTMLElement, { propertyName: 'transform' });
        expect(onComplete).toHaveBeenCalledTimes(1);
    });
});
