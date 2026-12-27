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
                    'Procedural Japanese manga dialogue balloons covering 15 classic & fukidesign.com styles (`normal`, `rounded`, `rect`, `polygon`, `cloud`, `thought`, `shout`, `explosion`, `flash`, `whisper`, `wavy`, `handdrawn`, `underline`, `cheerful`, `narration`) with composable `tailStyle`, `shadow`, `shadowStyle`, `doubleBorder`, and vertical Japanese lettering.',
            },
        },
    },
    tags: ['autodocs'],
    argTypes: {
        variant: {
            control: 'select',
            options: [
                'normal',
                'rounded',
                'rect',
                'polygon',
                'cloud',
                'thought',
                'shout',
                'explosion',
                'flash',
                'whisper',
                'wavy',
                'handdrawn',
                'underline',
                'cheerful',
                'narration',
            ],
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
        tailStyle: {
            control: 'select',
            options: ['auto', 'curved', 'straight', 'slash', 'lightning', 'wavy', 'dots', 'none'],
            table: { category: 'Style', defaultValue: { summary: 'auto' } },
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
        shadow: {
            control: 'boolean',
            table: { category: 'Style', defaultValue: { summary: 'false' } },
        },
        shadowStyle: {
            control: 'select',
            options: ['solid', 'hatched', 'offset-fill'],
            table: { category: 'Style', defaultValue: { summary: 'solid' } },
        },
        doubleBorder: {
            control: 'boolean',
            table: { category: 'Style', defaultValue: { summary: 'false' } },
        },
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

export const ExplosionBurst: Story = {
    args: {
        variant: 'explosion',
        backgroundColor: '#fef08a',
        children: 'うおおおッ！！',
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

export const FlashInnerVoice: Story = {
    args: {
        variant: 'flash',
        children: 'まさか…あの時の！？',
    },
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

export const FukidesignFullCatalog: Story = {
    args: { children: '' },
    render: () => (
        <div
            style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: '72px 48px',
                padding: '48px 52px',
                alignItems: 'center',
                justifyItems: 'center',
                background: '#ffffff',
                maxWidth: 1040,
            }}
        >
            <SpeechBubble variant="normal" shadow={false}>
                丸・楕円 (normal)
            </SpeechBubble>
            <SpeechBubble variant="rounded" shadow={false}>
                ゆる角丸 (rounded)
            </SpeechBubble>
            <SpeechBubble
                variant="rect"
                shadow={false}
                tailStyle="slash"
                tailPosition="bottom-right"
            >
                モダン四角 (rect + slash)
            </SpeechBubble>
            <SpeechBubble
                variant="polygon"
                shadow={false}
                tailStyle="lightning"
                tailPosition="bottom-right"
            >
                カクカク (polygon)
            </SpeechBubble>
            <SpeechBubble variant="cloud" shadow={false}>
                モコモコ (cloud)
            </SpeechBubble>
            <SpeechBubble variant="thought" shadow={false}>
                思考・泡 (thought)
            </SpeechBubble>
            <SpeechBubble variant="shout" shadow={false} backgroundColor="#fef08a">
                ギザギザ (shout)
            </SpeechBubble>
            <SpeechBubble variant="explosion" shadow={false} backgroundColor="#fef08a">
                爆発パンク (explosion)
            </SpeechBubble>
            <SpeechBubble variant="flash" shadow={false}>
                ゲジゲジ (flash)
            </SpeechBubble>
            <SpeechBubble variant="whisper" shadow={false} tailPosition="bottom-right">
                ささやき (whisper)
            </SpeechBubble>
            <SpeechBubble variant="wavy" shadow={false}>
                ブルブル (wavy)
            </SpeechBubble>
            <SpeechBubble variant="handdrawn" shadow={false}>
                手書き風 (handdrawn)
            </SpeechBubble>
            <SpeechBubble variant="underline" shadow={false}>
                下線ノッチ (underline)
            </SpeechBubble>
            <SpeechBubble variant="cheerful" shadow={false}>
                キャピキャピ (cheerful)
            </SpeechBubble>
            <SpeechBubble variant="narration" shadow={false}>
                ナレーション (narration)
            </SpeechBubble>
        </div>
    ),
};

export const TailAndShadowStyles: Story = {
    args: { children: '' },
    render: () => (
        <div
            style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: '52px 44px',
                padding: '44px 48px',
                alignItems: 'center',
                justifyItems: 'center',
                maxWidth: 1000,
            }}
        >
            <SpeechBubble variant="normal" shadow={false}>
                影なし (shadow=false)
            </SpeechBubble>
            <SpeechBubble variant="normal" shadow shadowStyle="solid">
                黒ベタ影 (solid)
            </SpeechBubble>
            <SpeechBubble variant="rounded" shadow shadowStyle="hatched">
                斜線3D影 (hatched)
            </SpeechBubble>
            <SpeechBubble
                variant="rounded"
                shadow
                shadowStyle="offset-fill"
                backgroundColor="#fde047"
            >
                色ズレ (offset-fill)
            </SpeechBubble>
            <SpeechBubble
                variant="normal"
                shadow={false}
                tailStyle="slash"
                tailPosition="bottom-right"
            >
                モダン斜線 (slash)
            </SpeechBubble>
            <SpeechBubble
                variant="polygon"
                shadow={false}
                tailStyle="lightning"
                tailPosition="bottom-right"
            >
                稲妻しっぽ (lightning)
            </SpeechBubble>
            <SpeechBubble variant="normal" shadow={false} tailStyle="straight">
                直線しっぽ (straight)
            </SpeechBubble>
            <SpeechBubble variant="normal" shadow={false} tailStyle="wavy">
                震えしっぽ (wavy)
            </SpeechBubble>
            <SpeechBubble variant="normal" shadow={false} doubleBorder>
                二重線枠 (doubleBorder)
            </SpeechBubble>
        </div>
    ),
};

export const VerticalMangaDialogue: Story = {
    args: { children: '' },
    render: () => (
        <div
            style={{
                display: 'flex',
                gap: 44,
                padding: '44px 48px',
                alignItems: 'center',
                justifyContent: 'center',
                flexWrap: 'wrap',
            }}
        >
            <SpeechBubble variant="normal" writingMode="vertical" tailPosition="bottom-left">
                ここからが本番だ
            </SpeechBubble>
            <SpeechBubble variant="shout" writingMode="vertical" backgroundColor="#fef08a">
                なんだとッ！？
            </SpeechBubble>
            <SpeechBubble variant="thought" writingMode="vertical" tailPosition="bottom-left">
                まずい展開だ…
            </SpeechBubble>
            <SpeechBubble variant="whisper" writingMode="vertical" tailPosition="bottom-right">
                ここだけの話
            </SpeechBubble>
            <SpeechBubble variant="flash" writingMode="vertical">
                まさかあの時の
            </SpeechBubble>
            <SpeechBubble variant="narration" writingMode="vertical">
                その瞬間だった
            </SpeechBubble>
        </div>
    ),
};
