import React, { createRef } from 'react';
import { act, render, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { BetaFlash } from './BetaFlash';
import { SparkleAura } from './SparkleAura';
import { MangaAura } from './MangaAura';
import { ImpactFrame } from './ImpactFrame';
import { MangaToneFilter } from './MangaToneFilter';
import { MangaTheme } from './MangaTheme';
import { ManpuAnchor } from './ManpuAnchor';
import { MangaReaction } from './MangaReaction';
import { SpeechBubble } from './SpeechBubble';
import { IrisWipe } from './IrisWipe';
import { SpeedLines } from './SpeedLines';
import { LinearSpeedLines } from './LinearSpeedLines';
import { ScreenTone } from './ScreenTone';
import { PanelLayout, MangaPanel } from './PanelLayout';
import { HalftoneWipe, SlashCut, PanelSlide, PageTurn, PaperTear, FlashFade } from './Transitions';
import { useMangaBurst } from '../hooks/useMangaBurst';

afterEach(() => {
    cleanup();
    vi.useRealTimers();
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

describe('ImpactFrame and MangaToneFilter', () => {
    it('renders ImpactFrame presets, fires onComplete after single beat, and supports holdPreview', () => {
        vi.useFakeTimers();
        const onComplete = vi.fn();
        const ref = createRef<HTMLDivElement>();
        const { container, rerender } = render(
            <ImpactFrame ref={ref} active variant="shatter" duration={220} onComplete={onComplete}>
                <span>Strike</span>
            </ImpactFrame>,
        );
        expect(ref.current).toBe(container.firstElementChild);
        expect(ref.current?.getAttribute('data-active')).toBe('true');
        expect(container.querySelectorAll('svg path').length).toBeGreaterThan(10);

        act(() => {
            vi.advanceTimersByTime(220);
        });
        expect(onComplete).toHaveBeenCalledTimes(1);
        expect(ref.current?.getAttribute('data-active')).toBe('false');

        rerender(
            <ImpactFrame variant="flash" holdPreview>
                <span>Hold</span>
            </ImpactFrame>,
        );
        expect(container.firstElementChild?.getAttribute('data-active')).toBe('true');
    });

    it('renders MangaToneFilter across ink, halftone, duotone, and sketch presets', () => {
        for (const preset of ['ink', 'halftone', 'duotone', 'sketch'] as const) {
            const ref = createRef<HTMLDivElement>();
            const { container, unmount } = render(
                <MangaToneFilter ref={ref} preset={preset} framed>
                    <div>Artwork</div>
                </MangaToneFilter>,
            );
            expect(ref.current).toBe(container.firstElementChild);
            expect(ref.current?.getAttribute('data-preset')).toBe(preset);
            expect(container.querySelector('filter')).not.toBeNull();
            expect(container.querySelector('pattern')).not.toBeNull();
            unmount();
        }
    });

    it('forwards React 19 ref consistently across core effects, layout, and transitions', () => {
        const refs = Array.from({ length: 11 }, () => createRef<HTMLDivElement>());
        render(
            <div>
                <IrisWipe ref={refs[0]} isOpen>
                    <span>a</span>
                </IrisWipe>
                <SpeedLines ref={refs[1]} />
                <LinearSpeedLines ref={refs[2]} />
                <ScreenTone ref={refs[3]} />
                <PanelLayout ref={refs[4]}>
                    <MangaPanel ref={refs[5]}>p</MangaPanel>
                </PanelLayout>
                <HalftoneWipe ref={refs[6]} isOpen>
                    <span>h</span>
                </HalftoneWipe>
                <SlashCut ref={refs[7]} isOpen>
                    <span>s</span>
                </SlashCut>
                <PanelSlide ref={refs[8]} isOpen>
                    <span>ps</span>
                </PanelSlide>
                <PageTurn
                    ref={refs[9]}
                    isFlipped={false}
                    front={<span>f</span>}
                    back={<span>b</span>}
                />
                <PaperTear ref={refs[10]} isOpen>
                    <span>pt</span>
                </PaperTear>
            </div>,
        );
        for (const r of refs) {
            expect(r.current).toBeInstanceOf(HTMLDivElement);
        }

        const flashRef = createRef<HTMLDivElement>();
        render(
            <FlashFade ref={flashRef} active={false}>
                <span>ff</span>
            </FlashFade>,
        );
        expect(flashRef.current).toBeInstanceOf(HTMLDivElement);
    });
});
