import type { Meta, StoryObj } from '@storybook/react';
import { BetaFlash } from './BetaFlash';
import { Onomatopoeia } from '../Onomatopoeia';

const meta = {
    title: 'Effects/BetaFlash',
    component: BetaFlash,
    parameters: {
        layout: 'centered',
        docs: {
            description: {
                component:
                    'Iconic Japanese manga beta-flash (ベタフラッシュ): solid black ink outer border pierced by dense razor-sharp white radial flashes for extreme shock or dramatic revelations.',
            },
        },
    },
    tags: ['autodocs'],
} satisfies Meta<typeof BetaFlash>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        innerRadius: 28,
        rayCount: 96,
        animated: false,
    },
    render: (args) => (
        <div style={{ width: 440, height: 260, border: '4px solid #111111' }}>
            <BetaFlash {...args}>
                <Onomatopoeia text="ガーン!!" variant="impact" fontSize="2.5rem" />
            </BetaFlash>
        </div>
    ),
};

export const AnimatedShock: Story = {
    args: {
        innerRadius: 24,
        rayCount: 112,
        animated: true,
    },
    render: (args) => (
        <div style={{ width: 440, height: 260, border: '4px solid #111111' }}>
            <BetaFlash {...args}>
                <span style={{ fontSize: '1.8rem', fontWeight: 900, color: '#111111' }}>
                    なっ…！？
                </span>
            </BetaFlash>
        </div>
    ),
};
