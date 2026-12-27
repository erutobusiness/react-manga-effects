import type { Meta, StoryObj } from '@storybook/react';
import { useId } from 'react';
import { MangaToneFilter } from './MangaToneFilter';

const meta = {
    title: 'Effects/MangaToneFilter',
    component: MangaToneFilter,
    parameters: {
        layout: 'centered',
        docs: {
            description: {
                component:
                    'Transforms any photo, avatar, or illustration into authentic Japanese manga print (monochrome G-pen ink, halftone screen, 2-color shonen duotone, or sketch contour) using pure SVG filters with zero dependencies.',
            },
        },
    },
    tags: ['autodocs'],
} satisfies Meta<typeof MangaToneFilter>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Deterministic colorful anime-inspired sample artwork (offline-safe for Storybook & CI) */
const SamplePortrait = () => {
    const uid = useId().replace(/:/g, '');
    return (
        <svg viewBox="0 0 180 180" width="136" height="136" style={{ display: 'block' }}>
            <defs>
                <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="55%" stopColor="#f472b6" />
                    <stop offset="100%" stopColor="#fde047" />
                </linearGradient>
                <linearGradient id={`hair-${uid}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#1e1b4b" />
                    <stop offset="100%" stopColor="#4338ca" />
                </linearGradient>
            </defs>
            <rect width="180" height="180" fill={`url(#sky-${uid})`} />
            {/* Sun & clouds */}
            <circle cx="138" cy="42" r="24" fill="#fffbeb" opacity="0.92" />
            <path d="M 0 132 Q 45 110 90 128 T 180 124 L 180 180 L 0 180 Z" fill="#0f172a" />
            {/* Jacket & scarf */}
            <path d="M 42 180 Q 52 132 90 132 Q 128 132 138 180 Z" fill="#1e293b" />
            <path
                d="M 58 138 Q 90 156 126 138 L 154 152 L 140 166 L 114 152 Q 86 164 56 150 Z"
                fill="#ef4444"
            />
            {/* Face */}
            <ellipse
                cx="90"
                cy="90"
                rx="34"
                ry="38"
                fill="#fde6d0"
                stroke="#1e1b4b"
                strokeWidth="3"
            />
            {/* Spiky anime hair */}
            <path
                d="M 52 88 C 48 52 72 34 96 36 C 126 38 136 60 130 92 L 122 70 L 110 86 L 102 64 L 88 86 L 78 66 L 64 84 Z"
                fill={`url(#hair-${uid})`}
                stroke="#0f172a"
                strokeWidth="3"
                strokeLinejoin="round"
            />
            {/* Determined eyes & smirk */}
            <path d="M 68 88 L 82 91" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <path d="M 98 91 L 112 88" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <circle cx="76" cy="96" r="4.5" fill="#0f172a" />
            <circle cx="104" cy="96" r="4.5" fill="#0f172a" />
            <circle cx="74.5" cy="94.5" r="1.5" fill="#ffffff" />
            <circle cx="102.5" cy="94.5" r="1.5" fill="#ffffff" />
            <path
                d="M 80 112 Q 92 118 103 110"
                fill="none"
                stroke="#0f172a"
                strokeWidth="3"
                strokeLinecap="round"
            />
        </svg>
    );
};

export const PresetGallery: Story = {
    args: {
        children: null,
    },
    render: () => (
        <div
            style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, auto)',
                gap: 14,
                alignItems: 'center',
                justifyItems: 'center',
            }}
        >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
                <div style={{ border: '3px solid #111', lineHeight: 0 }}>
                    <SamplePortrait />
                </div>
                <span style={{ fontSize: '0.76rem', fontWeight: 800 }}>Original</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
                <MangaToneFilter preset="ink" framed>
                    <SamplePortrait />
                </MangaToneFilter>
                <span style={{ fontSize: '0.76rem', fontWeight: 800 }}>ink (2値インク)</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
                <MangaToneFilter preset="halftone" framed>
                    <SamplePortrait />
                </MangaToneFilter>
                <span style={{ fontSize: '0.76rem', fontWeight: 800 }}>halftone (網点)</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
                <MangaToneFilter preset="duotone" framed>
                    <SamplePortrait />
                </MangaToneFilter>
                <span style={{ fontSize: '0.76rem', fontWeight: 800 }}>duotone (2色刷り)</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
                <MangaToneFilter preset="sketch" framed>
                    <SamplePortrait />
                </MangaToneFilter>
                <span style={{ fontSize: '0.76rem', fontWeight: 800 }}>sketch (輪郭強調)</span>
            </div>
        </div>
    ),
};
