import type { Meta, StoryObj } from '@storybook/react';
import { PanelLayout, MangaPanel } from './PanelLayout';
import { ScreenTone } from '../ScreenTone';
import { SpeedLines } from '../SpeedLines';
import { Onomatopoeia } from '../Onomatopoeia';

const meta = {
    title: 'Layout/PanelLayout',
    component: PanelLayout,
    parameters: {
        layout: 'padded',
        docs: {
            description: {
                component:
                    'CSS Grid comic-book layout (`PanelLayout` + `MangaPanel`) supporting gutters, custom ink borders, spanning panels, diagonal skew, and polygon-cut frames.',
            },
        },
    },
    tags: ['autodocs'],
    argTypes: {
        columns: { control: 'text', table: { category: 'Grid', defaultValue: { summary: '2' } } },
        gutter: {
            control: { type: 'range', min: 0, max: 32, step: 2 },
            table: { category: 'Grid' },
        },
        borderWidth: {
            control: { type: 'range', min: 1, max: 10, step: 1 },
            table: { category: 'Border' },
        },
        borderColor: { control: 'color', table: { category: 'Border' } },
        backgroundColor: { control: 'color', table: { category: 'Appearance' } },
    },
} satisfies Meta<typeof PanelLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ClassicMangaPage: Story = {
    args: {
        columns: '1.2fr 1fr',
        gutter: 14,
        borderWidth: 4,
        borderColor: '#111111',
        backgroundColor: '#f8fafc',
        children: null,
    },
    render: (args) => (
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
            <PanelLayout {...args}>
                <MangaPanel
                    colSpan={2}
                    clip="trapezoid-bottom"
                    style={{ minHeight: 190 }}
                    background="#fffbeb"
                >
                    <ScreenTone
                        pattern="dots"
                        density={35}
                        opacity={0.25}
                        style={{ height: '100%' }}
                    >
                        <div
                            style={{
                                padding: 24,
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                height: '100%',
                            }}
                        >
                            <div style={{ fontWeight: 900, fontSize: '1.5rem' }}>
                                PANEL 1 — ESTABLISHING SHOT
                            </div>
                            <Onomatopoeia text="ゴゴゴ" variant="rumble" fontSize="2.2rem" />
                        </div>
                    </ScreenTone>
                </MangaPanel>

                <MangaPanel clip="slant-right" style={{ minHeight: 180 }} background="#ffffff">
                    <div
                        style={{
                            position: 'relative',
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <SpeedLines
                            lineCount={90}
                            innerRadius={35}
                            color="rgba(0,0,0,0.55)"
                            style={{ position: 'absolute', inset: 0 }}
                        />
                        <span
                            style={{
                                position: 'relative',
                                zIndex: 1,
                                fontWeight: 900,
                                fontSize: '1.4rem',
                                background: '#fff',
                                padding: '4px 10px',
                            }}
                        >
                            ZOOM IN!
                        </span>
                    </div>
                </MangaPanel>

                <MangaPanel clip="slant-left" style={{ minHeight: 180 }} background="#fee2e2">
                    <div
                        style={{
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <Onomatopoeia
                            text="ドン!!"
                            variant="impact"
                            color="#b91c1c"
                            fontSize="2.8rem"
                        />
                    </div>
                </MangaPanel>
            </PanelLayout>
        </div>
    ),
};

export const SkewedActionStrip: Story = {
    args: {
        columns: 3,
        gutter: 16,
        borderWidth: 4,
        children: null,
    },
    render: (args) => (
        <div style={{ maxWidth: 760, margin: '0 auto' }}>
            <PanelLayout {...args}>
                {['STEP 1', 'STEP 2', 'IMPACT!'].map((label, idx) => (
                    <MangaPanel
                        key={label}
                        skew={-8}
                        background={idx === 2 ? '#fef08a' : '#ffffff'}
                        style={{ minHeight: 160 }}
                    >
                        <div
                            style={{
                                height: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 900,
                                fontSize: '1.4rem',
                            }}
                        >
                            {label}
                        </div>
                    </MangaPanel>
                ))}
            </PanelLayout>
        </div>
    ),
};
