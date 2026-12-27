import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'r');
const BASE_URL = 'https://erutobusiness.github.io/react-manga-effects/r';

const readSrc = (relPath) =>
    fs.readFileSync(path.join(ROOT, 'src', relPath), 'utf8').replace(/\r\n/g, '\n');

/**
 * Maps each `src/<rel>` path to a target path under `components/manga-effects/<rel>`
 * so relative imports (e.g. `../../utils/validation`) resolve verbatim after `npx shadcn add`.
 */
const makeFiles = (relPaths) =>
    relPaths.map((rel) => ({
        path: `components/manga-effects/${rel}`,
        type: rel.startsWith('hooks/')
            ? 'registry:hook'
            : rel.startsWith('utils/') || rel.startsWith('types/')
              ? 'registry:lib'
              : 'registry:component',
        target: `components/manga-effects/${rel}`,
        content: readSrc(rel),
    }));

const ITEMS = [
    {
        name: 'speech-bubble',
        type: 'registry:component',
        title: 'SpeechBubble',
        description:
            '15 Japanese manga speech balloon shapes (normal, rounded, rect, polygon, cloud, thought, shout, explosion, flash/gejigeji, whisper, wavy, handdrawn, underline, cheerful, narration) with 7 tail styles and shadow modes.',
        files: [
            'utils/validation.ts',
            'components/SpeechBubble/bubblePaths.ts',
            'components/SpeechBubble/SpeechBubble.module.css',
            'components/SpeechBubble/SpeechBubble.tsx',
            'components/SpeechBubble/index.ts',
        ],
    },
    {
        name: 'beta-flash',
        type: 'registry:component',
        title: 'BetaFlash',
        description:
            'Classic Japanese manga beta-flash background (solid black ink outer border with dense sharp white radial burst needles).',
        files: [
            'types/index.ts',
            'utils/validation.ts',
            'components/BetaFlash/BetaFlash.module.css',
            'components/BetaFlash/BetaFlash.tsx',
            'components/BetaFlash/index.ts',
        ],
    },
    {
        name: 'sparkle-aura',
        type: 'registry:component',
        title: 'SparkleAura',
        description:
            'Shoujo manga sparkle stars, glowing firefly bokeh orbs, and dreamy diagonal light beams background overlay.',
        files: [
            'utils/validation.ts',
            'components/SparkleAura/SparkleAura.module.css',
            'components/SparkleAura/SparkleAura.tsx',
            'components/SparkleAura/index.ts',
        ],
    },
    {
        name: 'manga-aura',
        type: 'registry:component',
        title: 'MangaAura',
        description:
            'Japanese manga menacing pressure wisps, fighting-spirit flames, and heavy descending gloom aura overlay.',
        files: [
            'utils/validation.ts',
            'components/MangaAura/MangaAura.module.css',
            'components/MangaAura/MangaAura.tsx',
            'components/MangaAura/index.ts',
        ],
    },
    {
        name: 'impact-frame',
        type: 'registry:component',
        title: 'ImpactFrame',
        description:
            'Sakuga-style high-contrast anime/manga impact frame overlay (shatter, invert, flash) with WCAG 2.3.1 non-strobing safety and prefers-reduced-motion fallback.',
        files: [
            'utils/validation.ts',
            'components/ImpactFrame/ImpactFrame.module.css',
            'components/ImpactFrame/ImpactFrame.tsx',
            'components/ImpactFrame/index.ts',
        ],
    },
    {
        name: 'manga-tone-filter',
        type: 'registry:component',
        title: 'MangaToneFilter',
        description:
            'Pure SVG filter + halftone screen wrapper that transforms photos, avatars, or cards into monochrome G-pen ink, halftone print, 2-color shonen duotone, or sketch contours.',
        files: [
            'utils/validation.ts',
            'components/MangaToneFilter/MangaToneFilter.module.css',
            'components/MangaToneFilter/MangaToneFilter.tsx',
            'components/MangaToneFilter/index.ts',
        ],
    },
    {
        name: 'manga-theme',
        type: 'registry:component',
        title: 'MangaTheme',
        description:
            'CSS variable theme provider (--manga-ink, --manga-paper, --manga-accent, --manga-font) with monochrome, shonen, shoujo, cyber, sepia, and dark presets.',
        files: [
            'utils/theme.ts',
            'components/MangaTheme/MangaTheme.module.css',
            'components/MangaTheme/MangaTheme.tsx',
            'components/MangaTheme/index.ts',
        ],
    },
    {
        name: 'manpu-anchor',
        type: 'registry:component',
        title: 'ManpuAnchor',
        description:
            'One-line positioning wrapper to pin any Manpu emotion mark or SpeechBubble to corners/edges of avatars, buttons, or cards.',
        files: [
            'components/ManpuAnchor/ManpuAnchor.module.css',
            'components/ManpuAnchor/ManpuAnchor.tsx',
            'components/ManpuAnchor/index.ts',
        ],
    },
    {
        name: 'use-manga-burst',
        type: 'registry:hook',
        title: 'useMangaBurst',
        description:
            'Imperative one-shot manga hit-burst hook (impact, sparkle, slash, shock + floating Japanese SFX) on an auto-cleaned viewport canvas.',
        files: ['utils/validation.ts', 'utils/theme.ts', 'hooks/useMangaBurst.ts'],
    },
    {
        name: 'manga-reaction',
        type: 'registry:component',
        title: 'MangaReaction',
        description:
            'Declarative click/hover/inView manga reaction wrapper firing impact bursts, recoil shake, squash-and-stretch, and optional SFX with zero boilerplate.',
        files: [
            'utils/validation.ts',
            'utils/theme.ts',
            'hooks/MangaMotion.module.css',
            'hooks/useMangaShake.ts',
            'hooks/useSquashAndStretch.ts',
            'hooks/useMangaBurst.ts',
            'components/MangaReaction/MangaReaction.module.css',
            'components/MangaReaction/MangaReaction.tsx',
            'components/MangaReaction/index.ts',
        ],
    },
    {
        name: 'onomatopoeia',
        type: 'registry:component',
        title: 'Onomatopoeia',
        description:
            'Outlined Japanese manga sound-effect lettering (6 motion presets, per-character stagger, vertical writing mode, rough ink filter).',
        files: [
            'utils/validation.ts',
            'components/Onomatopoeia/Onomatopoeia.module.css',
            'components/Onomatopoeia/Onomatopoeia.tsx',
            'components/Onomatopoeia/index.ts',
        ],
    },
    {
        name: 'screen-tone',
        type: 'registry:component',
        title: 'ScreenTone',
        description:
            'Pure SVG manga screentone textures (halftone dots, ruled lines, cross-hatching, sand noise).',
        files: [
            'utils/validation.ts',
            'components/ScreenTone/ScreenTone.module.css',
            'components/ScreenTone/ScreenTone.tsx',
            'components/ScreenTone/index.ts',
        ],
    },
    {
        name: 'speed-lines',
        type: 'registry:component',
        title: 'SpeedLines & ConcentrationLines',
        description:
            'Canvas radial manga speed/concentration lines with 3-tier G-pen ink weights, accent colors, anime preset, and CSS variable theme resolution.',
        files: [
            'types/index.ts',
            'utils/validation.ts',
            'utils/theme.ts',
            'components/SpeedLines/types.ts',
            'components/SpeedLines/hooks/useAnimationLoop.ts',
            'components/SpeedLines/utils/lineGenerator.ts',
            'components/SpeedLines/SpeedLines.tsx',
            'components/SpeedLines/index.ts',
            'components/ConcentrationLines/ConcentrationLines.tsx',
            'components/ConcentrationLines/index.ts',
        ],
    },
    {
        name: 'manpu-marks',
        type: 'registry:component',
        title: 'Manpu Emotion Marks (14 Symbols)',
        description:
            'All 14 Japanese manga emotion symbols (Heart, Anger, Sweat, Moyamoya, Tear, Sparkle, Shock, SleepBubble, Exclamation, Question, Blush, Lightbulb, MusicNote, BrokenHeart) in 2D Flat and 3D Cel modes.',
        files: [
            'components/Manpu/shared/ManpuBase.module.css',
            'components/Manpu/shared/ManpuBase.tsx',
            'components/Manpu/shared/index.ts',
            'components/HeartMark/HeartMark.module.css',
            'components/HeartMark/HeartMark.tsx',
            'components/HeartMark/index.ts',
            'components/Manpu/AngerMark/AngerMark.module.css',
            'components/Manpu/AngerMark/AngerMark.tsx',
            'components/Manpu/AngerMark/index.ts',
            'components/Manpu/SweatMark/SweatMark.module.css',
            'components/Manpu/SweatMark/SweatMark.tsx',
            'components/Manpu/SweatMark/index.ts',
            'components/Manpu/MoyamoyaMark/MoyamoyaMark.module.css',
            'components/Manpu/MoyamoyaMark/MoyamoyaMark.tsx',
            'components/Manpu/MoyamoyaMark/index.ts',
            'components/Manpu/TearMark/TearMark.module.css',
            'components/Manpu/TearMark/TearMark.tsx',
            'components/Manpu/TearMark/index.ts',
            'components/Manpu/SparkleMark/SparkleMark.module.css',
            'components/Manpu/SparkleMark/SparkleMark.tsx',
            'components/Manpu/SparkleMark/index.ts',
            'components/Manpu/ShockMark/ShockMark.module.css',
            'components/Manpu/ShockMark/ShockMark.tsx',
            'components/Manpu/ShockMark/index.ts',
            'components/Manpu/SleepBubble/SleepBubble.module.css',
            'components/Manpu/SleepBubble/SleepBubble.tsx',
            'components/Manpu/SleepBubble/index.ts',
            'components/Manpu/ExclamationMark/ExclamationMark.module.css',
            'components/Manpu/ExclamationMark/ExclamationMark.tsx',
            'components/Manpu/ExclamationMark/index.ts',
            'components/Manpu/QuestionMark/QuestionMark.module.css',
            'components/Manpu/QuestionMark/QuestionMark.tsx',
            'components/Manpu/QuestionMark/index.ts',
            'components/Manpu/BlushMark/BlushMark.module.css',
            'components/Manpu/BlushMark/BlushMark.tsx',
            'components/Manpu/BlushMark/index.ts',
            'components/Manpu/LightbulbMark/LightbulbMark.module.css',
            'components/Manpu/LightbulbMark/LightbulbMark.tsx',
            'components/Manpu/LightbulbMark/index.ts',
            'components/Manpu/MusicNoteMark/MusicNoteMark.module.css',
            'components/Manpu/MusicNoteMark/MusicNoteMark.tsx',
            'components/Manpu/MusicNoteMark/index.ts',
            'components/Manpu/BrokenHeartMark/BrokenHeartMark.module.css',
            'components/Manpu/BrokenHeartMark/BrokenHeartMark.tsx',
            'components/Manpu/BrokenHeartMark/index.ts',
        ],
    },
];

fs.mkdirSync(OUT_DIR, { recursive: true });

const indexItems = [];
for (const item of ITEMS) {
    const payload = {
        $schema: 'https://ui.shadcn.com/schema/registry-item.json',
        name: item.name,
        type: item.type,
        title: item.title,
        description: item.description,
        dependencies: [],
        files: makeFiles(item.files),
    };
    fs.writeFileSync(path.join(OUT_DIR, `${item.name}.json`), JSON.stringify(payload, null, 2) + '\n');
    indexItems.push({
        name: item.name,
        type: item.type,
        title: item.title,
        description: item.description,
        url: `${BASE_URL}/${item.name}.json`,
    });
}

const registryIndex = {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'react-manga-effects',
    homepage: 'https://erutobusiness.github.io/react-manga-effects/',
    items: indexItems,
};
fs.writeFileSync(
    path.join(OUT_DIR, 'registry.json'),
    JSON.stringify(registryIndex, null, 2) + '\n',
);

console.log(`Generated shadcn registry: ${indexItems.length} items -> public/r/registry.json`);
