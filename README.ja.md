# react-manga-effects（日本語ガイド）

> 日本の漫画・アニメ演出を React アプリへ手軽に組み込める軽量エフェクトライブラリ。吹き出し 15 種・集中線・インパクトフレーム・漫画調トーンフィルタ・漫符 14 種・オノマトペ・トランジションを、外部依存ゼロの 37 コンポーネント＋3 フックで提供します。

- **ライブデモ（Storybook）**: https://erutobusiness.github.io/react-manga-effects/
- **English README**: [README.md](README.md)
- **AI エージェント向け仕様書**: [llms.txt](https://erutobusiness.github.io/react-manga-effects/llms.txt) / [llms-full.txt](https://erutobusiness.github.io/react-manga-effects/llms-full.txt)

## コマ割りレイアウト用コンパニオンライブラリ

- **`react-manga-effects`**（本パッケージ）: 吹き出し・集中線・ベタフラッシュ・インパクトフレーム・トーンフィルタ・漫符・オノマトペ・トランジションなどの演出・装飾エフェクトに特化しています（同梱の `PanelLayout` / `MangaPanel` は簡易デモ用の軽量枠です）。
- **[`react-manga-layouts`](https://github.com/erutobusiness/react-manga-layouts)**（[npm](https://www.npmjs.com/package/react-manga-layouts) / [Storybook](https://erutobusiness.github.io/react-manga-layouts/)）: 日本の商業漫画向けコマ割り、等幅の斜めガター、右→左の読み順とスマホ縦積み、統合見開き、半クリップはみ出し、紙質、統合リーダー、縦読み Webtoon を担う独立したゼロ依存レイアウトエンジンです。

両パッケージはランタイム依存ゼロで独立しており、通常の JSX と共通の `--manga-*` CSS 変数でそのまま組み合わせて使えます。

## 特徴

- **外部依存ゼロ・軽量**: React 17 / 18 / 19 対応、ESM / CJS 両対応、Tree-shaking 対応。
- **現代の日本漫画を基準にしたデフォルト**: `SpeechBubble` は影なしフラットな G ペン調（縦書き `writingMode="vertical"` 対応）、漫符は 2D フラット基準、`PageTurn` は右開き（`rtl`）基準。
- **既存 UI に 1 行で被せられる DX ラッパー**:
  - `<ManpuAnchor>` でボタンやアバターの角に漫符・吹き出しを固定
  - `<MangaReaction>` でクリック・ホバー・画面内表示時のヒット演出＋揺れ＋擬音を一括設定
  - `<MangaTheme>` の CSS 変数（`--manga-ink` / `--manga-paper` / `--manga-accent`）が SVG・HTML5 Canvas の両方に自動反映
- **Tailwind CSS v4 / React 19 / Next.js App Router 対応**:
  - `react-manga-effects/style.css` は `@layer manga-effects` でラップ済み（Tailwind のユーティリティクラスが `!important` なしで上書き可能）
  - 全 37 コンポーネントで React 19 の `ref` 直接受け渡しと決定的な SSR（`renderToString`）に対応
- **npm と `shadcn` レジストリの両方で導入可能**: パッケージ依存を増やさずソースコード単位でコピー導入することもできます。

## インストール

### npm から導入

```bash
npm install react-manga-effects
```

アプリのエントリポイントで CSS を 1 回インポートします。

```tsx
import 'react-manga-effects/style.css';
```

### `shadcn` レジストリからコンポーネント単位でコピー導入

```bash
npx shadcn add https://erutobusiness.github.io/react-manga-effects/r/speech-bubble.json
npx shadcn add https://erutobusiness.github.io/react-manga-effects/r/impact-frame.json
npx shadcn add https://erutobusiness.github.io/react-manga-effects/r/manga-tone-filter.json
npx shadcn add https://erutobusiness.github.io/react-manga-effects/r/manga-reaction.json
```

全 14 アイテムの一覧は [`/r/registry.json`](https://erutobusiness.github.io/react-manga-effects/r/registry.json) にあります。

## クイックスタート

```tsx
import 'react-manga-effects/style.css';
import {
    MangaTheme,
    MangaReaction,
    ManpuAnchor,
    MangaToneFilter,
    SpeechBubble,
    LightbulbMark,
} from 'react-manga-effects';

export function MangaCTA() {
    return (
        <MangaTheme preset="monochrome">
            <MangaReaction trigger="click" effect="impact" sfx="ドン!!">
                <ManpuAnchor
                    mark={<LightbulbMark size={38} mode="3d" variant="anime" />}
                    position="top-right"
                >
                    <SpeechBubble variant="normal">ここからが本番だ！</SpeechBubble>
                </ManpuAnchor>
            </MangaReaction>

            <MangaToneFilter preset="duotone" framed>
                <img src="/avatar.jpg" alt="漫画調プロフィール画像" width={120} height={120} />
            </MangaToneFilter>
        </MangaTheme>
    );
}
```

## 収録コンポーネント・フック一覧（37 コンポーネント＋3 フック）

| カテゴリ | エクスポート | 主な用途 |
| --- | --- | --- |
| **集中線・背景・フィルタ** | `SpeedLines`, `ConcentrationLines`, `LinearSpeedLines`, `BetaFlash`, `SparkleAura`, `MangaAura`, `ImpactFrame`, `MangaToneFilter`, `ScreenTone` | 放射・平行スピード線、ベタフラッシュ、少女漫画キラキラ、威圧/炎/ズーンオーラ、インパクトフレーム、漫画調 2 値/網点/2 色刷りフィルタ、SVG スクリーントーン |
| **吹き出し・擬音・揺れ** | `SpeechBubble`, `Onomatopoeia`, `ScreenShake` | 15 種の漫画吹き出し（縦書き・7 種のしっぽ・影モード対応）、縁取りオノマトペ（6 種の動き・縦書き・かすれインク）、画面揺れ |
| **DX ラッパー・テーマ** | `MangaTheme`, `ManpuAnchor`, `MangaReaction` | 6 種のテーマプリセット、四隅への漫符固定、クリック/ホバー/スクロール連動の反応演出 |
| **場面転換トランジション** | `IrisWipe`, `HalftoneWipe`, `FlashFade`, `SlashCut`, `PanelSlide`, `PageTurn`, `PaperTear` | 溜め付きアイリスワイプ、網点ワイプ、ホワイトアウト、斬撃カット、コマスライド、3D ページめくり、紙破り |
| **漫符（14 種）** | `HeartMark`, `AngerMark`, `SweatMark`, `MoyamoyaMark`, `TearMark`, `SparkleMark`, `ShockMark`, `SleepBubble`, `ExclamationMark`, `QuestionMark`, `BlushMark`, `LightbulbMark`, `MusicNoteMark`, `BrokenHeartMark` | 2D フラット / 3D セル両対応の感情マーク群 |
| **簡易コマ枠** | `PanelLayout`, `MangaPanel` | デモや組み合わせ表示に使える軽量グリッド枠 |
| **モーション・バーストフック** | `useMangaShake`, `useSquashAndStretch`, `useMangaBurst` | 命令的な揺れ・潰れ伸び・座標指定ヒットバースト＋擬音発火 |

## 実アプリ導入時のポイント

- **Tailwind CSS v4 との併用**: `react-manga-effects/style.css` は `@layer manga-effects` 内に収まっているため、Tailwind のユーティリティクラスが常に優先されます。
- **Next.js App Router（SSR）**: ビルド済みバンドル先頭に `"use client";` が付与されており、全コンポーネントで `renderToString` による決定的 SSR を検証しています。
- **動きの軽減（`prefers-reduced-motion`）**: OS 設定が有効な場合、アニメーションは自動で抑制され、`ImpactFrame` は明滅を避けた静かな強調表現に切り替わります（単発ビート設計で WCAG 2.3.1 閃光基準にも配慮しています）。
- **Storybook の見どころ**:
  - `Showcase → RealWorldRecipes`: CTA ボタン・プロフィール画像・ヒーローバナー・404 画面の組み込み例とコピー用コード
  - `Showcase → Bubble Studio`: 15 種の吹き出し・しっぽ・縦書きをリアルタイム調整して JSX をコピー
  - `Showcase → MangaScene`: テーマ切替・インパクトフレーム・全演出をまとめて動かせるライブページ

## ライセンス

MIT © [erutobusiness](https://github.com/erutobusiness)
