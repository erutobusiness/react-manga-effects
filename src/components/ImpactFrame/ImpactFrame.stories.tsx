import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { ImpactFrame, type ImpactFrameVariant } from './ImpactFrame';
import { Onomatopoeia } from '../Onomatopoeia';

const meta = {
    title: 'Effects/ImpactFrame',
    component: ImpactFrame,
    parameters: {
        layout: 'centered',
        docs: {
            description: {
                component:
                    'Sakuga-style high-contrast anime/manga impact frame overlay (shatter, invert, and flash presets). Fires a single non-strobing beat (WCAG 2.3.1 photosensitivity safe) and degrades cleanly under prefers-reduced-motion.',
            },
        },
    },
    tags: ['autodocs'],
} satisfies Meta<typeof ImpactFrame>;

export default meta;
type Story = StoryObj<typeof meta>;

const DemoTarget = ({ label }: { label: string }) => (
    <div
        style={{
            width: 210,
            height: 150,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #fef08a 0%, #fb923c 100%)',
            border: '3px solid #111111',
            boxSizing: 'border-box',
        }}
    >
        <Onomatopoeia text={label} variant="impact" fontSize="2rem" stagger={false} />
    </div>
);

const InteractiveImpactDemo = () => {
    const [token, setToken] = useState(0);
    const [variant, setVariant] = useState<ImpactFrameVariant>('shatter');
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
            <ImpactFrame
                active={token > 0}
                trigger={token}
                variant={variant}
                duration={260}
                style={{ width: 320, height: 190 }}
            >
                <div
                    style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'linear-gradient(135deg, #fde047 0%, #f97316 100%)',
                        border: '4px solid #111111',
                        boxSizing: 'border-box',
                    }}
                >
                    <Onomatopoeia key={token} text="一閃!!" variant="impact" fontSize="2.8rem" />
                </div>
            </ImpactFrame>
            <div style={{ display: 'flex', gap: 8 }}>
                {(['shatter', 'invert', 'flash'] as const).map((v) => (
                    <button
                        key={v}
                        type="button"
                        onClick={() => {
                            setVariant(v);
                            setToken((n) => n + 1);
                        }}
                        style={{
                            padding: '7px 14px',
                            border: '2.5px solid #111',
                            background: variant === v ? '#111' : '#fff',
                            color: variant === v ? '#fff' : '#111',
                            fontWeight: 800,
                            cursor: 'pointer',
                        }}
                    >
                        {v}
                    </button>
                ))}
            </div>
        </div>
    );
};

export const InteractiveTrigger: Story = {
    render: () => <InteractiveImpactDemo />,
};

export const PresetGallery: Story = {
    render: () => (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 210px)', gap: 14 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
                <ImpactFrame variant="shatter" holdPreview style={{ width: 210, height: 150 }}>
                    <DemoTarget label="ドォン!!" />
                </ImpactFrame>
                <span style={{ fontSize: '0.78rem', fontWeight: 800 }}>shatter</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
                <ImpactFrame variant="invert" holdPreview style={{ width: 210, height: 150 }}>
                    <DemoTarget label="ズバッ!!" />
                </ImpactFrame>
                <span style={{ fontSize: '0.78rem', fontWeight: 800 }}>invert</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
                <ImpactFrame variant="flash" holdPreview style={{ width: 210, height: 150 }}>
                    <DemoTarget label="閃光!!" />
                </ImpactFrame>
                <span style={{ fontSize: '0.78rem', fontWeight: 800 }}>flash</span>
            </div>
        </div>
    ),
};
