import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { LinearSpeedLines } from './LinearSpeedLines';

const meta = {
    title: 'Effects/LinearSpeedLines',
    component: LinearSpeedLines,
    parameters: {
        layout: 'fullscreen',
        docs: {
            description: {
                component:
                    'Parallel manga speed lines (流線 / 流し) for high-speed dashes, dramatic falls, and sudden braking scenes.',
            },
        },
    },
    tags: ['autodocs'],
    argTypes: {
        direction: {
            control: 'radio',
            options: ['horizontal', 'vertical'],
            table: { category: 'Direction', defaultValue: { summary: 'horizontal' } },
        },
        angle: {
            control: { type: 'range', min: -180, max: 180, step: 5 },
            table: { category: 'Direction' },
        },
        lineCount: {
            control: { type: 'range', min: 10, max: 250, step: 10 },
            table: { category: 'Appearance', defaultValue: { summary: '50' } },
        },
        color: {
            control: 'color',
            table: { category: 'Appearance', defaultValue: { summary: 'rgba(0, 0, 0, 0.65)' } },
        },
        speed: {
            control: { type: 'range', min: 0.1, max: 5, step: 0.1 },
            table: { category: 'Animation', defaultValue: { summary: '1' } },
        },
        animated: {
            control: 'boolean',
            table: { category: 'Animation', defaultValue: { summary: 'true' } },
        },
        reverse: {
            control: 'boolean',
            table: { category: 'Direction', defaultValue: { summary: 'false' } },
        },
    },
} satisfies Meta<typeof LinearSpeedLines>;

export default meta;
type Story = StoryObj<typeof meta>;

const DemoPanel = ({
    children,
    bg = '#fff',
    label,
}: {
    children: React.ReactNode;
    bg?: string;
    label: string;
}) => (
    <div
        style={{
            width: '100vw',
            height: '100vh',
            position: 'relative',
            background: bg,
            overflow: 'hidden',
        }}
    >
        <div
            style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                zIndex: 1,
                padding: '1.25rem 2.25rem',
                background: '#fff',
                border: '4px solid #111',
                fontWeight: 900,
                fontSize: '2.2rem',
                letterSpacing: '0.05em',
                boxShadow: '8px 8px 0 rgba(0,0,0,0.85)',
            }}
        >
            {label}
        </div>
        {children}
    </div>
);

export const HorizontalDash: Story = {
    args: {
        direction: 'horizontal',
        lineCount: 70,
        speed: 1.8,
        animated: true,
    },
    render: (args) => (
        <DemoPanel label="DASH!!">
            <LinearSpeedLines {...args} />
        </DemoPanel>
    ),
};

export const VerticalDrop: Story = {
    args: {
        direction: 'vertical',
        lineCount: 80,
        speed: 2.2,
        color: 'rgba(15, 23, 42, 0.75)',
        animated: true,
    },
    render: (args) => (
        <DemoPanel bg="#f1f5f9" label="FALLING!">
            <LinearSpeedLines {...args} />
        </DemoPanel>
    ),
};

export const DiagonalSlash: Story = {
    args: {
        angle: -25,
        lineCount: 90,
        speed: 2.5,
        color: 'rgba(220, 38, 38, 0.7)',
        animated: true,
    },
    render: (args) => (
        <DemoPanel bg="#18181b" label="SLICE!">
            <LinearSpeedLines {...args} />
        </DemoPanel>
    ),
};

export const StaticPrint: Story = {
    args: {
        direction: 'horizontal',
        lineCount: 60,
        animated: false,
    },
    render: (args) => (
        <DemoPanel label="STATIC PANEL">
            <LinearSpeedLines {...args} />
        </DemoPanel>
    ),
};
