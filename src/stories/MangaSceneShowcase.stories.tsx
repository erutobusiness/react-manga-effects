import type { Meta, StoryObj } from '@storybook/react';
import { useState, type CSSProperties } from 'react';
import {
    PanelLayout,
    MangaPanel,
    ScreenTone,
    ConcentrationLines,
    LinearSpeedLines,
    Onomatopoeia,
    ScreenShake,
    IrisWipe,
    HalftoneWipe,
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
    useSquashAndStretch,
} from '../index';

const controlBtnStyle = (active = false): CSSProperties => ({
    padding: '7px 14px',
    border: '2.5px solid #111',
    background: active ? '#111' : '#fff',
    color: active ? '#fff' : '#111',
    fontWeight: 800,
    fontSize: '0.85rem',
    cursor: 'pointer',
    boxShadow: '3px 3px 0 rgba(17, 17, 17, 0.25)',
});

const InteractiveMangaPageComponent = () => {
    const [shakeToken, setShakeToken] = useState(0);
    const [flashToken, setFlashToken] = useState(0);
    const [irisOpen, setIrisOpen] = useState(true);
    const [slashOpen, setSlashOpen] = useState(true);
    const [halftoneOpen, setHalftoneOpen] = useState(true);
    const [flipped, setFlipped] = useState(false);
    const [mode3d, setMode3d] = useState(true);
    const heroSquash = useSquashAndStretch({ preset: 'impact', intensity: 1.3, duration: 420 });

    const manpuMode = mode3d ? '3d' : '2d';

    return (
        <div
            style={{
                maxWidth: 960,
                margin: '0 auto',
                padding: '16px 12px 32px',
                fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
        >
            {/* Header & interactive trigger bar */}
            <div
                style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    marginBottom: 14,
                    padding: '12px 16px',
                    border: '4px solid #111',
                    background: '#fffdf7',
                    boxShadow: '6px 6px 0 #111',
                }}
            >
                <div>
                    <div style={{ fontWeight: 900, fontSize: '1.25rem', letterSpacing: '0.04em' }}>
                        react-manga-effects — Interactive Manga Page
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#475569' }}>
                        Click triggers below to combine speed lines, tones, manpu marks, shake, and transitions.
                    </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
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
                        onClick={() => setFlashToken((n) => n + 1)}
                    >
                        Whiteout Flash
                    </button>
                    <button
                        type="button"
                        style={controlBtnStyle(!irisOpen)}
                        onClick={() => setIrisOpen((v) => !v)}
                    >
                        Iris Wipe (Tame)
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
                        style={controlBtnStyle(!halftoneOpen)}
                        onClick={() => setHalftoneOpen((v) => !v)}
                    >
                        Halftone Wipe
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

            <FlashFade active={flashToken > 0} trigger={flashToken} duration={650}>
                <ScreenShake active={shakeToken > 0} trigger={shakeToken} intensity={55} duration={420}>
                    <PanelLayout
                        columns="1.15fr 1fr"
                        gutter={14}
                        borderWidth={4}
                        borderColor="#111111"
                        backgroundColor="#f8fafc"
                        padding={14}
                    >
                        {/* Panel 1: Ominous setup with ScreenTone + Vertical Rumble + Manpu */}
                        <MangaPanel clip="trapezoid-bottom" background="#fffbeb" style={{ minHeight: 220 }}>
                            <IrisWipe isOpen={irisOpen} duration={1000} holdAt={22} holdDuration={450}>
                                <ScreenTone
                                    pattern="dots"
                                    density={35}
                                    opacity={0.28}
                                    backgroundColor="#fffbeb"
                                    style={{ height: 220 }}
                                >
                                    <div
                                        style={{
                                            height: '100%',
                                            padding: '20px 28px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            boxSizing: 'border-box',
                                        }}
                                    >
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                            <span style={{ fontWeight: 900, fontSize: '0.78rem', background: '#111', color: '#fff', padding: '2px 8px', width: 'fit-content' }}>
                                                SCENE 01
                                            </span>
                                            <div style={{ fontWeight: 900, fontSize: '1.35rem', lineHeight: 1.3 }}>
                                                Something is coming...
                                            </div>
                                            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                                <MoyamoyaMark size={44} mode={manpuMode} variant="anime" />
                                                <SweatMark size={40} mode={manpuMode} variant="anime" />
                                            </div>
                                        </div>
                                        <Onomatopoeia
                                            text="ゴゴゴ"
                                            variant="rumble"
                                            writingMode="vertical"
                                            color="#4c1d95"
                                            strokeColor="#ffffff"
                                            strokeWidth={5}
                                            fontSize="2.2rem"
                                        />
                                    </div>
                                </ScreenTone>
                            </IrisWipe>
                        </MangaPanel>

                        {/* Panel 2: High-speed dash with LinearSpeedLines + SlashCut */}
                        <MangaPanel clip="slant-left" background="#f8fafc" style={{ minHeight: 220 }}>
                            <SlashCut isOpen={slashOpen} curtainColor="#0f172a" slashColor="#38bdf8" style={{ height: 220 }}>
                                <div style={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <LinearSpeedLines
                                        angle={-18}
                                        lineCount={65}
                                        speed={2}
                                        color="rgba(15, 23, 42, 0.55)"
                                        style={{ position: 'absolute', inset: 0 }}
                                    />
                                    <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
                                        <Onomatopoeia
                                            text="キキーッ!!"
                                            variant="brake"
                                            color="#dc2626"
                                            strokeColor="#ffffff"
                                            strokeWidth={6}
                                            fontSize="2.4rem"
                                            angle={-10}
                                            loop
                                        />
                                        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 8 }}>
                                            <SparkleMark size={38} mode={manpuMode} variant="anime" />
                                            <AngerMark size={38} mode={manpuMode} variant="anime" />
                                        </div>
                                    </div>
                                </div>
                            </SlashCut>
                        </MangaPanel>

                        {/* Panel 3: Climax wide panel with ConcentrationLines + Impact + Squash&Stretch */}
                        <MangaPanel colSpan={2} background="#ffffff" style={{ minHeight: 240 }}>
                            <HalftoneWipe isOpen={halftoneOpen} dotColor="#111111" duration={650} style={{ height: 240 }}>
                                <div style={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <ConcentrationLines
                                        preset="intense"
                                        lineCount={140}
                                        innerRadius={32}
                                        style={{ position: 'absolute', inset: 0 }}
                                    />
                                    <div
                                        className={heroSquash.className}
                                        style={{
                                            ...heroSquash.style,
                                            position: 'relative',
                                            zIndex: 1,
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 20,
                                            background: 'rgba(255,255,255,0.92)',
                                            border: '4px solid #111',
                                            padding: '16px 28px',
                                            boxShadow: '8px 8px 0 #111',
                                        }}
                                    >
                                        <HeartMark size={56} mode={manpuMode} variant="beat" />
                                        <Onomatopoeia
                                            key={shakeToken}
                                            text="ドン!!"
                                            variant="impact"
                                            intensity="high"
                                            color="#111111"
                                            strokeColor="#fde047"
                                            strokeWidth={7}
                                            fontSize="3.4rem"
                                        />
                                        <SparkleMark size={52} mode={manpuMode} variant="anime" />
                                    </div>
                                </div>
                            </HalftoneWipe>
                        </MangaPanel>

                        {/* Panel 4: PageTurn teaser */}
                        <MangaPanel colSpan={2} background="#f1f5f9" borderWidth={0} style={{ minHeight: 150 }}>
                            <div style={{ height: 150 }}>
                                <PageTurn
                                    isFlipped={flipped}
                                    direction="rtl"
                                    front={
                                        <ScreenTone
                                            pattern="lines"
                                            density={25}
                                            opacity={0.22}
                                            backgroundColor="#ffffff"
                                            style={{ height: '100%', border: '4px solid #111', boxSizing: 'border-box' }}
                                        >
                                            <div style={{ height: '100%', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                <div style={{ fontWeight: 900, fontSize: '1.3rem' }}>
                                                    PAGE 1 — Click &quot;Flip Page&quot; to reveal the twist
                                                </div>
                                                <SleepBubble size={48} mode={manpuMode} variant="anime" />
                                            </div>
                                        </ScreenTone>
                                    }
                                    back={
                                        <ScreenTone
                                            pattern="hatching"
                                            density={35}
                                            opacity={0.3}
                                            backgroundColor="#fee2e2"
                                            color="#7f1d1d"
                                            style={{ height: '100%', border: '4px solid #111', boxSizing: 'border-box' }}
                                        >
                                            <div style={{ height: '100%', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                <div style={{ fontWeight: 900, fontSize: '1.4rem', color: '#7f1d1d' }}>
                                                    TO BE CONTINUED...
                                                </div>
                                                <div style={{ display: 'flex', gap: 10 }}>
                                                    <ShockMark size={48} mode={manpuMode} variant="anime" />
                                                    <TearMark size={48} mode={manpuMode} variant="anime" />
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
        </div>
    );
};

const ManpuCatalogComponent = () => {
    const [mode, setMode] = useState<'2d' | '3d'>('3d');
    const [animated, setAnimated] = useState(true);

    const items = [
        { name: 'HeartMark', node: <HeartMark size={76} mode={mode} variant={animated ? 'beat' : 'static'} /> },
        { name: 'AngerMark', node: <AngerMark size={76} mode={mode} variant={animated ? 'anime' : 'static'} /> },
        { name: 'SweatMark', node: <SweatMark size={76} mode={mode} variant={animated ? 'anime' : 'static'} /> },
        { name: 'MoyamoyaMark', node: <MoyamoyaMark size={76} mode={mode} variant={animated ? 'anime' : 'static'} /> },
        { name: 'TearMark', node: <TearMark size={76} mode={mode} variant={animated ? 'anime' : 'static'} /> },
        { name: 'SparkleMark', node: <SparkleMark size={76} mode={mode} variant={animated ? 'anime' : 'static'} /> },
        { name: 'ShockMark', node: <ShockMark size={76} mode={mode} variant={animated ? 'anime' : 'static'} /> },
        { name: 'SleepBubble', node: <SleepBubble size={76} mode={mode} variant={animated ? 'anime' : 'static'} /> },
    ];

    return (
        <div style={{ maxWidth: 820, margin: '0 auto', padding: 20, fontFamily: 'system-ui, sans-serif' }}>
            <div style={{ display: 'flex', gap: 10, marginBottom: 20, alignItems: 'center' }}>
                <button type="button" style={controlBtnStyle(mode === '2d')} onClick={() => setMode('2d')}>
                    2D Flat
                </button>
                <button type="button" style={controlBtnStyle(mode === '3d')} onClick={() => setMode('3d')}>
                    3D Glossy
                </button>
                <button type="button" style={controlBtnStyle(animated)} onClick={() => setAnimated((v) => !v)}>
                    {animated ? 'Animation: ON' : 'Animation: OFF'}
                </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 16 }}>
                {items.map((item) => (
                    <div
                        key={item.name}
                        style={{
                            border: '3px solid #111',
                            background: '#fff',
                            padding: '20px 12px 14px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 12,
                            boxShadow: '5px 5px 0 #111',
                        }}
                    >
                        <div style={{ height: 86, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {item.node}
                        </div>
                        <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{item.name}</div>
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
