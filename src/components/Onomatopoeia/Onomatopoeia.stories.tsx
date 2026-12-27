import type { Meta, StoryObj } from '@storybook/react';
import React, { useState } from 'react';
import { Onomatopoeia } from './Onomatopoeia';

const meta = {
    title: 'Effects/Onomatopoeia',
    component: Onomatopoeia,
    parameters: {
        layout: 'centered',
        docs: {
            description: {
                component:
                    'Animated manga lettering (描き文字 / オノマトペ) with bold ink outlines, drop shadows, Japanese vertical mode, and 6 motion presets.',
            },
        },
    },
    tags: ['autodocs'],
    argTypes: {
        text: { control: 'text', table: { category: 'Content' } },
        variant: {
            control: 'select',
            options: ['impact', 'rumble', 'brake', 'bounce', 'pulse', 'float'],
            table: { category: 'Animation', defaultValue: { summary: 'impact' } },
        },
        intensity: {
            control: 'radio',
            options: ['low', 'medium', 'high'],
            table: { category: 'Animation', defaultValue: { summary: 'medium' } },
        },
        writingMode: {
            control: 'radio',
            options: ['horizontal', 'vertical'],
            table: { category: 'Layout', defaultValue: { summary: 'horizontal' } },
        },
        color: { control: 'color', table: { category: 'Appearance' } },
        strokeColor: { control: 'color', table: { category: 'Appearance' } },
        strokeWidth: {
            control: { type: 'range', min: 0, max: 14, step: 1 },
            table: { category: 'Appearance' },
        },
        angle: {
            control: { type: 'range', min: -45, max: 45, step: 1 },
            table: { category: 'Layout' },
        },
        stagger: {
            control: 'boolean',
            table: { category: 'Layout', defaultValue: { summary: 'true' } },
        },
        roughInk: {
            control: 'boolean',
            table: { category: 'Appearance', defaultValue: { summary: 'false' } },
        },
        loop: { control: 'boolean', table: { category: 'Animation' } },
    },
} satisfies Meta<typeof Onomatopoeia>;

export default meta;
type Story = StoryObj<typeof meta>;

const Replayable = (args: React.ComponentProps<typeof Onomatopoeia>) => {
    const [key, setKey] = useState(0);
    return (
        <div
            style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '2rem',
                padding: '2rem',
            }}
        >
            <div
                style={{
                    minHeight: 140,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <Onomatopoeia key={key} {...args} />
            </div>
            <button
                type="button"
                onClick={() => setKey((n) => n + 1)}
                style={{
                    padding: '6px 16px',
                    border: '2px solid #111',
                    background: '#fff',
                    fontWeight: 700,
                    cursor: 'pointer',
                }}
            >
                Replay Animation
            </button>
        </div>
    );
};

export const ImpactDon: Story = {
    name: 'Impact (ドン!!)',
    args: {
        text: 'ドン!!',
        variant: 'impact',
        intensity: 'high',
        color: '#1a1423',
        strokeColor: '#fde047',
        outerOutlineColor: '#1a1423',
        strokeWidth: 8,
        fontSize: '4.5rem',
        angle: -8,
        stagger: true,
        roughInk: true,
    },
    render: (args) => <Replayable {...args} />,
};

export const RumbleGogogo: Story = {
    name: 'Rumble Vertical (ゴゴゴゴ)',
    args: {
        text: 'ゴゴゴゴ',
        variant: 'rumble',
        intensity: 'medium',
        writingMode: 'vertical',
        color: '#4c1d95',
        strokeColor: '#f5f3ff',
        strokeWidth: 6,
        fontSize: '3.5rem',
        angle: -4,
    },
};

export const BrakeKikii: Story = {
    name: 'Brake (キキーッ)',
    args: {
        text: 'キキーッ!!',
        variant: 'brake',
        intensity: 'high',
        color: '#dc2626',
        strokeColor: '#fef2f2',
        strokeWidth: 6,
        fontSize: '3.75rem',
        angle: -10,
    },
    render: (args) => <Replayable {...args} />,
};

export const BounceBoyon: Story = {
    name: 'Bounce (ボヨン)',
    args: {
        text: 'ボヨン♪',
        variant: 'bounce',
        intensity: 'high',
        color: '#ec4899',
        strokeColor: '#ffffff',
        strokeWidth: 6,
        fontSize: '3.5rem',
        angle: 5,
    },
    render: (args) => <Replayable {...args} />,
};

export const PulseDoki: Story = {
    name: 'Pulse (ドキッ)',
    args: {
        text: 'ドキッ',
        variant: 'pulse',
        intensity: 'medium',
        color: '#e11d48',
        strokeColor: '#ffe4e6',
        strokeWidth: 6,
        fontSize: '3.75rem',
        angle: -4,
    },
};

export const FloatZawa: Story = {
    name: 'Float (ざわ…)',
    args: {
        text: 'ざわ…ざわ…',
        variant: 'float',
        intensity: 'medium',
        color: '#1e293b',
        strokeColor: '#e2e8f0',
        strokeWidth: 5,
        fontSize: '2.75rem',
        angle: -3,
    },
};
