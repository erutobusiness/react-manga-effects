import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { ConcentrationLines } from './ConcentrationLines';

const meta = {
    title: 'Effects/ConcentrationLines',
    component: ConcentrationLines,
    parameters: {
        layout: 'fullscreen',
        docs: {
            description: {
                component:
                    'Opinionated preset wrapper over `SpeedLines` tuned for classic manga attention / focus framing without motion sickness.',
            },
        },
    },
    tags: ['autodocs'],
    argTypes: {
        preset: {
            control: 'radio',
            options: ['subtle', 'intense', 'darkened', 'anime'],
            table: { category: 'Preset', defaultValue: { summary: 'intense' } },
        },
        vignette: {
            control: 'boolean',
            table: { category: 'Appearance' },
        },
        animated: {
            control: 'boolean',
            table: { category: 'Animation' },
        },
        color: {
            control: 'color',
            table: { category: 'Appearance' },
        },
    },
} satisfies Meta<typeof ConcentrationLines>;

export default meta;
type Story = StoryObj<typeof meta>;

const SceneFrame = ({ children, caption }: { children: React.ReactNode; caption: string }) => (
    <div
        style={{
            width: '100vw',
            height: '100vh',
            position: 'relative',
            background: '#fff',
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
                padding: '1.5rem 2.5rem',
                border: '4px solid #111',
                background: '#fff',
                fontWeight: 900,
                fontSize: '2.25rem',
                letterSpacing: '0.06em',
                boxShadow: '8px 8px 0 #111',
            }}
        >
            {caption}
        </div>
        {children}
    </div>
);

export const Intense: Story = {
    args: { preset: 'intense' },
    render: (args) => (
        <SceneFrame caption="NANI?!">
            <ConcentrationLines {...args} />
        </SceneFrame>
    ),
};

export const Subtle: Story = {
    args: { preset: 'subtle' },
    render: (args) => (
        <SceneFrame caption="LOOK HERE">
            <ConcentrationLines {...args} />
        </SceneFrame>
    ),
};

export const Darkened: Story = {
    args: { preset: 'darkened' },
    render: (args) => (
        <SceneFrame caption="IMPOSSIBLE...">
            <ConcentrationLines {...args} />
        </SceneFrame>
    ),
};

export const AnimeCutIn: Story = {
    args: { preset: 'anime' },
    render: (args) => (
        <SceneFrame caption="CUT-IN!!">
            <ConcentrationLines {...args} />
        </SceneFrame>
    ),
};
