import type { Meta, StoryObj } from '@storybook/react';
import { useState, type CSSProperties } from 'react';
import {
    PanelLayout,
    MangaPanel,
    ScreenTone,
    ConcentrationLines,
    LinearSpeedLines,
    BetaFlash,
    SparkleAura,
    MangaAura,
    ImpactFrame,
    MangaTheme,
    MangaReaction,
    ManpuAnchor,
    Onomatopoeia,
    SpeechBubble,
    ScreenShake,
    IrisWipe,
    PaperTear,
    SlashCut,
    FlashFade,
    PageTurn,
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
    useSquashAndStretch,
    type MangaThemePreset,
} from '../index';

const controlBtnStyle = (active = false): CSSProperties => ({
    padding: '7px 13px',
    border: '2.5px solid #111',
    background: active ? '#111' : '#fff',
    color: active ? '#fff' : '#111',
    fontWeight: 800,
    fontSize: '0.84rem',
    cursor: 'pointer',
    boxShadow: '3px 3px 0 rgba(17, 17, 17, 0.25)',
});

const InteractiveMangaPageComponent = () => {
    const [themePreset, setThemePreset] = useState<MangaThemePreset>('monochrome');
    const [shakeToken, setShakeToken] = useState(0);
    const [impactToken, setImpactToken] = useState(0);
    const [flashToken, setFlashToken] = useState(0);
    const [irisOpen, setIrisOpen] = useState(true);
    const [slashOpen, setSlashOpen] = useState(true);
    const [tearOpen, setTearOpen] = useState(true);
    const [betaClimax, setBetaClimax] = useState(false);
    const [flipped, setFlipped] = useState(false);
    const [mode3d, setMode3d] = useState(true);
    const heroSquash = useSquashAndStretch({ preset: 'impact', intensity: 1.3, duration: 420 });

    const manpuMode = mode3d ? '3d' : '2d';
    const themeOptions: Array<{ id: MangaThemePreset; label: string }> = [
        { id: 'monochrome', label: 'モノクロ' },
        { id: 'shonen', label: '少年誌' },
        { id: 'shoujo', label: '少女漫画' },
        { id: 'cyber', label: 'サイバー' },
        { id: 'dark', label: 'ダーク' },
    ];

    return (
        <MangaTheme preset={themePreset}>
            <div
                style={{
                    maxWidth: 980,
                    margin: '0 auto',
                    padding: '16px 12px 28px',
                    fontFamily: 'var(--manga-font, system-ui, -apple-system, sans-serif)',
                }}
            >
                {/* Header & interactive trigger bar */}
                <div
                    style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        marginBottom: 14,
                        padding: '12px 16px',
                        border: '4px solid var(--manga-ink, #111)',
                        background: 'var(--manga-paper, #fffdf7)',
                        boxShadow: '6px 6px 0 var(--manga-ink, #111)',
                    }}
                >
                    <div>
                        <div
                            style={{ fontWeight: 900, fontSize: '1.2rem', letterSpacing: '0.03em' }}
                        >
                            react-manga-effects — Interactive Manga Page
                        </div>
                        <div style={{ fontSize: '0.8rem', opacity: 0.78 }}>
                            37 components &amp; 3 hooks composed into a live comic showcase. Switch
                            themes or click any trigger to play.
                        </div>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {themeOptions.map((t) => (
                            <button
                                key={t.id}
                                type="button"
                                style={controlBtnStyle(themePreset === t.id)}
                                onClick={() => setThemePreset(t.id)}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, width: '100%' }}>
                        <button
                            type="button"
                            style={controlBtnStyle()}
                            onClick={() => {
                                setShakeToken((n) => n + 1);
                                heroSquash.trigger();
                            }}
                        >
                            Impact Shake!
                        </button>
                        <button
                            type="button"
                            style={controlBtnStyle()}
                            onClick={() => setImpactToken((n) => n + 1)}
                        >
                            Impact Frame!
                        </button>
                        <button
                            type="button"
                            style={controlBtnStyle(betaClimax)}
                            onClick={() => setBetaClimax((v) => !v)}
                        >
                            {betaClimax ? 'BG: BetaFlash' : 'BG: Anime Lines'}
                        </button>
                        <button
                            type="button"
                            style={controlBtnStyle()}
                            onClick={() => setFlashToken((n) => n + 1)}
                        >
                            Whiteout
                        </button>
                        <button
                            type="button"
                            style={controlBtnStyle(!irisOpen)}
                            onClick={() => setIrisOpen((v) => !v)}
                        >
                            Iris (Tame)
                        </button>
                        <button
                            type="button"
                            style={controlBtnStyle(!slashOpen)}
                            onClick={() => setSlashOpen((v) => !v)}
                        >
                            Slash Cut
                        </button>
                        <button
                            type="button"
                            style={controlBtnStyle(!tearOpen)}
                            onClick={() => setTearOpen((v) => !v)}
                        >
                            Paper Tear
                        </button>
                        <button
                            type="button"
                            style={controlBtnStyle(flipped)}
                            onClick={() => setFlipped((v) => !v)}
                        >
                            Flip Page
                        </button>
                        <button
                            type="button"
                            style={controlBtnStyle(mode3d)}
                            onClick={() => setMode3d((v) => !v)}
                        >
                            Manpu: {mode3d ? '3D' : '2D'}
                        </button>
                    </div>
                </div>

                <ImpactFrame
                    active={impactToken > 0}
                    trigger={impactToken}
                    variant="shatter"
                    duration={260}
                    style={{ display: 'block', width: '100%' }}
                >
                    <FlashFade active={flashToken > 0} trigger={flashToken} duration={650}>
                        <ScreenShake
                            active={shakeToken > 0}
                            trigger={shakeToken}
                            intensity={55}
                            duration={420}
                        >
                            <PanelLayout
                                columns="1.12fr 1fr"
                                gutter={14}
                                borderWidth={4}
                                padding={14}
                            >
                                {/* Panel 1: Ominous setup with MangaAura + ScreenTone + Thought SpeechBubble + Vertical Rumble + Manpu */}
                                <MangaPanel
                                    clip="trapezoid-bottom"
                                    background="#fffbeb"
                                    style={{ minHeight: 244 }}
                                >
                                    <IrisWipe
                                        isOpen={irisOpen}
                                        duration={1000}
                                        holdAt={22}
                                        holdDuration={450}
                                    >
                                        <ScreenTone
                                            pattern="dots"
                                            density={35}
                                            opacity={0.28}
                                            backgroundColor="var(--manga-paper, #fffbeb)"
                                            style={{ height: 244 }}
                                        >
                                            <MangaAura
                                                variant="menacing"
                                                intensity={48}
                                                style={{ height: '100%' }}
                                            >
                                                <div
                                                    style={{
                                                        height: '100%',
                                                        padding: '16px 26px 20px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        boxSizing: 'border-box',
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            gap: 44,
                                                        }}
                                                    >
                                                        <SpeechBubble
                                                            variant="thought"
                                                            tailPosition="bottom-left"
                                                            style={{ fontSize: '0.92rem' }}
                                                        >
                                                            なにか来る…！？
                                                        </SpeechBubble>
                                                        <div
                                                            style={{
                                                                display: 'flex',
                                                                gap: 12,
                                                                alignItems: 'center',
                                                                paddingLeft: 12,
                                                            }}
                                                        >
                                                            <QuestionMark
                                                                size={40}
                                                                mode={manpuMode}
                                                                variant="anime"
                                                            />
                                                            <MoyamoyaMark
                                                                size={42}
                                                                mode={manpuMode}
                                                                variant="anime"
                                                            />
                                                            <SweatMark
                                                                size={38}
                                                                mode={manpuMode}
                                                                variant="anime"
                                                            />
                                                        </div>
                                                    </div>
                                                    <Onomatopoeia
                                                        text="ゴゴゴ"
                                                        variant="rumble"
                                                        writingMode="vertical"
                                                        color="#4c1d95"
                                                        strokeColor="#ffffff"
                                                        strokeWidth={5}
                                                        fontSize="2.15rem"
                                                    />
                                                </div>
                                            </MangaAura>
                                        </ScreenTone>
                                    </IrisWipe>
                                </MangaPanel>

                                {/* Panel 2: High-speed dash with LinearSpeedLines + Shout SpeechBubble + SlashCut */}
                                <MangaPanel clip="slant-left" style={{ minHeight: 244 }}>
                                    <SlashCut
                                        isOpen={slashOpen}
                                        curtainColor="#0f172a"
                                        slashColor="#38bdf8"
                                        style={{ height: 244 }}
                                    >
                                        <div
                                            style={{
                                                position: 'relative',
                                                height: '100%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <LinearSpeedLines
                                                angle={-16}
                                                lineCount={55}
                                                speed={2}
                                                style={{ position: 'absolute', inset: 0 }}
                                            />
                                            <div
                                                style={{
                                                    position: 'relative',
                                                    zIndex: 1,
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    alignItems: 'center',
                                                    paddingTop: 10,
                                                    gap: 18,
                                                }}
                                            >
                                                <SpeechBubble
                                                    variant="shout"
                                                    backgroundColor="#fef08a"
                                                    textColor="#111111"
                                                    style={{ fontSize: '1.05rem' }}
                                                >
                                                    なんだとッ！？
                                                </SpeechBubble>
                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        justifyContent: 'center',
                                                        gap: 10,
                                                    }}
                                                >
                                                    <ExclamationMark
                                                        size={42}
                                                        symbol="!?"
                                                        mode={manpuMode}
                                                        variant="anime"
                                                    />
                                                    <SparkleMark
                                                        size={38}
                                                        mode={manpuMode}
                                                        variant="anime"
                                                    />
                                                    <AngerMark
                                                        size={38}
                                                        mode={manpuMode}
                                                        variant="anime"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </SlashCut>
                                </MangaPanel>

                                {/* Panel 3: Climax wide panel with PaperTear + ConcentrationLines / BetaFlash + MangaReaction + ManpuAnchor */}
                                <MangaPanel colSpan={2} style={{ minHeight: 236 }}>
                                    <PaperTear
                                        isOpen={tearOpen}
                                        paperColor="#1e293b"
                                        tearEdgeColor="#f8fafc"
                                        duration={680}
                                        style={{ height: 236 }}
                                    >
                                        <div
                                            style={{
                                                position: 'relative',
                                                height: '100%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            {betaClimax ? (
                                                <BetaFlash
                                                    innerRadius={30}
                                                    rayCount={104}
                                                    animated
                                                    style={{ position: 'absolute', inset: 0 }}
                                                />
                                            ) : (
                                                <ConcentrationLines
                                                    preset="anime"
                                                    lineCount={150}
                                                    innerRadius={30}
                                                    style={{ position: 'absolute', inset: 0 }}
                                                />
                                            )}
                                            <MangaReaction
                                                trigger="click"
                                                effect="impact"
                                                sfx="ドォン!!"
                                            >
                                                <ManpuAnchor
                                                    mark={
                                                        <LightbulbMark
                                                            size={36}
                                                            mode={manpuMode}
                                                            variant="anime"
                                                        />
                                                    }
                                                    position="top-right"
                                                >
                                                    <div
                                                        className={heroSquash.className}
                                                        style={{
                                                            ...heroSquash.style,
                                                            position: 'relative',
                                                            zIndex: 1,
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: 38,
                                                            background:
                                                                'var(--manga-paper, #ffffff)',
                                                            border: '4px solid var(--manga-ink, #1a1423)',
                                                            padding: '20px 36px',
                                                            boxShadow:
                                                                '8px 8px 0 var(--manga-ink, #1a1423)',
                                                            cursor: 'pointer',
                                                        }}
                                                    >
                                                        <HeartMark
                                                            size={52}
                                                            mode={manpuMode}
                                                            variant="beat"
                                                        />
                                                        <Onomatopoeia
                                                            key={shakeToken}
                                                            text="ドン!!"
                                                            variant="impact"
                                                            intensity="high"
                                                            color="#1a1423"
                                                            strokeColor="#fde047"
                                                            outerOutlineColor="#1a1423"
                                                            strokeWidth={8}
                                                            fontSize="3rem"
                                                            roughInk
                                                        />
                                                        <SpeechBubble
                                                            variant="normal"
                                                            tailPosition="left"
                                                            style={{
                                                                fontSize: '0.98rem',
                                                                marginLeft: 12,
                                                            }}
                                                        >
                                                            いくぞ!!
                                                        </SpeechBubble>
                                                    </div>
                                                </ManpuAnchor>
                                            </MangaReaction>
                                        </div>
                                    </PaperTear>
                                </MangaPanel>

                                {/* Panel 4: PageTurn teaser with SparkleAura */}
                                <MangaPanel
                                    colSpan={2}
                                    background="#f1f5f9"
                                    borderWidth={0}
                                    style={{ minHeight: 144 }}
                                >
                                    <div style={{ height: 144 }}>
                                        <PageTurn
                                            isFlipped={flipped}
                                            direction="rtl"
                                            front={
                                                <SparkleAura
                                                    variant="shoujo"
                                                    density={42}
                                                    backgroundColor="var(--manga-paper, #ffffff)"
                                                    style={{
                                                        height: '100%',
                                                        border: '4px solid var(--manga-ink, #111)',
                                                        boxSizing: 'border-box',
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            height: '100%',
                                                            padding: '0 24px',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'space-between',
                                                        }}
                                                    >
                                                        <SpeechBubble
                                                            variant="narration"
                                                            style={{ fontSize: '0.95rem' }}
                                                        >
                                                            PAGE 1 — Click &quot;Flip Page&quot; or
                                                            the climax banner above!
                                                        </SpeechBubble>
                                                        <SleepBubble
                                                            size={46}
                                                            mode={manpuMode}
                                                            variant="anime"
                                                        />
                                                    </div>
                                                </SparkleAura>
                                            }
                                            back={
                                                <ScreenTone
                                                    pattern="hatching"
                                                    density={35}
                                                    opacity={0.3}
                                                    backgroundColor="#fee2e2"
                                                    color="#7f1d1d"
                                                    style={{
                                                        height: '100%',
                                                        border: '4px solid #111',
                                                        boxSizing: 'border-box',
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            height: '100%',
                                                            padding: '0 24px',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'space-between',
                                                        }}
                                                    >
                                                        <div
                                                            style={{
                                                                fontWeight: 900,
                                                                fontSize: '1.4rem',
                                                                color: '#7f1d1d',
                                                            }}
                                                        >
                                                            TO BE CONTINUED...
                                                        </div>
                                                        <div style={{ display: 'flex', gap: 10 }}>
                                                            <ShockMark
                                                                size={46}
                                                                mode={manpuMode}
                                                                variant="anime"
                                                            />
                                                            <TearMark
                                                                size={46}
                                                                mode={manpuMode}
                                                                variant="anime"
                                                            />
                                                        </div>
                                                    </div>
                                                </ScreenTone>
                                            }
                                        />
                                    </div>
                                </MangaPanel>
                            </PanelLayout>
                        </ScreenShake>
                    </FlashFade>
                </ImpactFrame>
            </div>
        </MangaTheme>
    );
};

const ManpuCatalogComponent = () => {
    const [mode, setMode] = useState<'2d' | '3d'>('3d');
    const [animated, setAnimated] = useState(true);

    const items = [
        {
            name: 'HeartMark',
            node: <HeartMark size={74} mode={mode} variant={animated ? 'beat' : 'static'} />,
        },
        {
            name: 'AngerMark',
            node: <AngerMark size={74} mode={mode} variant={animated ? 'anime' : 'static'} />,
        },
        {
            name: 'SweatMark',
            node: <SweatMark size={74} mode={mode} variant={animated ? 'anime' : 'static'} />,
        },
        {
            name: 'MoyamoyaMark',
            node: <MoyamoyaMark size={74} mode={mode} variant={animated ? 'anime' : 'static'} />,
        },
        {
            name: 'TearMark',
            node: <TearMark size={74} mode={mode} variant={animated ? 'anime' : 'static'} />,
        },
        {
            name: 'SparkleMark',
            node: <SparkleMark size={74} mode={mode} variant={animated ? 'anime' : 'static'} />,
        },
        {
            name: 'ShockMark',
            node: <ShockMark size={74} mode={mode} variant={animated ? 'anime' : 'static'} />,
        },
        {
            name: 'SleepBubble',
            node: <SleepBubble size={74} mode={mode} variant={animated ? 'anime' : 'static'} />,
        },
        {
            name: 'ExclamationMark',
            node: (
                <ExclamationMark
                    size={74}
                    symbol="!?"
                    mode={mode}
                    variant={animated ? 'anime' : 'static'}
                />
            ),
        },
        {
            name: 'QuestionMark',
            node: <QuestionMark size={74} mode={mode} variant={animated ? 'anime' : 'static'} />,
        },
        {
            name: 'BlushMark',
            node: <BlushMark size={74} mode={mode} variant={animated ? 'anime' : 'static'} />,
        },
        {
            name: 'LightbulbMark',
            node: <LightbulbMark size={74} mode={mode} variant={animated ? 'anime' : 'static'} />,
        },
        {
            name: 'MusicNoteMark',
            node: <MusicNoteMark size={74} mode={mode} variant={animated ? 'anime' : 'static'} />,
        },
        {
            name: 'BrokenHeartMark',
            node: <BrokenHeartMark size={74} mode={mode} variant={animated ? 'anime' : 'static'} />,
        },
    ];

    return (
        <div
            style={{
                maxWidth: 920,
                margin: '0 auto',
                padding: 20,
                fontFamily: 'system-ui, sans-serif',
            }}
        >
            <div style={{ display: 'flex', gap: 10, marginBottom: 20, alignItems: 'center' }}>
                <button
                    type="button"
                    style={controlBtnStyle(mode === '2d')}
                    onClick={() => setMode('2d')}
                >
                    2D Flat
                </button>
                <button
                    type="button"
                    style={controlBtnStyle(mode === '3d')}
                    onClick={() => setMode('3d')}
                >
                    3D Glossy
                </button>
                <button
                    type="button"
                    style={controlBtnStyle(animated)}
                    onClick={() => setAnimated((v) => !v)}
                >
                    {animated ? 'Animation: ON' : 'Animation: OFF'}
                </button>
            </div>
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
                    gap: 16,
                }}
            >
                {items.map((item) => (
                    <div
                        key={item.name}
                        style={{
                            border: '3px solid #111',
                            background: '#fff',
                            padding: '18px 12px 14px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 10,
                            boxShadow: '5px 5px 0 #111',
                        }}
                    >
                        <div
                            style={{
                                height: 84,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            {item.node}
                        </div>
                        <div style={{ fontWeight: 800, fontSize: '0.88rem' }}>{item.name}</div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const meta = {
    title: 'Showcase/MangaScene',
    component: InteractiveMangaPageComponent,
    parameters: {
        layout: 'fullscreen',
        docs: {
            description: {
                component:
                    'End-to-end interactive demos showcasing all `react-manga-effects` components composed together.',
            },
        },
    },
} satisfies Meta<typeof InteractiveMangaPageComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InteractiveMangaPage: Story = {
    name: 'Interactive Manga Page',
};

export const ManpuCatalog: Story = {
    name: 'All Manpu Marks Catalog',
    render: () => <ManpuCatalogComponent />,
};
