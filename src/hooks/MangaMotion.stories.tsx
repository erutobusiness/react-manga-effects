import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { useMangaShake, useSquashAndStretch, type SquashStretchPreset } from './index';

const MotionPlayground = () => {
    const [preset, setPreset] = useState<SquashStretchPreset>('jump');
    const shake = useMangaShake({ intensity: 65, duration: 400, direction: 'random' });
    const squash = useSquashAndStretch({ preset, intensity: 1.2, duration: 480 });

    return (
        <div
            style={{
                display: 'flex',
                gap: '3rem',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 24,
            }}
        >
            <div
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}
            >
                <div
                    className={shake.className}
                    style={{
                        ...shake.style,
                        width: 180,
                        height: 120,
                        border: '4px solid #111',
                        background: '#fee2e2',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 900,
                        fontSize: '1.25rem',
                        boxShadow: '6px 6px 0 #111',
                    }}
                >
                    useMangaShake
                </div>
                <button
                    type="button"
                    onClick={shake.trigger}
                    style={{
                        padding: '8px 18px',
                        border: '3px solid #111',
                        background: '#ef4444',
                        color: '#fff',
                        fontWeight: 800,
                        cursor: 'pointer',
                    }}
                >
                    Trigger Shake
                </button>
            </div>

            <div
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}
            >
                <div
                    className={squash.className}
                    style={{
                        ...squash.style,
                        width: 180,
                        height: 120,
                        border: '4px solid #111',
                        background: '#fef08a',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 900,
                        fontSize: '1.1rem',
                        boxShadow: '6px 6px 0 #111',
                    }}
                >
                    Squash ({preset})
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                    {(['land', 'jump', 'impact', 'brake'] as const).map((p) => (
                        <button
                            key={p}
                            type="button"
                            onClick={() => {
                                setPreset(p);
                                squash.trigger();
                            }}
                            style={{
                                padding: '6px 12px',
                                border: '2px solid #111',
                                background: preset === p ? '#111' : '#fff',
                                color: preset === p ? '#fff' : '#111',
                                fontWeight: 700,
                                cursor: 'pointer',
                            }}
                        >
                            {p}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

const meta = {
    title: 'Hooks/MangaMotion',
    component: MotionPlayground,
    parameters: {
        layout: 'centered',
        docs: {
            description: {
                component:
                    'Imperative animation hooks (`useMangaShake` and `useSquashAndStretch`) for applying cartoon physics and impact recoil to any existing React element.',
            },
        },
    },
    tags: ['autodocs'],
} satisfies Meta<typeof MotionPlayground>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
