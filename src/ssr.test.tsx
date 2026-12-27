import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, it, expect, vi } from 'vitest';
import {
    SpeedLines,
    ConcentrationLines,
    LinearSpeedLines,
    BetaFlash,
    SparkleAura,
    MangaAura,
    ImpactFrame,
    MangaToneFilter,
    IrisWipe,
    ScreenShake,
    Onomatopoeia,
    SpeechBubble,
    ScreenTone,
    PanelLayout,
    MangaPanel,
    MangaTheme,
    ManpuAnchor,
    MangaReaction,
    HalftoneWipe,
    FlashFade,
    SlashCut,
    PanelSlide,
    PageTurn,
    PaperTear,
    HeartMark,
    AngerMark,
    SweatMark,
    MoyamoyaMark,
    TearMark,
    SparkleMark,
    ShockMark,
    SleepBubble,
    ExclamationMark,
    QuestionMark,
    BlushMark,
    LightbulbMark,
    MusicNoteMark,
    BrokenHeartMark,
    useMangaShake,
    useSquashAndStretch,
    useMangaBurst,
} from './index';

/**
 * Normalizes React.useId() generated tokens (`_R_..._` or `:r0:`) so two independent
 * SSR render passes can be asserted identical (zero hydration mismatch risk).
 */
const normalizeUseIds = (html: string): string =>
    html
        .replace(/_[rR][a-zA-Z0-9]+_/g, '__UID__')
        .replace(/:[rR][a-zA-Z0-9]+:/g, '__UID__')
        .replace(/(?:id|url\(#)([a-zA-Z0-9_-]+)-_[^)"']+/g, (m) =>
            m.replace(/-_[^)"']+/, '-__UID__'),
        );

const HooksProbe: React.FC = () => {
    const shake = useMangaShake();
    const squash = useSquashAndStretch();
    const burst = useMangaBurst();
    return (
        <div className={`${shake.className} ${squash.className}`} data-burst={typeof burst.burst}>
            Hooks SSR OK
        </div>
    );
};

const SSR_CASES: Array<[string, () => React.ReactElement]> = [
    ['SpeedLines', () => <SpeedLines />],
    ['ConcentrationLines', () => <ConcentrationLines preset="anime" />],
    ['LinearSpeedLines', () => <LinearSpeedLines angle={-15} />],
    ['BetaFlash', () => <BetaFlash>ガーン!!</BetaFlash>],
    ['SparkleAura', () => <SparkleAura variant="shoujo">キラッ</SparkleAura>],
    ['MangaAura', () => <MangaAura variant="menacing">ゴゴゴ</MangaAura>],
    [
        'ImpactFrame',
        () => (
            <ImpactFrame variant="shatter" holdPreview>
                一閃!!
            </ImpactFrame>
        ),
    ],
    ['MangaToneFilter', () => <MangaToneFilter preset="duotone">Portrait</MangaToneFilter>],
    ['IrisWipe', () => <IrisWipe isOpen>Scene</IrisWipe>],
    ['ScreenShake', () => <ScreenShake active={false}>Box</ScreenShake>],
    ['Onomatopoeia', () => <Onomatopoeia text="ドン!!" roughInk />],
    [
        'SpeechBubble (horizontal)',
        () => <SpeechBubble variant="normal">次は俺の番だ！</SpeechBubble>,
    ],
    [
        'SpeechBubble (vertical)',
        () => (
            <SpeechBubble variant="shout" writingMode="vertical">
                なんだとッ！？
            </SpeechBubble>
        ),
    ],
    ['ScreenTone (dots)', () => <ScreenTone pattern="dots">Tone</ScreenTone>],
    ['ScreenTone (noise)', () => <ScreenTone pattern="noise">Grain</ScreenTone>],
    [
        'PanelLayout & MangaPanel',
        () => (
            <PanelLayout columns={2}>
                <MangaPanel clip="slant-left">P1</MangaPanel>
                <MangaPanel skew={-6}>P2</MangaPanel>
            </PanelLayout>
        ),
    ],
    [
        'MangaTheme',
        () => (
            <MangaTheme preset="dark">
                <SpeechBubble>Dark mode</SpeechBubble>
            </MangaTheme>
        ),
    ],
    [
        'ManpuAnchor',
        () => (
            <ManpuAnchor mark={<SweatMark size={32} />} position="top-right">
                <button type="button">Btn</button>
            </ManpuAnchor>
        ),
    ],
    [
        'MangaReaction',
        () => (
            <MangaReaction trigger="click" effect="impact" sfx="ドン!!">
                <button type="button">Tap</button>
            </MangaReaction>
        ),
    ],
    ['HalftoneWipe', () => <HalftoneWipe isOpen>Scene</HalftoneWipe>],
    ['FlashFade', () => <FlashFade active={false}>Scene</FlashFade>],
    ['SlashCut', () => <SlashCut isOpen>Scene</SlashCut>],
    ['PanelSlide', () => <PanelSlide isOpen>Scene</PanelSlide>],
    ['PageTurn', () => <PageTurn isFlipped={false} front={<div>F</div>} back={<div>B</div>} />],
    ['PaperTear', () => <PaperTear isOpen>Scene</PaperTear>],
    ['HeartMark', () => <HeartMark mode="3d" variant="beat" />],
    ['AngerMark', () => <AngerMark mode="3d" />],
    ['SweatMark', () => <SweatMark mode="3d" />],
    ['MoyamoyaMark', () => <MoyamoyaMark mode="3d" />],
    ['TearMark', () => <TearMark mode="3d" />],
    ['SparkleMark', () => <SparkleMark mode="3d" />],
    ['ShockMark', () => <ShockMark mode="3d" />],
    ['SleepBubble', () => <SleepBubble mode="3d" />],
    ['ExclamationMark', () => <ExclamationMark mode="3d" symbol="!?" />],
    ['QuestionMark', () => <QuestionMark mode="3d" />],
    ['BlushMark', () => <BlushMark mode="3d" />],
    ['LightbulbMark', () => <LightbulbMark mode="3d" />],
    ['MusicNoteMark', () => <MusicNoteMark mode="3d" />],
    ['BrokenHeartMark', () => <BrokenHeartMark mode="3d" />],
    ['Hooks (useMangaShake / useSquashAndStretch / useMangaBurst)', () => <HooksProbe />],
];

describe('SSR compatibility and deterministic markup (all 37 components + 3 hooks)', () => {
    it.each(SSR_CASES)(
        'renders %s deterministically via renderToString without errors',
        (_name, factory) => {
            const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
            try {
                const first = renderToString(factory());
                const second = renderToString(factory());
                expect(first.length).toBeGreaterThan(0);
                expect(normalizeUseIds(first)).toBe(normalizeUseIds(second));
                expect(errorSpy).not.toHaveBeenCalled();
            } finally {
                errorSpy.mockRestore();
            }
        },
    );
});
