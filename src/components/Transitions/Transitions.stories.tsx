import type { Meta, StoryObj } from '@storybook/react';
import React, { useState } from 'react';
import { HalftoneWipe, FlashFade, SlashCut, PanelSlide, PageTurn, PaperTear } from './index';
import { ScreenTone } from '../ScreenTone';
import { Onomatopoeia } from '../Onomatopoeia';

const meta = {
    title: 'Transitions/MangaTransitions',
    component: HalftoneWipe,
    parameters: {
        layout: 'centered',
        docs: {
            description: {
                component:
                    'Manga scene transition collection: `HalftoneWipe` (retro dot wipe), `FlashFade` (whiteout flash), `SlashCut` (diagonal sword slice), `PanelSlide` (framed panel entry), and `PageTurn` (3D comic page flip).',
            },
        },
    },
    tags: ['autodocs'],
} satisfies Meta<typeof HalftoneWipe>;

export default meta;
type Story = StoryObj<typeof meta>;

const buttonStyle: React.CSSProperties = {
    padding: '10px 20px',
    fontWeight: 800,
    border: '3px solid #111',
    background: '#111',
    color: '#fff',
    cursor: 'pointer',
    boxShadow: '4px 4px 0 #94a3b8',
};

const stageBoxStyle: React.CSSProperties = {
    width: 460,
    height: 280,
    border: '4px solid #111',
    position: 'relative',
};

export const HalftoneWipeDemo: Story = {
    name: 'HalftoneWipe (網点ワイプ)',
    args: {
        isOpen: true,
        dotColor: '#111111',
        columns: 12,
        rows: 8,
        duration: 750,
        children: null,
    },
    render: (args) => {
        const Demo = () => {
            const [isOpen, setIsOpen] = useState(true);
            return (
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 16,
                    }}
                >
                    <div style={stageBoxStyle}>
                        <HalftoneWipe {...args} isOpen={isOpen}>
                            <ScreenTone
                                pattern="dots"
                                density={30}
                                opacity={0.2}
                                backgroundColor="#fef9c3"
                                style={{ height: '100%' }}
                            >
                                <div
                                    style={{
                                        height: '100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <Onomatopoeia
                                        text="NEXT EPISODE!"
                                        variant="impact"
                                        fontSize="1.65rem"
                                        angle={-4}
                                    />
                                </div>
                            </ScreenTone>
                        </HalftoneWipe>
                    </div>
                    <button type="button" style={buttonStyle} onClick={() => setIsOpen((v) => !v)}>
                        {isOpen ? 'Close Halftone Wipe' : 'Open Halftone Wipe'}
                    </button>
                </div>
            );
        };
        return <Demo />;
    },
};

export const FlashFadeDemo: Story = {
    name: 'FlashFade (ホワイトアウト)',
    args: { isOpen: true, children: null },
    render: () => {
        const Demo = () => {
            const [trigger, setTrigger] = useState(0);
            const [scene, setScene] = useState<'present' | 'flashback'>('present');
            return (
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 16,
                    }}
                >
                    <div style={stageBoxStyle}>
                        <FlashFade
                            active={trigger > 0}
                            trigger={trigger}
                            duration={700}
                            onPeak={() =>
                                setScene((s) => (s === 'present' ? 'flashback' : 'present'))
                            }
                        >
                            <div
                                style={{
                                    height: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: scene === 'present' ? '#dbeafe' : '#fef3c7',
                                    fontWeight: 900,
                                    fontSize: '2rem',
                                }}
                            >
                                {scene === 'present' ? 'PRESENT DAY' : '10 YEARS AGO...'}
                            </div>
                        </FlashFade>
                    </div>
                    <button
                        type="button"
                        style={buttonStyle}
                        onClick={() => setTrigger((n) => n + 1)}
                    >
                        Flash & Swap Scene
                    </button>
                </div>
            );
        };
        return <Demo />;
    },
};

export const SlashCutDemo: Story = {
    name: 'SlashCut (斜め斬撃)',
    args: { isOpen: true, children: null },
    render: () => {
        const Demo = () => {
            const [isOpen, setIsOpen] = useState(true);
            return (
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 16,
                    }}
                >
                    <div style={stageBoxStyle}>
                        <SlashCut
                            isOpen={isOpen}
                            angle={-14}
                            curtainColor="#0f172a"
                            slashColor="#38bdf8"
                            duration={650}
                        >
                            <div
                                style={{
                                    height: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: 'linear-gradient(135deg, #fee2e2, #fecaca)',
                                }}
                            >
                                <Onomatopoeia
                                    text="ズバッ!!"
                                    variant="brake"
                                    color="#991b1b"
                                    fontSize="3rem"
                                />
                            </div>
                        </SlashCut>
                    </div>
                    <button type="button" style={buttonStyle} onClick={() => setIsOpen((v) => !v)}>
                        {isOpen ? 'Close Curtain' : 'Slash Open!'}
                    </button>
                </div>
            );
        };
        return <Demo />;
    },
};

export const PanelSlideDemo: Story = {
    name: 'PanelSlide (コマスライド)',
    args: { isOpen: true, children: null },
    render: () => {
        const Demo = () => {
            const [isOpen, setIsOpen] = useState(true);
            const [dir, setDir] = useState<'left' | 'right' | 'up' | 'down'>('right');
            return (
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 16,
                    }}
                >
                    <div style={{ ...stageBoxStyle, background: '#e2e8f0' }}>
                        <PanelSlide isOpen={isOpen} direction={dir} borderWidth={5}>
                            <div
                                style={{
                                    height: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: '#ffffff',
                                    fontWeight: 900,
                                    fontSize: '2rem',
                                }}
                            >
                                NEXT PANEL ({dir.toUpperCase()})
                            </div>
                        </PanelSlide>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button
                            type="button"
                            style={buttonStyle}
                            onClick={() => setIsOpen((v) => !v)}
                        >
                            {isOpen ? 'Slide Out' : 'Slide In'}
                        </button>
                        {(['left', 'right', 'up', 'down'] as const).map((d) => (
                            <button
                                key={d}
                                type="button"
                                onClick={() => setDir(d)}
                                style={{
                                    padding: '8px 12px',
                                    border: '2px solid #111',
                                    background: dir === d ? '#fde047' : '#fff',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                }}
                            >
                                {d}
                            </button>
                        ))}
                    </div>
                </div>
            );
        };
        return <Demo />;
    },
};

export const PageTurnDemo: Story = {
    name: 'PageTurn (3D ページめくり)',
    args: { isOpen: true, children: null },
    render: () => {
        const Demo = () => {
            const [isFlipped, setIsFlipped] = useState(false);
            return (
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 16,
                    }}
                >
                    <div style={{ width: 420, height: 280 }}>
                        <PageTurn
                            isFlipped={isFlipped}
                            direction="rtl"
                            front={
                                <ScreenTone
                                    pattern="dots"
                                    density={25}
                                    opacity={0.2}
                                    backgroundColor="#fffdf7"
                                    style={{
                                        height: '100%',
                                        border: '4px solid #111',
                                        boxSizing: 'border-box',
                                    }}
                                >
                                    <div
                                        style={{
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>
                                            PAGE 1
                                        </span>
                                        <span style={{ fontSize: '2rem', fontWeight: 900 }}>
                                            CHAPTER ONE
                                        </span>
                                    </div>
                                </ScreenTone>
                            }
                            back={
                                <ScreenTone
                                    pattern="hatching"
                                    density={30}
                                    opacity={0.25}
                                    backgroundColor="#f1f5f9"
                                    style={{
                                        height: '100%',
                                        border: '4px solid #111',
                                        boxSizing: 'border-box',
                                    }}
                                >
                                    <div
                                        style={{
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>
                                            PAGE 2
                                        </span>
                                        <span style={{ fontSize: '2rem', fontWeight: 900 }}>
                                            PLOT TWIST!!
                                        </span>
                                    </div>
                                </ScreenTone>
                            }
                        />
                    </div>
                    <button
                        type="button"
                        style={buttonStyle}
                        onClick={() => setIsFlipped((v) => !v)}
                    >
                        {isFlipped ? 'Turn Back to Page 1' : 'Turn to Page 2'}
                    </button>
                </div>
            );
        };
        return <Demo />;
    },
};

export const PaperTearDemo: Story = {
    name: 'PaperTear (紙破り捨て)',
    args: { isOpen: true, children: null },
    render: () => {
        const Demo = () => {
            const [isOpen, setIsOpen] = useState(true);
            return (
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 16,
                    }}
                >
                    <div style={stageBoxStyle}>
                        <PaperTear
                            isOpen={isOpen}
                            paperColor="#1e293b"
                            tearEdgeColor="#f8fafc"
                            duration={700}
                        >
                            <ScreenTone
                                pattern="dots"
                                density={35}
                                opacity={0.28}
                                backgroundColor="#fef08a"
                                style={{ height: '100%' }}
                            >
                                <div
                                    style={{
                                        height: '100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <Onomatopoeia
                                        text="ビリッ!!"
                                        variant="impact"
                                        color="#111111"
                                        strokeColor="#ffffff"
                                        fontSize="3rem"
                                    />
                                </div>
                            </ScreenTone>
                        </PaperTear>
                    </div>
                    <button type="button" style={buttonStyle} onClick={() => setIsOpen((v) => !v)}>
                        {isOpen ? 'Close Paper Sheet' : 'Tear Open!'}
                    </button>
                </div>
            );
        };
        return <Demo />;
    },
};
