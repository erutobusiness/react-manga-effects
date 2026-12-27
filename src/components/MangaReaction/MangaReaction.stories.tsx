import type { Meta, StoryObj } from '@storybook/react';
import { MangaReaction } from './MangaReaction';

const meta = {
    title: 'DX/MangaReaction',
    component: MangaReaction,
    parameters: {
        layout: 'centered',
        docs: {
            description: {
                component:
                    'Wrap any existing button, badge, or card to trigger manga impact bursts, recoil shake, squash-and-stretch, and floating Japanese SFX on click, hover, or scroll-into-view with zero state boilerplate.',
            },
        },
    },
    tags: ['autodocs'],
} satisfies Meta<typeof MangaReaction>;

export default meta;
type Story = StoryObj<typeof meta>;

const btnStyle: React.CSSProperties = {
    padding: '12px 22px',
    border: '3px solid #111111',
    background: '#ffffff',
    fontWeight: 900,
    fontSize: '0.95rem',
    cursor: 'pointer',
    boxShadow: '4px 4px 0 #111111',
};

export const InteractiveReactions: Story = {
    args: { children: null },
    render: () => (
        <div
            style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, auto)',
                gap: '24px 28px',
                padding: '32px 36px',
                alignItems: 'center',
                justifyItems: 'center',
            }}
        >
            <MangaReaction trigger="click" effect="impact" sfx="ドン!!">
                <button type="button" style={{ ...btnStyle, background: '#fef08a' }}>
                    クリックで衝撃！
                </button>
            </MangaReaction>
            <MangaReaction trigger="click" effect="sparkle" sfx="キラッ!">
                <button type="button" style={{ ...btnStyle, background: '#fce7f3' }}>
                    クリックでキラキラ
                </button>
            </MangaReaction>
            <MangaReaction trigger="click" effect="slash" sfx="スパッ!">
                <button type="button" style={{ ...btnStyle, background: '#e0f2fe' }}>
                    クリックで斬撃
                </button>
            </MangaReaction>
            <MangaReaction trigger="hover" effect="shock" sfx="ビクッ!">
                <button type="button" style={btnStyle}>
                    ホバーで反応
                </button>
            </MangaReaction>
        </div>
    ),
};
