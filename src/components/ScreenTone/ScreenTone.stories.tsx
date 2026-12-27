import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { ScreenTone } from './ScreenTone';

const meta = {
    title: 'Effects/ScreenTone',
    component: ScreenTone,
    parameters: {
        layout: 'centered',
        docs: {
            description: {
                component:
                    'SVG-powered manga screen tone textures (dots / lines / hatching / grainy noise) with configurable density, screen angle, and reveal animation.',
            },
        },
    },
    tags: ['autodocs'],
    argTypes: {
        pattern: {
            control: 'radio',
            options: ['dots', 'lines', 'hatching', 'noise'],
            table: { category: 'Pattern', defaultValue: { summary: 'dots' } },
        },
        density: {
            control: { type: 'range', min: 5, max: 95, step: 5 },
            table: { category: 'Pattern', defaultValue: { summary: '40' } },
        },
        scale: {
            control: { type: 'range', min: 0.5, max: 3, step: 0.1 },
            table: { category: 'Pattern', defaultValue: { summary: '1' } },
        },
        angle: {
            control: { type: 'range', min: 0, max: 180, step: 5 },
            table: { category: 'Pattern', defaultValue: { summary: '45' } },
        },
        opacity: {
            control: { type: 'range', min: 0.05, max: 1, step: 0.05 },
            table: { category: 'Appearance', defaultValue: { summary: '0.35' } },
        },
        color: { control: 'color', table: { category: 'Appearance' } },
        backgroundColor: { control: 'color', table: { category: 'Appearance' } },
        animate: { control: 'boolean', table: { category: 'Animation' } },
    },
} satisfies Meta<typeof ScreenTone>;

export default meta;
type Story = StoryObj<typeof meta>;

const toneCardStyle: React.CSSProperties = {
    width: 340,
    height: 220,
    border: '4px solid #111',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
};

const captionStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    fontWeight: 900,
    fontSize: '1.6rem',
    letterSpacing: '0.06em',
};

export const HalftoneDots: Story = {
    args: {
        pattern: 'dots',
        density: 45,
        opacity: 0.35,
        backgroundColor: '#fffdf7',
        style: toneCardStyle,
    },
    render: (args) => (
        <ScreenTone {...args}>
            <div style={captionStyle}>DOTS TONE</div>
        </ScreenTone>
    ),
};

export const RuledLines: Story = {
    args: {
        pattern: 'lines',
        density: 35,
        angle: -30,
        opacity: 0.4,
        backgroundColor: '#f8fafc',
        style: toneCardStyle,
    },
    render: (args) => (
        <ScreenTone {...args}>
            <div style={captionStyle}>LINES TONE</div>
        </ScreenTone>
    ),
};

export const CrossHatching: Story = {
    args: {
        pattern: 'hatching',
        density: 40,
        angle: 35,
        opacity: 0.45,
        backgroundColor: '#fef2f2',
        color: '#450a0a',
        style: toneCardStyle,
    },
    render: (args) => (
        <ScreenTone {...args}>
            <div style={captionStyle}>KAKIAMI (カケアミ)</div>
        </ScreenTone>
    ),
};

export const GrainNoise: Story = {
    args: {
        pattern: 'noise',
        density: 45,
        opacity: 0.55,
        color: '#1e293b',
        backgroundColor: '#f5f5f4',
        style: toneCardStyle,
    },
    render: (args) => (
        <ScreenTone {...args}>
            <div style={captionStyle}>SAND TONE</div>
        </ScreenTone>
    ),
};

export const AllPatternsGallery: Story = {
    render: () => (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 220px)', gap: 16 }}>
            {(['dots', 'lines', 'hatching', 'noise'] as const).map((pattern) => (
                <ScreenTone
                    key={pattern}
                    pattern={pattern}
                    density={45}
                    opacity={pattern === 'noise' ? 0.55 : 0.4}
                    backgroundColor="#ffffff"
                    style={{ height: 150, border: '3px solid #111' }}
                >
                    <div
                        style={{
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 900,
                            textTransform: 'uppercase',
                        }}
                    >
                        {pattern}
                    </div>
                </ScreenTone>
            ))}
        </div>
    ),
};
