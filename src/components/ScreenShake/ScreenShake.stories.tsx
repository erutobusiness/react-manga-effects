import type { Meta, StoryObj } from '@storybook/react';
import React, { useState } from 'react';
import { ScreenShake } from './ScreenShake';

const meta = {
    title: 'Effects/ScreenShake',
    component: ScreenShake,
    parameters: {
        layout: 'centered',
        docs: {
            description: {
                component:
                    'Impact vibration wrapper that shakes any child panel or full viewport horizontally, vertically, or randomly.',
            },
        },
    },
    tags: ['autodocs'],
    argTypes: {
        active: { control: 'boolean', table: { category: 'State' } },
        intensity: {
            control: { type: 'range', min: 0, max: 100, step: 5 },
            table: { category: 'Animation' },
        },
        duration: {
            control: { type: 'range', min: 100, max: 2000, step: 50 },
            table: { category: 'Animation' },
        },
        direction: {
            control: 'radio',
            options: ['random', 'horizontal', 'vertical'],
            table: { category: 'Animation' },
        },
        loop: { control: 'boolean', table: { category: 'Animation' } },
        onComplete: { action: 'shake completed' },
    },
} satisfies Meta<typeof ScreenShake>;

export default meta;
type Story = StoryObj<typeof meta>;

const InteractiveShake = (args: React.ComponentProps<typeof ScreenShake>) => {
    const [trigger, setTrigger] = useState(0);
    return (
        <div
            style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '1.5rem',
            }}
        >
            <ScreenShake {...args} trigger={trigger}>
                <div
                    style={{
                        width: 320,
                        height: 200,
                        border: '4px solid #111',
                        background: 'linear-gradient(135deg, #fff7ed 0%, #fed7aa 100%)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '8px 8px 0 #111',
                        fontWeight: 900,
                        fontSize: '2.25rem',
                    }}
                >
                    <span>IMPACT!!</span>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, marginTop: 8 }}>
                        Intensity: {args.intensity ?? 40}
                    </span>
                </div>
            </ScreenShake>
            <button
                type="button"
                onClick={() => setTrigger((n) => n + 1)}
                style={{
                    padding: '10px 20px',
                    fontSize: '1rem',
                    fontWeight: 800,
                    border: '3px solid #111',
                    background: '#ef4444',
                    color: '#fff',
                    cursor: 'pointer',
                    boxShadow: '4px 4px 0 #111',
                }}
            >
                Trigger Shake
            </button>
        </div>
    );
};

export const Default: Story = {
    args: {
        active: true,
        intensity: 55,
        duration: 450,
        direction: 'random',
        loop: false,
        children: null,
    },
    render: (args) => <InteractiveShake {...args} />,
};

export const EarthquakeLoop: Story = {
    args: {
        active: true,
        intensity: 75,
        direction: 'random',
        loop: true,
        children: null,
    },
    render: (args) => <InteractiveShake {...args} />,
};

export const HorizontalSlap: Story = {
    args: {
        active: true,
        intensity: 65,
        duration: 350,
        direction: 'horizontal',
        children: null,
    },
    render: (args) => <InteractiveShake {...args} />,
};
