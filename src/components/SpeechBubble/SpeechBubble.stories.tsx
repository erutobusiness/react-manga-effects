import type { Meta, StoryObj } from '@storybook/react';
import { SpeechBubble } from './SpeechBubble';

const meta = {
    title: 'Effects/SpeechBubble',
    component: SpeechBubble,
    parameters: {
        layout: 'centered',
        docs: {
            description: {
                component:
                    'Manga dialogue balloons (`normal`, `shout`, `thought`, `whisper`, `narration`) with configurable tails, vertical Japanese text, and entrance animations.',
            },
        },
    },
    tags: ['autodocs'],
    argTypes: {
        variant: {
            control: 'select',
            options: ['normal', 'shout', 'thought', 'whisper', 'narration'],
            table: { category: 'Style', defaultValue: { summary: 'normal' } },
        },
        tailPosition: {
            control: 'select',
            options: [
                'bottom-left',
                'bottom-right',
                'top-left',
                'top-right',
                'left',
                'right',
                'none',
            ],
            table: { category: 'Layout', defaultValue: { summary: 'bottom-left' } },
        },
        writingMode: {
            control: 'radio',
            options: ['horizontal', 'vertical'],
            table: { category: 'Layout', defaultValue: { summary: 'horizontal' } },
        },
        animate: {
            control: 'radio',
            options: ['none', 'pop', 'shake'],
            table: { category: 'Animation', defaultValue: { summary: 'none' } },
        },
        backgroundColor: { control: 'color', table: { category: 'Colors' } },
        borderColor: { control: 'color', table: { category: 'Colors' } },
        textColor: { control: 'color', table: { category: 'Colors' } },
        borderWidth: {
            control: { type: 'range', min: 1, max: 8, step: 1 },
            table: { category: 'Style' },
        },
        shadow: { control: 'boolean', table: { category: 'Style' } },
    },
} satisfies Meta<typeof SpeechBubble>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NormalDialogue: Story = {
    args: {
        variant: 'normal',
        tailPosition: 'bottom-left',
        children: '次は俺の番だ！',
    },
};

export const ShoutExplosion: Story = {
    args: {
        variant: 'shout',
        animate: 'shake',
        backgroundColor: '#fef08a',
        children: 'なんだとッ！？',
    },
};

export const ThoughtCloud: Story = {
    args: {
        variant: 'thought',
        tailPosition: 'bottom-left',
        children: '（これはまずいかも…）',
    },
};

export const WhisperDialogue: Story = {
    args: {
        variant: 'whisper',
        tailPosition: 'bottom-right',
        children: 'ヒソヒソ…ここだけの話だよ',
    },
};

export const TailDirections: Story = {
    args: { children: '' },
    render: () => (
        <div
            style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 56,
                padding: 48,
                alignItems: 'center',
                justifyItems: 'center',
            }}
        >
            <SpeechBubble variant="normal" tailPosition="bottom-left">
                左下しっぽ
            </SpeechBubble>
            <SpeechBubble variant="normal" tailPosition="bottom-right">
                右下しっぽ
            </SpeechBubble>
            <SpeechBubble variant="normal" tailPosition="left">
                左しっぽ
            </SpeechBubble>
            <SpeechBubble variant="normal" tailPosition="right">
                右しっぽ
            </SpeechBubble>
            <SpeechBubble variant="normal" tailPosition="top-left">
                左上しっぽ
            </SpeechBubble>
            <SpeechBubble variant="normal" tailPosition="top-right">
                右上しっぽ
            </SpeechBubble>
        </div>
    ),
};

export const VerticalMangaLine: Story = {
    args: {
        variant: 'normal',
        writingMode: 'vertical',
        tailPosition: 'left',
        animate: 'pop',
        children: 'ここからが本番だ',
    },
};

export const AllVariantsGallery: Story = {
    args: { children: '' },
    render: () => (
        <div
            style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 54,
                alignItems: 'center',
                justifyContent: 'center',
                padding: 36,
            }}
        >
            <SpeechBubble variant="normal" tailPosition="bottom-left">
                通常のセリフ
            </SpeechBubble>
            <SpeechBubble variant="shout" backgroundColor="#fef08a">
                叫び！！
            </SpeechBubble>
            <SpeechBubble variant="thought" tailPosition="bottom-left">
                心の声…
            </SpeechBubble>
            <SpeechBubble variant="whisper" tailPosition="bottom-right">
                ヒソヒソ…
            </SpeechBubble>
            <SpeechBubble variant="narration">そのとき、物語は動き出した。</SpeechBubble>
        </div>
    ),
};
