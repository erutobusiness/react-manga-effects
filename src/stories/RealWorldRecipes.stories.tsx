import type { Meta, StoryObj } from '@storybook/react';
import { useId, useState, type CSSProperties } from 'react';
import {
    MangaTheme,
    MangaReaction,
    ManpuAnchor,
    MangaToneFilter,
    ImpactFrame,
    BetaFlash,
    MangaAura,
    SpeechBubble,
    Onomatopoeia,
    LightbulbMark,
    BlushMark,
    ShockMark,
} from '../index';

const cardShell: CSSProperties = {
    border: '3px solid var(--manga-ink, #111111)',
    background: 'var(--manga-paper, #ffffff)',
    padding: 18,
    boxShadow: '5px 5px 0 var(--manga-ink, #111111)',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    boxSizing: 'border-box',
};

const cardTitle: CSSProperties = {
    fontSize: '0.78rem',
    fontWeight: 900,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    color: '#475569',
};

const AvatarIllustration = () => {
    const uid = useId().replace(/:/g, '');
    return (
        <svg viewBox="0 0 120 120" width="84" height="84" style={{ display: 'block' }}>
            <defs>
                <linearGradient id={`av-bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#60a5fa" />
                    <stop offset="100%" stopColor="#f472b6" />
                </linearGradient>
            </defs>
            <rect width="120" height="120" fill={`url(#av-bg-${uid})`} />
            <circle cx="60" cy="110" r="36" fill="#1e293b" />
            <circle cx="60" cy="56" r="26" fill="#fde6d0" stroke="#111111" strokeWidth="2.5" />
            <path
                d="M 33 56 C 32 30 48 22 64 23 C 82 24 90 38 87 58 L 80 42 L 70 52 L 60 40 L 48 52 Z"
                fill="#1e1b4b"
                stroke="#111111"
                strokeWidth="2.5"
                strokeLinejoin="round"
            />
            <circle cx="51" cy="59" r="3.2" fill="#111111" />
            <circle cx="69" cy="59" r="3.2" fill="#111111" />
            <path
                d="M 54 70 Q 60 75 66 70"
                fill="none"
                stroke="#111111"
                strokeWidth="2.4"
                strokeLinecap="round"
            />
        </svg>
    );
};

const CODE_SNIPPET = `import 'react-manga-effects/style.css';
import {
  MangaTheme, MangaReaction, ManpuAnchor, MangaToneFilter,
  SpeechBubble, LightbulbMark, BlushMark,
} from 'react-manga-effects';

export function MangaCTA() {
  return (
    <MangaTheme preset="monochrome">
      <MangaReaction trigger="click" effect="impact" sfx="ドン!!">
        <ManpuAnchor mark={<LightbulbMark size={38} mode="3d" variant="anime" />} position="top-right">
          <button type="button">今すぐ試す！</button>
        </ManpuAnchor>
      </MangaReaction>
    </MangaTheme>
  );
}`;

const RealWorldRecipesShowcase = () => {
    const [impactToken, setImpactToken] = useState(0);
    const [showCode, setShowCode] = useState(false);

    return (
        <MangaTheme preset="monochrome">
            <div
                style={{
                    maxWidth: 920,
                    margin: '0 auto',
                    padding: '18px 16px 26px',
                    fontFamily: 'system-ui, -apple-system, sans-serif',
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 14,
                        gap: 12,
                        flexWrap: 'wrap',
                    }}
                >
                    <div>
                        <div style={{ fontWeight: 900, fontSize: '1.15rem' }}>
                            Real-World UI Recipes — 実アプリ組み込み例
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#475569' }}>
                            CTAボタン・プロフィール画像・ヒーローバナー・404画面を数行のラッパーで漫画演出。
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowCode((v) => !v)}
                        style={{
                            padding: '6px 12px',
                            border: '2.5px solid #111',
                            background: showCode ? '#111' : '#fff',
                            color: showCode ? '#fff' : '#111',
                            fontWeight: 800,
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                        }}
                    >
                        {showCode ? 'Hide TSX' : 'View TSX Snippet'}
                    </button>
                </div>

                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                        gap: 16,
                    }}
                >
                    {/* Recipe 1: Manga CTA Button */}
                    <div style={cardShell}>
                        <div style={cardTitle}>
                            1. Manga CTA Button (MangaReaction + ManpuAnchor)
                        </div>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                minHeight: 124,
                                paddingTop: 12,
                            }}
                        >
                            <MangaReaction trigger="click" effect="impact" sfx="ドン!!">
                                <ManpuAnchor
                                    mark={<LightbulbMark size={40} mode="3d" variant="anime" />}
                                    position="top-right"
                                >
                                    <button
                                        type="button"
                                        style={{
                                            padding: '13px 28px',
                                            border: '3px solid #111111',
                                            background: '#fef08a',
                                            fontWeight: 900,
                                            fontSize: '1rem',
                                            cursor: 'pointer',
                                            boxShadow: '4px 4px 0 #111111',
                                        }}
                                    >
                                        クリックで必殺CTA！
                                    </button>
                                </ManpuAnchor>
                            </MangaReaction>
                        </div>
                    </div>

                    {/* Recipe 2: Manga-Filtered Profile Avatar */}
                    <div style={cardShell}>
                        <div style={cardTitle}>
                            2. Manga Profile Card (MangaToneFilter + ManpuAnchor)
                        </div>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 20,
                                minHeight: 124,
                            }}
                        >
                            <ManpuAnchor
                                mark={<BlushMark size={38} mode="3d" />}
                                position="bottom-right"
                            >
                                <MangaToneFilter preset="duotone" framed>
                                    <AvatarIllustration />
                                </MangaToneFilter>
                            </ManpuAnchor>
                            <SpeechBubble
                                variant="cheerful"
                                tailPosition="left"
                                style={{ fontSize: '0.88rem' }}
                            >
                                よろしくね！
                            </SpeechBubble>
                        </div>
                    </div>

                    {/* Recipe 3: Hero Banner with BetaFlash + ImpactFrame + Vertical Bubble */}
                    <div style={cardShell}>
                        <div style={cardTitle}>
                            3. Climax Hero Banner (BetaFlash + ImpactFrame + Vertical)
                        </div>
                        <ImpactFrame
                            active={impactToken > 0}
                            trigger={impactToken}
                            variant="shatter"
                            duration={260}
                            style={{ width: '100%', height: 156, border: '3px solid #111' }}
                        >
                            <BetaFlash innerRadius={34} rayCount={84} style={{ height: 156 }}>
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 16,
                                        cursor: 'pointer',
                                    }}
                                    onClick={() => setImpactToken((n) => n + 1)}
                                >
                                    <Onomatopoeia
                                        text="一閃!!"
                                        variant="impact"
                                        fontSize="2rem"
                                        color="#111111"
                                        strokeColor="#fde047"
                                        strokeWidth={6}
                                    />
                                    <SpeechBubble
                                        variant="normal"
                                        writingMode="vertical"
                                        tailPosition="left"
                                        style={{ fontSize: '0.78rem' }}
                                    >
                                        新章開幕
                                    </SpeechBubble>
                                </div>
                            </BetaFlash>
                        </ImpactFrame>
                    </div>

                    {/* Recipe 4: 404 / Empty State Card */}
                    <div style={cardShell}>
                        <div style={cardTitle}>
                            4. 404 / Empty State (MangaAura gloom + ShockMark)
                        </div>
                        <MangaAura
                            variant="gloom"
                            intensity={72}
                            style={{
                                height: 156,
                                border: '3px solid #111',
                                background: '#f8fafc',
                            }}
                        >
                            <div
                                style={{
                                    height: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: 28,
                                    padding: '0 16px 10px',
                                }}
                            >
                                <ShockMark size={50} mode="3d" variant="anime" />
                                <SpeechBubble
                                    variant="thought"
                                    tailPosition="bottom-left"
                                    style={{ fontSize: '0.84rem' }}
                                >
                                    ページが見つからない…
                                </SpeechBubble>
                            </div>
                        </MangaAura>
                    </div>
                </div>

                {showCode && (
                    <pre
                        style={{
                            marginTop: 14,
                            padding: 14,
                            background: '#0f172a',
                            color: '#f8fafc',
                            fontSize: '0.78rem',
                            overflowX: 'auto',
                            border: '3px solid #111',
                        }}
                    >
                        <code>{CODE_SNIPPET}</code>
                    </pre>
                )}
            </div>
        </MangaTheme>
    );
};

const meta = {
    title: 'Showcase/RealWorldRecipes',
    component: RealWorldRecipesShowcase,
    parameters: {
        layout: 'fullscreen',
        docs: {
            description: {
                component:
                    'Copy-ready UI recipes showing how to drop react-manga-effects into real React apps: CTA buttons, manga-filtered profile avatars, hero banners, and 404/empty states.',
            },
        },
    },
} satisfies Meta<typeof RealWorldRecipesShowcase>;

export default meta;
type Story = StoryObj<typeof meta>;

export const UiRecipes: Story = {
    name: 'Real-World UI Recipes',
};
