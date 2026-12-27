import React, { useMemo, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
    SpeechBubble,
    type SpeechBubbleAnimation,
    type SpeechBubbleShadowStyle,
    type SpeechBubbleTailPosition,
    type SpeechBubbleTailStyle,
    type SpeechBubbleVariant,
} from '../components/SpeechBubble';
import { ScreenTone } from '../components/ScreenTone';

const meta = {
    title: 'Showcase/Bubble Studio',
    parameters: {
        layout: 'padded',
        docs: {
            description: {
                component:
                    'Interactive Japanese manga speech-bubble playground. Mix all 15 balloon shapes, 7 tail styles, 6 attachment directions, flat or shadowed ink styles, and vertical Japanese lettering with live copy-pasteable JSX.',
            },
        },
    },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const VARIANT_OPTIONS: Array<{ value: SpeechBubbleVariant; label: string }> = [
    { value: 'normal', label: '丸・楕円' },
    { value: 'rounded', label: 'ゆる角丸' },
    { value: 'rect', label: '四角' },
    { value: 'polygon', label: 'カクカク' },
    { value: 'cloud', label: 'モコモコ' },
    { value: 'thought', label: '思考・泡' },
    { value: 'shout', label: 'ギザギザ' },
    { value: 'explosion', label: '爆発パンク' },
    { value: 'flash', label: 'ゲジゲジ' },
    { value: 'whisper', label: 'ささやき' },
    { value: 'wavy', label: 'ブルブル' },
    { value: 'handdrawn', label: '手書き風' },
    { value: 'underline', label: '下線ノッチ' },
    { value: 'cheerful', label: 'キャピキャピ' },
    { value: 'narration', label: 'ナレーション' },
];

const TAIL_STYLE_OPTIONS: Array<{ value: SpeechBubbleTailStyle; label: string }> = [
    { value: 'auto', label: '自動' },
    { value: 'curved', label: '曲線' },
    { value: 'straight', label: '直線' },
    { value: 'slash', label: 'モダン斜線' },
    { value: 'lightning', label: '稲妻' },
    { value: 'wavy', label: '震え' },
    { value: 'dots', label: '泡3点' },
    { value: 'none', label: 'なし' },
];

const TAIL_POS_OPTIONS: Array<{ value: SpeechBubbleTailPosition; label: string }> = [
    { value: 'bottom-left', label: '左下' },
    { value: 'bottom-right', label: '右下' },
    { value: 'left', label: '左' },
    { value: 'right', label: '右' },
    { value: 'top-left', label: '左上' },
    { value: 'top-right', label: '右上' },
    { value: 'none', label: 'なし' },
];

type ShadowPreset = 'none' | SpeechBubbleShadowStyle;
const SHADOW_OPTIONS: Array<{ value: ShadowPreset; label: string }> = [
    { value: 'none', label: '影なし (漫画標準)' },
    { value: 'solid', label: '黒ベタ影' },
    { value: 'hatched', label: '斜線3D影' },
    { value: 'offset-fill', label: '色ズレ' },
];

const COLOR_PRESETS = [
    { name: '漫画モノクロ', bg: '#ffffff', border: '#111111', text: '#111111' },
    { name: '叫びイエロー', bg: '#fef08a', border: '#111111', text: '#111111' },
    { name: '少女ピンク', bg: '#fff1f2', border: '#be123c', text: '#881337' },
    { name: 'モダンシアン', bg: '#e0f2fe', border: '#0f172a', text: '#0f172a' },
    { name: 'シリアス黒', bg: '#111827', border: '#111827', text: '#f8fafc' },
];

const pillStyle = (active: boolean): React.CSSProperties => ({
    padding: '5px 10px',
    fontSize: '0.8rem',
    fontWeight: 700,
    border: '2px solid #111111',
    background: active ? '#111111' : '#ffffff',
    color: active ? '#ffffff' : '#111111',
    cursor: 'pointer',
    lineHeight: 1.2,
});

const sectionTitleStyle: React.CSSProperties = {
    fontSize: '0.75rem',
    fontWeight: 800,
    letterSpacing: '0.04em',
    color: '#334155',
    marginBottom: 6,
    textTransform: 'uppercase',
};

const BubbleStudioPlayground: React.FC = () => {
    const [text, setText] = useState('ここからが本番だ！！');
    const [variant, setVariant] = useState<SpeechBubbleVariant>('normal');
    const [tailStyle, setTailStyle] = useState<SpeechBubbleTailStyle>('auto');
    const [tailPosition, setTailPosition] = useState<SpeechBubbleTailPosition>('bottom-left');
    const [shadowPreset, setShadowPreset] = useState<ShadowPreset>('none');
    const [doubleBorder, setDoubleBorder] = useState(false);
    const [writingMode, setWritingMode] = useState<'horizontal' | 'vertical'>('horizontal');
    const [animate, setAnimate] = useState<SpeechBubbleAnimation>('none');
    const [borderWidth, setBorderWidth] = useState(3);
    const [bgColor, setBgColor] = useState('#ffffff');
    const [borderColor, setBorderColor] = useState('#111111');
    const [textColor, setTextColor] = useState('#111111');
    const [copied, setCopied] = useState(false);

    const hasShadow = shadowPreset !== 'none';
    const shadowStyle: SpeechBubbleShadowStyle = shadowPreset === 'none' ? 'solid' : shadowPreset;

    const jsxCode = useMemo(() => {
        const props: string[] = [];
        if (variant !== 'normal') props.push(`variant="${variant}"`);
        if (tailPosition !== 'bottom-left') props.push(`tailPosition="${tailPosition}"`);
        if (tailStyle !== 'auto') props.push(`tailStyle="${tailStyle}"`);
        if (writingMode !== 'horizontal') props.push(`writingMode="${writingMode}"`);
        if (animate !== 'none') props.push(`animate="${animate}"`);
        if (hasShadow) {
            props.push('shadow');
            if (shadowStyle !== 'solid') props.push(`shadowStyle="${shadowStyle}"`);
        }
        if (doubleBorder) props.push('doubleBorder');
        if (borderWidth !== 3) props.push(`borderWidth={${borderWidth}}`);
        if (bgColor !== '#ffffff') props.push(`backgroundColor="${bgColor}"`);
        if (borderColor !== '#111111') props.push(`borderColor="${borderColor}"`);
        if (textColor !== '#111111') props.push(`textColor="${textColor}"`);

        const attrStr = props.length > 0 ? ` ${props.join(' ')}` : '';
        return `<SpeechBubble${attrStr}>${text}</SpeechBubble>`;
    }, [
        variant,
        tailPosition,
        tailStyle,
        writingMode,
        animate,
        hasShadow,
        shadowStyle,
        doubleBorder,
        borderWidth,
        bgColor,
        borderColor,
        textColor,
        text,
    ]);

    const handleCopy = () => {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            void navigator.clipboard.writeText(jsxCode);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1400);
        }
    };

    return (
        <div
            style={{
                maxWidth: 980,
                margin: '0 auto',
                fontFamily: 'system-ui, -apple-system, sans-serif',
                display: 'flex',
                flexDirection: 'column',
                gap: 18,
            }}
        >
            {/* Header */}
            <div
                style={{
                    border: '3px solid #111111',
                    padding: '14px 18px',
                    background: '#ffffff',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                }}
            >
                <div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#111111' }}>
                        SpeechBubble Studio — 吹き出しビルダー
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#475569', marginTop: 2 }}>
                        15 種のシルエット × 7 種のしっぽ × 影・二重枠・縦書きを組み合わせて JSX
                        を生成できます
                    </div>
                </div>
                <input
                    type="text"
                    aria-label="Dialogue text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    style={{
                        padding: '8px 12px',
                        fontSize: '0.92rem',
                        fontWeight: 700,
                        border: '2px solid #111111',
                        minWidth: 240,
                    }}
                />
            </div>

            {/* Live Preview Canvas */}
            <div style={{ border: '3px solid #111111', overflow: 'hidden' }}>
                <ScreenTone pattern="dots" density={26} opacity={0.18} backgroundColor="#f8fafc">
                    <div
                        style={{
                            minHeight: 240,
                            width: '100%',
                            boxSizing: 'border-box',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: 48,
                        }}
                    >
                        <SpeechBubble
                            variant={variant}
                            tailPosition={tailPosition}
                            tailStyle={tailStyle}
                            writingMode={writingMode}
                            animate={animate}
                            shadow={hasShadow}
                            shadowStyle={shadowStyle}
                            doubleBorder={doubleBorder}
                            borderWidth={borderWidth}
                            backgroundColor={bgColor}
                            borderColor={borderColor}
                            textColor={textColor}
                            style={{ fontSize: '1.1rem' }}
                        >
                            {text || 'セリフを入力'}
                        </SpeechBubble>
                    </div>
                </ScreenTone>
            </div>

            {/* Controls Grid */}
            <div
                style={{
                    border: '3px solid #111111',
                    padding: 16,
                    background: '#ffffff',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                    gap: 16,
                }}
            >
                <div style={{ gridColumn: '1 / -1' }}>
                    <div style={sectionTitleStyle}>Shape (15 Variants)</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {VARIANT_OPTIONS.map((opt) => (
                            <button
                                key={opt.value}
                                type="button"
                                style={pillStyle(variant === opt.value)}
                                onClick={() => setVariant(opt.value)}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <div style={sectionTitleStyle}>Tail Style</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {TAIL_STYLE_OPTIONS.map((opt) => (
                            <button
                                key={opt.value}
                                type="button"
                                style={pillStyle(tailStyle === opt.value)}
                                onClick={() => setTailStyle(opt.value)}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <div style={sectionTitleStyle}>Tail Position</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {TAIL_POS_OPTIONS.map((opt) => (
                            <button
                                key={opt.value}
                                type="button"
                                style={pillStyle(tailPosition === opt.value)}
                                onClick={() => setTailPosition(opt.value)}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <div style={sectionTitleStyle}>Shadow &amp; Border</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {SHADOW_OPTIONS.map((opt) => (
                            <button
                                key={opt.value}
                                type="button"
                                style={pillStyle(shadowPreset === opt.value)}
                                onClick={() => setShadowPreset(opt.value)}
                            >
                                {opt.label}
                            </button>
                        ))}
                        <button
                            type="button"
                            style={pillStyle(doubleBorder)}
                            onClick={() => setDoubleBorder((v) => !v)}
                        >
                            二重線枠
                        </button>
                    </div>
                </div>

                <div>
                    <div style={sectionTitleStyle}>Writing / Motion / Stroke ({borderWidth}px)</div>
                    <div
                        style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}
                    >
                        <button
                            type="button"
                            style={pillStyle(writingMode === 'horizontal')}
                            onClick={() => setWritingMode('horizontal')}
                        >
                            横書き
                        </button>
                        <button
                            type="button"
                            style={pillStyle(writingMode === 'vertical')}
                            onClick={() => setWritingMode('vertical')}
                        >
                            縦書き
                        </button>
                        {(['none', 'pop', 'shake'] as const).map((a) => (
                            <button
                                key={a}
                                type="button"
                                style={pillStyle(animate === a)}
                                onClick={() => setAnimate(a)}
                            >
                                {a}
                            </button>
                        ))}
                        <input
                            type="range"
                            aria-label="Border width"
                            min={1}
                            max={6}
                            step={0.5}
                            value={borderWidth}
                            onChange={(e) => setBorderWidth(Number(e.target.value))}
                            style={{ width: 90 }}
                        />
                    </div>
                </div>

                <div>
                    <div style={sectionTitleStyle}>Color Presets</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {COLOR_PRESETS.map((p) => (
                            <button
                                key={p.name}
                                type="button"
                                style={{
                                    ...pillStyle(bgColor === p.bg && borderColor === p.border),
                                    background: p.bg,
                                    color: p.text,
                                    borderColor: p.border,
                                }}
                                onClick={() => {
                                    setBgColor(p.bg);
                                    setBorderColor(p.border);
                                    setTextColor(p.text);
                                }}
                            >
                                {p.name}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Live JSX Code Snippet */}
            <div
                style={{
                    border: '3px solid #111111',
                    background: '#0f172a',
                    color: '#f8fafc',
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    flexWrap: 'wrap',
                }}
            >
                <code
                    style={{ fontFamily: 'ui-monospace, Consolas, monospace', fontSize: '0.85rem' }}
                >
                    {jsxCode}
                </code>
                <button
                    type="button"
                    onClick={handleCopy}
                    style={{
                        padding: '6px 12px',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        border: '2px solid #f8fafc',
                        background: copied ? '#22c55e' : 'transparent',
                        color: '#ffffff',
                        cursor: 'pointer',
                    }}
                >
                    {copied ? 'Copied!' : 'Copy JSX'}
                </button>
            </div>
        </div>
    );
};

export const InteractiveBuilder: Story = {
    render: () => <BubbleStudioPlayground />,
};
