import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

const BASE_URL = 'https://erutobusiness.github.io/react-manga-effects';

function extractExportedTypes(filePath) {
    const raw = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
    const blocks = [];
    const regex = /(?:\/\*\*[\s\S]*?\*\/\s*)?export (?:interface|type) [\s\S]*?(?=\n(?:export |const |function |type |interface |\/\/))/g;
    let m;
    while ((m = regex.exec(raw + '\nconst __END__')) !== null) {
        blocks.push(m[0].trim());
    }
    return blocks.join('\n\n');
}

function collectApiFiles(dir, acc = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            if (entry.name === 'test' || entry.name === 'stories') continue;
            collectApiFiles(full, acc);
        } else if (
            (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts')) &&
            !entry.name.endsWith('.test.ts') &&
            !entry.name.endsWith('.test.tsx') &&
            !entry.name.endsWith('.stories.tsx') &&
            entry.name !== 'index.ts' &&
            entry.name !== 'vite-env.d.ts'
        ) {
            acc.push(full);
        }
    }
    return acc.sort();
}

const registryPath = path.join(PUBLIC_DIR, 'r', 'registry.json');
const registry = fs.existsSync(registryPath)
    ? JSON.parse(fs.readFileSync(registryPath, 'utf8'))
    : { items: [] };

const desc = PKG.description.endsWith('.') ? PKG.description : `${PKG.description}.`;

const llmsTxt = `# react-manga-effects (v${PKG.version})

> ${desc} Zero runtime dependencies, React 17/18/19, TypeScript-first, Next.js App Router ("use client") ready, Tailwind CSS v4 @layer compatible, and prefers-reduced-motion aware.

## Install

\`\`\`bash
npm install react-manga-effects
\`\`\`

Import the CSS once in your app entry point (wrapped in \`@layer manga-effects\` so Tailwind v4 utilities override cleanly):

\`\`\`tsx
import 'react-manga-effects/style.css';
\`\`\`

Or install individual source components directly via the shadcn registry:

\`\`\`bash
npx shadcn add ${BASE_URL}/r/speech-bubble.json
\`\`\`

## Quick Start

\`\`\`tsx
import 'react-manga-effects/style.css';
import {
  MangaTheme,
  MangaReaction,
  ManpuAnchor,
  SpeechBubble,
  SweatMark,
  BetaFlash,
  Onomatopoeia,
} from 'react-manga-effects';

export function Example() {
  return (
    <MangaTheme preset="monochrome">
      <MangaReaction trigger="click" effect="impact" sfx="ドン!!">
        <ManpuAnchor mark={<SweatMark size={36} variant="anime" />} position="top-right">
          <SpeechBubble variant="normal">ここからが本番だ！</SpeechBubble>
        </ManpuAnchor>
      </MangaReaction>
    </MangaTheme>
  );
}
\`\`\`

## Component & Hook Index (37 Components + 3 Hooks)

- **Speed Lines, Filters & Dramatic Backgrounds**: \`SpeedLines\`, \`ConcentrationLines\`, \`LinearSpeedLines\`, \`BetaFlash\`, \`SparkleAura\`, \`MangaAura\`, \`ImpactFrame\`, \`MangaToneFilter\`, \`ScreenTone\`
- **Dialogue & Lettering**: \`SpeechBubble\` (15 Japanese manga shapes + 7 tail styles + vertical writing + shadow/doubleBorder), \`Onomatopoeia\` (6 motion presets, vertical text, stagger, roughInk), \`ScreenShake\`
- **DX Wrappers & Theme**: \`MangaTheme\` (monochrome/shonen/shoujo/cyber/sepia/dark CSS variables synced across SVG & Canvas), \`ManpuAnchor\` (pin marks to corners), \`MangaReaction\` (click/hover/inView VFX trigger)
- **Scene Transitions**: \`IrisWipe\`, \`HalftoneWipe\`, \`FlashFade\`, \`SlashCut\`, \`PanelSlide\`, \`PageTurn\`, \`PaperTear\`
- **Manpu Emotion Marks (14 Symbols)**: \`HeartMark\`, \`AngerMark\`, \`SweatMark\`, \`MoyamoyaMark\`, \`TearMark\`, \`SparkleMark\`, \`ShockMark\`, \`SleepBubble\`, \`ExclamationMark\`, \`QuestionMark\`, \`BlushMark\`, \`LightbulbMark\`, \`MusicNoteMark\`, \`BrokenHeartMark\`
- **Helper Panel Frames**: \`PanelLayout\`, \`MangaPanel\`
- **Motion & Burst Hooks**: \`useMangaShake\`, \`useSquashAndStretch\`, \`useMangaBurst\`

## shadcn Registry Items

${registry.items.map((it) => `- [${it.title}](${it.url}): ${it.description}`).join('\n')}

## Documentation & Links

- [Full TypeScript API Reference (llms-full.txt)](${BASE_URL}/llms-full.txt)
- [Interactive Storybook & Bubble Studio](${BASE_URL}/)
- [shadcn Registry Index](${BASE_URL}/r/registry.json)
- [GitHub Repository](https://github.com/erutobusiness/react-manga-effects)
- [npm Package](https://www.npmjs.com/package/react-manga-effects)
`;

const apiFiles = collectApiFiles(path.join(ROOT, 'src'));
const apiSections = apiFiles
    .map((fp) => {
        const rel = path.relative(ROOT, fp).replaceAll('\\', '/');
        const types = extractExportedTypes(fp);
        if (!types) return null;
        return `## ${rel}\n\n\`\`\`ts\n${types}\n\`\`\``;
    })
    .filter(Boolean)
    .join('\n\n');

const llmsFullTxt = `${llmsTxt}\n---\n\n# Complete TypeScript API Reference\n\n${apiSections}\n`;

fs.mkdirSync(PUBLIC_DIR, { recursive: true });
fs.writeFileSync(path.join(PUBLIC_DIR, 'llms.txt'), llmsTxt);
fs.writeFileSync(path.join(PUBLIC_DIR, 'llms-full.txt'), llmsFullTxt);

console.log(
    `Generated public/llms.txt (${llmsTxt.length} chars) and public/llms-full.txt (${llmsFullTxt.length} chars)`,
);
