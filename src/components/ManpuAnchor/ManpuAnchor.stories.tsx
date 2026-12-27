import type { Meta, StoryObj } from '@storybook/react';
import { ManpuAnchor } from './ManpuAnchor';
import { AngerMark } from '../Manpu/AngerMark';
import { SweatMark } from '../Manpu/SweatMark';
import { LightbulbMark } from '../Manpu/LightbulbMark';
import { BlushMark } from '../Manpu/BlushMark';

const meta = {
    title: 'DX/ManpuAnchor',
    component: ManpuAnchor,
    parameters: {
        layout: 'centered',
        docs: {
            description: {
                component:
                    'One-line positioning wrapper that pins any Manpu mark or SpeechBubble to the corners or edges of existing avatars, buttons, or cards without manual CSS positioning.',
            },
        },
    },
    tags: ['autodocs'],
} satisfies Meta<typeof ManpuAnchor>;

export default meta;
type Story = StoryObj<typeof meta>;

const cardStyle: React.CSSProperties = {
    padding: '14px 22px',
    border: '3px solid #111111',
    background: '#ffffff',
    fontWeight: 800,
    fontSize: '0.95rem',
};

export const AnchorGallery: Story = {
    args: {
        children: null,
        mark: null,
    },
    render: () => (
        <div
            style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, auto)',
                gap: '44px 52px',
                padding: '38px 44px',
                alignItems: 'center',
                justifyItems: 'center',
            }}
        >
            <ManpuAnchor
                mark={<SweatMark size={40} mode="3d" variant="anime" />}
                position="top-right"
            >
                <div style={cardStyle}>焦りボタン</div>
            </ManpuAnchor>
            <ManpuAnchor
                mark={<LightbulbMark size={44} mode="3d" variant="anime" />}
                position="top"
            >
                <div style={cardStyle}>ひらめいた！</div>
            </ManpuAnchor>
            <ManpuAnchor
                mark={<AngerMark size={38} mode="3d" variant="anime" />}
                position="top-left"
            >
                <div style={cardStyle}>怒りカード</div>
            </ManpuAnchor>
            <ManpuAnchor mark={<BlushMark size={42} mode="3d" />} position="bottom-right">
                <div style={cardStyle}>照れアバター</div>
            </ManpuAnchor>
        </div>
    ),
};
