import React, { createRef } from 'react';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { BetaFlash } from './BetaFlash';
import { SparkleAura } from './SparkleAura';
import { MangaAura } from './MangaAura';
import { MangaTheme } from './MangaTheme';
import { ManpuAnchor } from './ManpuAnchor';
import { MangaReaction } from './MangaReaction';
import { SpeechBubble } from './SpeechBubble';
import { useMangaBurst } from '../hooks/useMangaBurst';

afterEach(() => {
    cleanup();
    document.querySelectorAll('[data-manga-burst-overlay]').forEach((el) => el.remove());
});

describe('Japanese manga decorative backgrounds (BetaFlash, SparkleAura, MangaAura)', () => {
    it('renders BetaFlash with white burst core and dark piercing wedges', () => {
        const ref = createRef<HTMLDivElement>();
        const { container, getByText } = render(
            <BetaFlash ref={ref} rayCount={64} animated>
                <span>SHOCK!</span>
            </BetaFlash>,
        );
        expect(getByText('SHOCK!')).toBeInTheDocument();
        expect(ref.current).toBe(container.firstElementChild);
        expect(container.querySelectorAll('svg path').length).toBeGreaterThan(10);
    });

    it('renders SparkleAura across shoujo, sparkles, and fireflies variants', () => {
        for (const variant of ['shoujo', 'sparkles', 'fireflies'] as const) {
            const { container, unmount } = render(
                <SparkleAura variant={variant} density={50}>
                    <span>Glow</span>
                </SparkleAura>,
            );
            expect(container.firstElementChild?.getAttribute('data-variant')).toBe(variant);
            expect(container.querySelector('svg')).not.toBeNull();
            unmount();
        }
    });

    it('renders MangaAura across menacing, fire, and gloom variants', () => {
        for (const variant of ['menacing', 'fire', 'gloom'] as const) {
            const { container, unmount } = render(
                <MangaAura variant={variant} intensity={70}>
                    <span>Aura</span>
                </MangaAura>,
            );
            expect(container.firstElementChild?.getAttribute('data-variant')).toBe(variant);
            expect(container.querySelectorAll('svg path').length).toBeGreaterThan(8);
            unmount();
        }
    });
});

describe('DX wrappers, theme, React 19 refs, and useMangaBurst', () => {
    it('applies CSS custom properties via MangaTheme and passes ref through SpeechBubble', () => {
        const themeRef = createRef<HTMLDivElement>();
        const bubbleRef = createRef<HTMLDivElement>();
        const { getByText } = render(
            <MangaTheme ref={themeRef} preset="shoujo" accent="#ff0080">
                <SpeechBubble ref={bubbleRef}>テーマ反映！</SpeechBubble>
            </MangaTheme>,
        );
        expect(getByText('テーマ反映！')).toBeInTheDocument();
        expect(themeRef.current?.getAttribute('data-manga-theme')).toBe('shoujo');
        expect(themeRef.current?.style.getPropertyValue('--manga-accent')).toBe('#ff0080');
        expect(bubbleRef.current?.getAttribute('data-variant')).toBe('normal');
    });

    it('anchors marks around target UI with ManpuAnchor and respects show toggle', () => {
        const { getByText, queryByTestId, rerender } = render(
            <ManpuAnchor mark={<span data-testid="mark">!</span>} position="top-right" show>
                <button type="button">Target</button>
            </ManpuAnchor>,
        );
        expect(getByText('Target')).toBeInTheDocument();
        expect(queryByTestId('mark')).not.toBeNull();

        rerender(
            <ManpuAnchor mark={<span data-testid="mark">!</span>} position="top-right" show={false}>
                <button type="button">Target</button>
            </ManpuAnchor>,
        );
        expect(queryByTestId('mark')).toBeNull();
    });

    it('fires MangaReaction on click/hover and respects once and disabled flags', () => {
        const onTrigger = vi.fn();
        const { getByRole, rerender } = render(
            <MangaReaction trigger="click" effect="impact" sfx="ドン!!" once onTrigger={onTrigger}>
                <button type="button">Strike</button>
            </MangaReaction>,
        );
        fireEvent.click(getByRole('button', { name: 'Strike' }));
        fireEvent.click(getByRole('button', { name: 'Strike' }));
        expect(onTrigger).toHaveBeenCalledTimes(1);

        const onHover = vi.fn();
        rerender(
            <MangaReaction trigger="hover" effect="sparkle" disabled onTrigger={onHover}>
                <button type="button">Disabled</button>
            </MangaReaction>,
        );
        fireEvent.mouseEnter(getByRole('button', { name: 'Disabled' }));
        expect(onHover).not.toHaveBeenCalled();
    });

    it('creates and cleanly removes the pointer-events-none overlay canvas in useMangaBurst', () => {
        const BurstHarness: React.FC = () => {
            const { burst, clear } = useMangaBurst();
            return (
                <>
                    <button
                        type="button"
                        onClick={() =>
                            burst({
                                preset: 'impact',
                                x: 100,
                                y: 100,
                                sfx: 'ドン!!',
                                respectReducedMotion: false,
                            })
                        }
                    >
                        Fire
                    </button>
                    <button type="button" onClick={clear}>
                        Clear
                    </button>
                </>
            );
        };

        const { getByRole, unmount } = render(<BurstHarness />);
        fireEvent.click(getByRole('button', { name: 'Fire' }));
        const overlay = document.querySelector(
            '[data-manga-burst-overlay="true"]',
        ) as HTMLCanvasElement | null;
        expect(overlay).not.toBeNull();
        expect(overlay?.style.pointerEvents).toBe('none');

        fireEvent.click(getByRole('button', { name: 'Clear' }));
        expect(document.querySelector('[data-manga-burst-overlay="true"]')).toBeNull();

        fireEvent.click(getByRole('button', { name: 'Fire' }));
        expect(document.querySelector('[data-manga-burst-overlay="true"]')).not.toBeNull();
        unmount();
        expect(document.querySelector('[data-manga-burst-overlay="true"]')).toBeNull();
    });
});
