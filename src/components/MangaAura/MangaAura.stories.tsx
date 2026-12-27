import type { Meta, StoryObj } from '@storybook/react';
import { MangaAura } from './MangaAura';
import { Onomatopoeia } from '../Onomatopoeia';

const meta = {
    title: 'Effects/MangaAura',
    component: MangaAura,
    parameters: {
        layout: 'centered',
        docs: {
            description: {
                component:
                    'Japanese manga emotional & combat aura overlays: ominous menacing smoke wisps, blazing fighting-spirit flames, and heavy top-down despair gloom lines.',
            },
        },
    },
    tags: ['autodocs'],
} satisfies Meta<typeof MangaAura>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllAuras: Story = {
    render: () => (
        <div
            style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 210px)',
                gap: 16,
            }}
        >
            <div style={{ height: 180, border: '3px solid #111111', background: '#f8fafc' }}>
                <MangaAura variant="menacing" intensity={75}>
                    <div
                        style={{
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <Onomatopoeia
                            text="ゴゴゴ"
                            variant="rumble"
                            fontSize="1.9rem"
                            color="#312e81"
                        />
                    </div>
                </MangaAura>
            </div>
            <div style={{ height: 180, border: '3px solid #111111', background: '#fffbeb' }}>
                <MangaAura variant="fire" intensity={75}>
                    <div
                        style={{
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <Onomatopoeia
                            text="メラッ"
                            variant="impact"
                            fontSize="1.9rem"
                            color="#9a3412"
                            strokeColor="#fef08a"
                        />
                    </div>
                </MangaAura>
            </div>
            <div style={{ height: 180, border: '3px solid #111111', background: '#f1f5f9' }}>
                <MangaAura variant="gloom" intensity={75}>
                    <div
                        style={{
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 900,
                            fontSize: '1.2rem',
                            color: '#1e293b',
                        }}
                    >
                        ズーン…
                    </div>
                </MangaAura>
            </div>
        </div>
    ),
};
