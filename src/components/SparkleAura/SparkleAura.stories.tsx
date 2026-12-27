import type { Meta, StoryObj } from '@storybook/react';
import { SparkleAura } from './SparkleAura';
import { SpeechBubble } from '../SpeechBubble';

const meta = {
    title: 'Effects/SparkleAura',
    component: SparkleAura,
    parameters: {
        layout: 'centered',
        docs: {
            description: {
                component:
                    'Shoujo manga sparkle stars, glowing firefly bokeh orbs ("ホタル"), and diagonal light beams background overlay.',
            },
        },
    },
    tags: ['autodocs'],
} satisfies Meta<typeof SparkleAura>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ShoujoGlow: Story = {
    args: {
        variant: 'shoujo',
        density: 55,
        backgroundColor: '#fff1f2',
    },
    render: (args) => (
        <div style={{ width: 440, height: 240, border: '3px solid #881337' }}>
            <SparkleAura {...args}>
                <div
                    style={{
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <SpeechBubble variant="cheerful" borderColor="#881337" textColor="#881337">
                        ありがとうっ！
                    </SpeechBubble>
                </div>
            </SparkleAura>
        </div>
    ),
};

export const FirefliesOnly: Story = {
    args: {
        variant: 'fireflies',
        density: 60,
        color: '#fde047',
        accentColor: '#38bdf8',
        backgroundColor: '#0f172a',
    },
    render: (args) => (
        <div style={{ width: 440, height: 240, border: '3px solid #111111' }}>
            <SparkleAura {...args}>
                <div
                    style={{
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ffffff',
                        fontWeight: 800,
                        fontSize: '1.25rem',
                    }}
                >
                    ほっとする夜…
                </div>
            </SparkleAura>
        </div>
    ),
};
