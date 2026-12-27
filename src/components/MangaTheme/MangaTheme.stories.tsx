import type { Meta, StoryObj } from '@storybook/react';
import { MangaTheme, type MangaThemePreset } from './MangaTheme';
import { SpeechBubble } from '../SpeechBubble';
import { SpeedLines } from '../SpeedLines';

const meta = {
    title: 'DX/MangaTheme',
    component: MangaTheme,
    parameters: {
        layout: 'centered',
        docs: {
            description: {
                component:
                    'Theme wrapper setting `--manga-ink`, `--manga-paper`, `--manga-accent`, and `--manga-font` across both SVG/CSS components and HTML5 Canvas components.',
            },
        },
    },
    tags: ['autodocs'],
} satisfies Meta<typeof MangaTheme>;

export default meta;
type Story = StoryObj<typeof meta>;

const PRESETS: Array<{ preset: MangaThemePreset; label: string }> = [
    { preset: 'monochrome', label: 'モノクロ漫画' },
    { preset: 'shonen', label: '少年誌' },
    { preset: 'shoujo', label: '少女漫画' },
    { preset: 'dark', label: 'ダークモード' },
];

export const PresetGallery: Story = {
    args: { children: null },
    render: () => (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 280px)', gap: 18 }}>
            {PRESETS.map(({ preset, label }) => (
                <MangaTheme
                    key={preset}
                    preset={preset}
                    style={{
                        position: 'relative',
                        height: 150,
                        background: 'var(--manga-paper)',
                        border: '3px solid var(--manga-ink)',
                        overflow: 'hidden',
                    }}
                >
                    <SpeedLines
                        color="var(--manga-ink, #111111)"
                        lineCount={45}
                        innerRadius={38}
                        style={{ position: 'absolute', inset: 0, opacity: 0.35 }}
                    />
                    <div
                        style={{
                            position: 'relative',
                            zIndex: 1,
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <SpeechBubble variant="normal">{label}</SpeechBubble>
                    </div>
                </MangaTheme>
            ))}
        </div>
    ),
};
