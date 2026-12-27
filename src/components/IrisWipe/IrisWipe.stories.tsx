import type { Meta, StoryObj } from '@storybook/react';
import { IrisWipe } from './IrisWipe';
import React, { useState } from 'react';

const meta = {
    title: 'Effects/IrisWipe',
    component: IrisWipe,
    parameters: {
        layout: 'fullscreen',
    },
    tags: ['autodocs'],
    argTypes: {
        isOpen: {
            control: 'boolean',
            description: 'State of the iris (open = children visible)',
            table: { category: 'State', defaultValue: { summary: 'true' } },
        },
        duration: {
            control: { type: 'range', min: 100, max: 5000, step: 100 },
            description: 'Transition duration in ms',
            table: { category: 'Animation', defaultValue: { summary: '1000' } },
        },
        easing: {
            control: 'select',
            options: ['linear', 'easeIn', 'easeOut', 'easeInOut'],
            description: 'Easing preset',
            table: { category: 'Animation', defaultValue: { summary: 'easeInOut' } },
        },
        center: {
            control: 'object',
            description: 'Center point {x, y} in %',
            table: { category: 'Positioning', defaultValue: { summary: '{ x: 50, y: 50 }' } },
        },
        holdAt: {
            control: { type: 'range', min: 0, max: 100, step: 5 },
            description: 'Optional radius % where the iris pauses briefly ("tame" effect)',
            table: { category: 'Dramatic Pause', defaultValue: { summary: 'undefined' } },
        },
        holdDuration: {
            control: { type: 'range', min: 0, max: 2000, step: 100 },
            description: 'Pause duration in ms when holdAt is set',
            table: { category: 'Dramatic Pause', defaultValue: { summary: '500' } },
        },
        onComplete: { action: 'transition completed' },
    },
} satisfies Meta<typeof IrisWipe>;

export default meta;
type Story = StoryObj<typeof meta>;

// Wrapper for interactivity
const InteractiveWrapper = ({
    args,
    bg = '#000',
    text = 'SCENE 1',
}: {
    args: React.ComponentProps<typeof IrisWipe>;
    bg?: string;
    text?: string;
}) => {
    const [isOpen, setIsOpen] = useState(args.isOpen ?? true);

    // Sync state when the Storybook control changes. Compared during render
    // rather than written from an effect, which would render once with the old
    // value before correcting itself.
    // https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
    const [prevArgOpen, setPrevArgOpen] = useState(args.isOpen);
    if (args.isOpen !== prevArgOpen) {
        setPrevArgOpen(args.isOpen);
        setIsOpen(args.isOpen ?? true);
    }

    return (
        <div
            style={{
                width: '100vw',
                height: '100vh',
                background: bg, // Background represents "outside" or "before" content
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            {/* Control UI */}
            <div
                style={{
                    position: 'absolute',
                    top: 20,
                    left: 20,
                    zIndex: 100,
                    background: 'rgba(255,255,255,0.8)',
                    padding: '10px',
                    borderRadius: '8px',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                }}
            >
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    style={{
                        padding: '8px 16px',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        fontWeight: 'bold',
                        border: 'none',
                        background: isOpen ? '#ff4d4f' : '#52c41a',
                        color: 'white',
                        borderRadius: '4px',
                    }}
                >
                    {isOpen ? 'Close Iris' : 'Open Iris'}
                </button>
                <div style={{ marginTop: '5px', fontSize: '0.8rem', color: '#666' }}>
                    Click to toggle transition
                </div>
            </div>

            {/* Content Area */}
            <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                <IrisWipe
                    {...args}
                    isOpen={isOpen}
                    // If overlayColor is set, we might simulate an overlay, but IrisWipe masks itself.
                    // If we want a solid color wipe, we wrap a solid color div.
                >
                    {args.children || (
                        <div
                            style={{
                                width: '100%',
                                height: '100%',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                background:
                                    'radial-gradient(circle at 50% 45%, #fffdf5 0%, #dbeafe 60%, #93c5fd 100%)',
                                position: 'relative',
                            }}
                        >
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 800 600"
                                preserveAspectRatio="xMidYMid slice"
                                style={{
                                    position: 'absolute',
                                    inset: 0,
                                    width: '100%',
                                    height: '100%',
                                    opacity: 0.22,
                                }}
                            >
                                <defs>
                                    <pattern
                                        id="iris-demo-dots"
                                        width="16"
                                        height="16"
                                        patternUnits="userSpaceOnUse"
                                    >
                                        <circle cx="8" cy="8" r="2.2" fill="#1e3a8a" />
                                    </pattern>
                                </defs>
                                <rect width="800" height="600" fill="url(#iris-demo-dots)" />
                                <path
                                    d="M0 440 L220 260 L430 390 L640 210 L800 360 L800 600 L0 600 Z"
                                    fill="#1d4ed8"
                                    opacity="0.35"
                                />
                            </svg>
                            <h1
                                style={{
                                    position: 'relative',
                                    zIndex: 1,
                                    fontSize: '4rem',
                                    fontWeight: 900,
                                    letterSpacing: '0.08em',
                                    color: '#0f172a',
                                    textShadow: '4px 4px 0 #ffffff',
                                }}
                            >
                                {text}
                            </h1>
                        </div>
                    )}
                </IrisWipe>
            </div>
        </div>
    );
};

// --- Standard Stories ---

export const Default: Story = {
    args: {
        isOpen: true,
        children: null,
    },
    render: (args) => <InteractiveWrapper args={args} />,
};

export const PropDirection: Story = {
    name: 'Option: From Top Left',
    args: {
        isOpen: true,
        children: null,
        center: { x: 0, y: 0 },
        duration: 1500,
    },
    render: (args) => <InteractiveWrapper args={args} text="CORNER WIPE" />,
};

export const PropEasing: Story = {
    name: 'Option: Custom Easing',
    args: {
        isOpen: true,
        children: null,
        easing: 'easeOut',
        duration: 1200,
    },
    render: (args) => <InteractiveWrapper args={args} text="EASE OUT" />,
};

// --- Use Cases ---

export const SceneTransitionStandard: Story = {
    name: 'UseCase: Standard Scene',
    args: {
        isOpen: true,
        children: null,
        duration: 1000,
        easing: 'easeInOut',
        center: { x: 50, y: 50 },
    },
    render: (args) => <InteractiveWrapper args={args} bg="#000" text="NEXT SCENE" />,
};

export const DreamSequence: Story = {
    name: 'UseCase: Dream Reveal',
    args: {
        isOpen: true,
        children: null,
        duration: 3000,
        easing: 'easeOut',
        center: { x: 50, y: 50 },
    },
    render: (args) => <InteractiveWrapper args={args} bg="#fff" text="DREAM..." />,
};

export const DramaticEntry: Story = {
    name: 'UseCase: Dramatic Entry',
    args: {
        isOpen: true,
        children: null,
        duration: 4000,
        easing: 'easeIn',
        center: { x: 50, y: 80 },
    },
    render: (args) => <InteractiveWrapper args={args} bg="#220000" text="BOSS BATTLE" />,
};

export const AnimeTamePause: Story = {
    name: 'UseCase: Anime Tame Pause (holdAt)',
    args: {
        isOpen: true,
        children: null,
        duration: 1200,
        holdAt: 18,
        holdDuration: 700,
        easing: 'easeInOut',
        center: { x: 50, y: 50 },
    },
    render: (args) => <InteractiveWrapper args={args} bg="#0b0b10" text="TO BE CONTINUED..." />,
};
