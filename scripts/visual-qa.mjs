import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const STORYBOOK_DIR = path.join(ROOT, 'storybook-static');
const OUT_DIR = path.join(ROOT, 'qa-artifacts');
const CONTRACTS_PATH = path.join(ROOT, 'visual-qa', 'contracts.json');

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
};

function findChromeExecutable() {
    if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
        return process.env.CHROME_PATH;
    }

    const candidates = [
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
        '/usr/bin/google-chrome',
        '/usr/bin/google-chrome-stable',
        '/usr/bin/chromium',
        '/usr/bin/chromium-browser',
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    ];

    for (const c of candidates) {
        if (fs.existsSync(c)) return c;
    }

    const localAppData = process.env.LOCALAPPDATA || '';
    const pwDirs = [
        path.join(localAppData, 'ms-playwright'),
        path.join(process.env.HOME || '', '.cache', 'ms-playwright'),
    ];
    for (const pwDir of pwDirs) {
        if (!pwDir || !fs.existsSync(pwDir)) continue;
        const entries = fs
            .readdirSync(pwDir)
            .filter((d) => d.startsWith('chromium-'))
            .sort()
            .reverse();
        for (const entry of entries) {
            const winExe = path.join(pwDir, entry, 'chrome-win', 'chrome.exe');
            const win64Exe = path.join(pwDir, entry, 'chrome-win64', 'chrome.exe');
            const linuxExe = path.join(pwDir, entry, 'chrome-linux', 'chrome');
            for (const exe of [winExe, win64Exe, linuxExe]) {
                if (fs.existsSync(exe)) return exe;
            }
        }
    }

    return null;
}

function startStaticServer(dir) {
    return new Promise((resolve, reject) => {
        const server = http.createServer((req, res) => {
            const urlPath = (req.url || '/').split('?')[0];
            if (urlPath === '/favicon.ico' || urlPath === '/favicon.svg') {
                res.writeHead(204);
                res.end();
                return;
            }
            const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
            const filePath = path.resolve(dir, rel);
            if (!filePath.startsWith(dir)) {
                res.writeHead(403);
                res.end('Forbidden');
                return;
            }
            fs.readFile(filePath, (err, data) => {
                if (err) {
                    res.writeHead(404);
                    res.end('Not Found');
                    return;
                }
                const ext = path.extname(filePath).toLowerCase();
                res.writeHead(200, {
                    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
                    'Cache-Control': 'no-store',
                });
                res.end(data);
            });
        });
        server.on('error', reject);
        server.listen(0, '127.0.0.1', () => {
            const addr = server.address();
            resolve({ server, port: addr.port });
        });
    });
}

// Covers all 26 components + 2 hooks across 3 contact sheets (SpeechBubble, Manpu, Effects/Transitions)
const STORIES = [
    // --- Sheet 1: SpeechBubble hero close-ups & catalogs ---
    {
        id: 'effects-speechbubble--normal-dialogue',
        file: 'closeup-normal.png',
        label: 'normal (flat manga ink)',
        sheet: 'speechbubble',
        viewport: { width: 420, height: 240 },
    },
    {
        id: 'effects-speechbubble--shout-explosion',
        args: 'animate:none',
        file: 'closeup-shout.png',
        label: 'shout (balanced spikes)',
        sheet: 'speechbubble',
        viewport: { width: 440, height: 260 },
    },
    {
        id: 'effects-speechbubble--explosion-burst',
        file: 'closeup-explosion.png',
        label: 'explosion (punk burst)',
        sheet: 'speechbubble',
        viewport: { width: 460, height: 280 },
    },
    {
        id: 'effects-speechbubble--thought-cloud',
        file: 'closeup-thought.png',
        label: 'thought (tucked 3 dots)',
        sheet: 'speechbubble',
        viewport: { width: 460, height: 280 },
    },
    {
        id: 'effects-speechbubble--whisper-dialogue',
        file: 'closeup-whisper.png',
        label: 'whisper (phase-locked dash)',
        sheet: 'speechbubble',
        viewport: { width: 480, height: 240 },
        checkWhisperPixels: true,
    },
    {
        id: 'effects-speechbubble--flash-inner-voice',
        file: 'closeup-flash.png',
        label: 'flash (gejigeji bristles)',
        sheet: 'speechbubble',
        viewport: { width: 460, height: 260 },
    },
    {
        id: 'effects-speechbubble--all-variants-gallery',
        file: 'gallery-classic.png',
        label: 'Classic 5 Variants Gallery',
        viewport: { width: 1040, height: 480 },
        cropRoot: true,
        checkCollisions: true,
        checkWhisperPixels: true,
    },
    {
        id: 'effects-speechbubble--fukidesign-full-catalog',
        file: 'catalog-fukidesign-15.png',
        label: 'Full 15 fukidesign.com Catalog',
        viewport: { width: 1080, height: 1040 },
        cropRoot: true,
        checkCollisions: true,
        checkWhisperPixels: true,
    },
    {
        id: 'effects-speechbubble--tail-and-shadow-styles',
        file: 'catalog-tails-shadows.png',
        label: 'Tail & Shadow Modifiers',
        viewport: { width: 1060, height: 680 },
        cropRoot: true,
        checkCollisions: true,
    },
    {
        id: 'effects-speechbubble--tail-directions',
        file: 'catalog-tail-directions.png',
        label: 'All 6 Tail Directions',
        viewport: { width: 960, height: 480 },
        cropRoot: true,
        checkCollisions: true,
    },
    {
        id: 'effects-speechbubble--vertical-manga-dialogue',
        file: 'catalog-vertical-manga.png',
        label: 'Vertical Japanese Dialogue (縦書き)',
        viewport: { width: 960, height: 440 },
        cropRoot: true,
        checkCollisions: true,
        checkWhisperPixels: true,
    },
    {
        id: 'showcase-bubble-studio--interactive-builder',
        file: 'showcase-bubble-studio.png',
        label: 'Bubble Studio Interactive Builder',
        viewport: { width: 1060, height: 860 },
        cropRoot: true,
    },

    // --- Sheet 2: All 10 Manpu marks individually (3D cel) + catalog ---
    {
        id: 'manpu-heartmark--mode-3-d',
        file: 'manpu-heart.png',
        label: 'HeartMark (3D)',
        sheet: 'manpu',
        viewport: { width: 260, height: 220 },
        checkManpuSvg: true,
    },
    {
        id: 'manpu-angermark--mode-3-d',
        file: 'manpu-anger.png',
        label: 'AngerMark (3D)',
        sheet: 'manpu',
        viewport: { width: 260, height: 220 },
        checkManpuSvg: true,
    },
    {
        id: 'manpu-sweatmark--mode-3-d',
        file: 'manpu-sweat.png',
        label: 'SweatMark (3D)',
        sheet: 'manpu',
        viewport: { width: 260, height: 220 },
        checkManpuSvg: true,
    },
    {
        id: 'manpu-moyamoyamark--mode-3-d',
        file: 'manpu-moyamoya.png',
        label: 'MoyamoyaMark (3D)',
        sheet: 'manpu',
        viewport: { width: 260, height: 220 },
        checkManpuSvg: true,
    },
    {
        id: 'manpu-tearmark--mode-3-d',
        file: 'manpu-tear.png',
        label: 'TearMark (3D)',
        sheet: 'manpu',
        viewport: { width: 260, height: 220 },
        checkManpuSvg: true,
    },
    {
        id: 'manpu-sparklemark--mode-3-d',
        file: 'manpu-sparkle.png',
        label: 'SparkleMark (3D)',
        sheet: 'manpu',
        viewport: { width: 260, height: 220 },
        checkManpuSvg: true,
    },
    {
        id: 'manpu-shockmark--mode-3-d',
        file: 'manpu-shock.png',
        label: 'ShockMark (3D)',
        sheet: 'manpu',
        viewport: { width: 260, height: 220 },
        checkManpuSvg: true,
    },
    {
        id: 'manpu-sleepbubble--mode-3-d',
        file: 'manpu-sleep.png',
        label: 'SleepBubble (3D)',
        sheet: 'manpu',
        viewport: { width: 260, height: 220 },
        checkManpuSvg: true,
    },
    {
        id: 'manpu-exclamationmark--interrobang',
        file: 'manpu-exclamation.png',
        label: 'ExclamationMark (!?)',
        sheet: 'manpu',
        viewport: { width: 260, height: 220 },
        checkManpuSvg: true,
    },
    {
        id: 'manpu-questionmark--mode-3-d',
        file: 'manpu-question.png',
        label: 'QuestionMark (3D)',
        sheet: 'manpu',
        viewport: { width: 260, height: 220 },
        checkManpuSvg: true,
    },
    {
        id: 'manpu-blushmark--mode-3-d',
        file: 'manpu-blush.png',
        label: 'BlushMark (3D)',
        sheet: 'manpu',
        viewport: { width: 260, height: 220 },
        checkManpuSvg: true,
    },
    {
        id: 'manpu-lightbulbmark--mode-3-d',
        file: 'manpu-lightbulb.png',
        label: 'LightbulbMark (3D)',
        sheet: 'manpu',
        viewport: { width: 260, height: 220 },
        checkManpuSvg: true,
    },
    {
        id: 'manpu-musicnotemark--mode-3-d',
        file: 'manpu-musicnote.png',
        label: 'MusicNoteMark (3D)',
        sheet: 'manpu',
        viewport: { width: 260, height: 220 },
        checkManpuSvg: true,
    },
    {
        id: 'manpu-brokenheartmark--mode-3-d',
        file: 'manpu-brokenheart.png',
        label: 'BrokenHeartMark (3D)',
        sheet: 'manpu',
        viewport: { width: 260, height: 220 },
        checkManpuSvg: true,
    },
    {
        id: 'showcase-mangascene--manpu-catalog',
        file: 'showcase-manpu.png',
        label: 'Manpu 14-Mark Catalog',
        viewport: { width: 1080, height: 820 },
        cropRoot: true,
    },

    // --- Sheet 3: BetaFlash, Auras, SpeedLines, ScreenTone, Onomatopoeia, Layout & Transitions ---
    {
        id: 'effects-betaflash--default',
        file: 'effect-betaflash.png',
        label: 'BetaFlash (ベタフラッシュ)',
        sheet: 'effects',
        viewport: { width: 480, height: 300 },
    },
    {
        id: 'effects-sparkleaura--shoujo-glow',
        file: 'effect-sparkleaura.png',
        label: 'SparkleAura (キラキラ・ホタル)',
        sheet: 'effects',
        viewport: { width: 480, height: 280 },
    },
    {
        id: 'effects-mangaaura--all-auras',
        file: 'effect-mangaaura.png',
        label: 'MangaAura (威圧・炎・不穏)',
        sheet: 'effects',
        viewport: { width: 700, height: 240 },
    },
    {
        id: 'effects-impactframe--preset-gallery',
        file: 'effect-impactframe.png',
        label: 'ImpactFrame (インパクトフレーム)',
        sheet: 'effects',
        viewport: { width: 720, height: 240 },
        cropRoot: true,
    },
    {
        id: 'effects-mangatonefilter--preset-gallery',
        file: 'effect-mangatonefilter.png',
        label: 'MangaToneFilter (漫画調フィルタ)',
        sheet: 'effects',
        viewport: { width: 820, height: 230 },
        cropRoot: true,
    },
    // --- Sheet 4: DX Wrappers, Theme & Real-World Recipes ---
    {
        id: 'dx-manpuanchor--anchor-gallery',
        file: 'dx-manpuanchor.png',
        label: 'ManpuAnchor (Corner Pinning)',
        sheet: 'dx',
        viewport: { width: 560, height: 340 },
        cropRoot: true,
    },
    {
        id: 'dx-mangareaction--interactive-reactions',
        file: 'dx-mangareaction.png',
        label: 'MangaReaction (Click/Hover VFX)',
        sheet: 'dx',
        viewport: { width: 560, height: 300 },
        cropRoot: true,
    },
    {
        id: 'dx-mangatheme--preset-gallery',
        file: 'dx-mangatheme.png',
        label: 'MangaTheme (CSS Vars + Canvas)',
        sheet: 'dx',
        viewport: { width: 640, height: 380 },
        cropRoot: true,
        checkCanvasPainted: true,
    },
    {
        id: 'showcase-realworldrecipes--ui-recipes',
        file: 'dx-realworld-recipes.png',
        label: 'Real-World UI Recipes (実アプリ例)',
        sheet: 'dx',
        viewport: { width: 960, height: 520 },
        cropRoot: true,
    },
    {
        id: 'effects-speedlines--default',
        file: 'effect-speedlines.png',
        label: 'SpeedLines (Canvas)',
        sheet: 'effects',
        viewport: { width: 460, height: 300 },
        checkCanvasPainted: true,
    },
    {
        id: 'effects-concentrationlines--anime-cut-in',
        file: 'effect-concentration.png',
        label: 'ConcentrationLines (Anime)',
        sheet: 'effects',
        viewport: { width: 460, height: 300 },
        checkCanvasPainted: true,
    },
    {
        id: 'effects-linearspeedlines--diagonal-slash',
        file: 'effect-linear.png',
        label: 'LinearSpeedLines (Diagonal)',
        sheet: 'effects',
        viewport: { width: 460, height: 300 },
        checkCanvasPainted: true,
    },
    {
        id: 'effects-screentone--all-patterns-gallery',
        file: 'effect-screentone.png',
        label: 'ScreenTone (4 Patterns)',
        sheet: 'effects',
        viewport: { width: 640, height: 340 },
    },
    {
        id: 'effects-onomatopoeia--impact-don',
        file: 'effect-onomatopoeia.png',
        label: 'Onomatopoeia (Impact Don)',
        sheet: 'effects',
        viewport: { width: 460, height: 260 },
    },
    {
        id: 'layout-panellayout--skewed-action-strip',
        file: 'effect-panellayout.png',
        label: 'PanelLayout & MangaPanel',
        sheet: 'effects',
        viewport: { width: 640, height: 340 },
    },
    {
        id: 'effects-iriswipe--default',
        file: 'effect-iriswipe.png',
        label: 'IrisWipe Transition',
        sheet: 'effects',
        viewport: { width: 460, height: 300 },
    },
    {
        id: 'transitions-mangatransitions--slash-cut-demo',
        file: 'effect-slashcut.png',
        label: 'SlashCut Transition',
        sheet: 'effects',
        viewport: { width: 520, height: 420 },
    },
    {
        id: 'transitions-mangatransitions--paper-tear-demo',
        file: 'effect-papertear.png',
        label: 'PaperTear Transition',
        sheet: 'effects',
        viewport: { width: 520, height: 420 },
    },
    {
        id: 'transitions-mangatransitions--halftone-wipe-demo',
        file: 'effect-halftonewipe.png',
        label: 'HalftoneWipe Transition',
        viewport: { width: 520, height: 340 },
    },
    {
        id: 'transitions-mangatransitions--page-turn-demo',
        file: 'effect-pageturn.png',
        label: 'PageTurn Transition',
        viewport: { width: 520, height: 340 },
    },
    {
        id: 'transitions-mangatransitions--panel-slide-demo',
        file: 'effect-panelslide.png',
        label: 'PanelSlide Transition',
        viewport: { width: 520, height: 340 },
    },
    {
        id: 'transitions-mangatransitions--flash-fade-demo',
        file: 'effect-flashfade.png',
        label: 'FlashFade Transition',
        viewport: { width: 520, height: 340 },
    },
    {
        id: 'effects-screenshake--default',
        file: 'effect-screenshake.png',
        label: 'ScreenShake Wrapper',
        viewport: { width: 480, height: 300 },
    },
    {
        id: 'hooks-mangamotion--playground',
        file: 'effect-hooks.png',
        label: 'Motion Hooks Playground',
        viewport: { width: 640, height: 380 },
    },
    {
        id: 'showcase-mangascene--interactive-manga-page',
        file: 'showcase-manga-page.png',
        label: 'Interactive Manga Page',
        viewport: { width: 1080, height: 900 },
        cropRoot: true,
        checkCanvasPainted: true,
        extraWaitMs: 600,
    },
];

async function renderContactSheet(context, title, outFile, specs, columns, tileHeight) {
    const sheetPage = await context.newPage();
    await sheetPage.setViewportSize({ width: 1400, height: 120 });
    const tilesHtml = specs
        .map((s) => {
            const b64 = fs.readFileSync(path.join(OUT_DIR, s.file)).toString('base64');
            return `
                <figure class="tile">
                    <img src="data:image/png;base64,${b64}" alt="${s.label}" />
                    <figcaption>${s.label}</figcaption>
                </figure>
            `;
        })
        .join('');
    await sheetPage.setContent(`
        <!doctype html>
        <html>
        <head>
            <style>
                body { margin: 0; padding: 20px; background: #f8fafc; font-family: system-ui, sans-serif; }
                h1 { margin: 0 0 14px; font-size: 16px; color: #0f172a; }
                .grid { display: grid; grid-template-columns: repeat(${columns}, 1fr); gap: 14px; }
                .tile { margin: 0; background: #ffffff; border: 2px solid #cbd5e1; border-radius: 6px; overflow: hidden; }
                .tile img { display: block; width: 100%; height: ${tileHeight}px; object-fit: contain; background: #ffffff; }
                figcaption { padding: 7px 10px; font-size: 12px; font-weight: 700; color: #1e293b; border-top: 1px solid #e2e8f0; background: #f1f5f9; }
            </style>
        </head>
        <body>
            <h1>${title}</h1>
            <div class="grid">${tilesHtml}</div>
        </body>
        </html>
    `);
    await sheetPage.screenshot({
        path: path.join(OUT_DIR, outFile),
        fullPage: true,
    });
    await sheetPage.close();
}

async function runAudit() {
    if (!fs.existsSync(STORYBOOK_DIR)) {
        console.error(
            `Missing storybook-static at ${STORYBOOK_DIR}. Run "npm run build-storybook" first.`,
        );
        process.exit(1);
    }

    const executablePath = findChromeExecutable();
    if (!executablePath) {
        console.error(
            'Could not locate a local Chrome/Edge/Chromium binary. Set CHROME_PATH or install Chromium.',
        );
        process.exit(1);
    }

    const contracts = JSON.parse(fs.readFileSync(CONTRACTS_PATH, 'utf8'));
    fs.mkdirSync(OUT_DIR, { recursive: true });

    const { server, port } = await startStaticServer(STORYBOOK_DIR);
    const baseUrl = `http://127.0.0.1:${port}`;
    const browser = await chromium.launch({
        executablePath,
        headless: true,
        args: ['--no-sandbox', '--disable-gpu', '--font-render-hinting=none'],
    });

    const report = {
        timestamp: new Date().toISOString(),
        executablePath,
        stories: [],
        failures: [],
    };

    try {
        const context = await browser.newContext({
            deviceScaleFactor: 2,
            reducedMotion: 'reduce',
        });

        for (const spec of STORIES) {
            const page = await context.newPage();
            await page.setViewportSize(spec.viewport);

            const consoleErrors = [];
            const pageErrors = [];
            const failedRequests = [];

            page.on('console', (msg) => {
                if (msg.type() === 'error') consoleErrors.push(msg.text());
            });
            page.on('pageerror', (err) => pageErrors.push(String(err)));
            page.on('response', (res) => {
                if (res.status() >= 400) {
                    failedRequests.push(`${res.status()} ${res.url()}`);
                }
            });

            const query = new URLSearchParams({
                id: spec.id,
                viewMode: 'story',
                ...(spec.args ? { args: spec.args } : {}),
            });
            await page.goto(`${baseUrl}/iframe.html?${query.toString()}`, {
                waitUntil: 'networkidle',
            });

            await page.addStyleTag({
                content:
                    '*, *::before, *::after { animation-duration: 0s !important; animation-delay: 0s !important; transition-duration: 0s !important; }',
            });
            await page.waitForTimeout(300 + (spec.extraWaitMs || 0));

            const domAudit = await page.evaluate(
                async ({
                    checkCollisions,
                    checkWhisperPixels,
                    checkManpuSvg,
                    checkCanvasPainted,
                    minPadding,
                    minMiter,
                }) => {
                    const issues = [];
                    const metrics = {
                        bubbleCount: 0,
                        svgCount: 0,
                        canvasCount: 0,
                        whisperPixelChecks: [],
                    };

                    // 1. SpeechBubble geometry, clearance, miterlimit, collision, and whisper pixel checks
                    const bubbles = Array.from(
                        document.querySelectorAll('[data-variant][data-tail-style]'),
                    );
                    metrics.bubbleCount = bubbles.length;
                    const inkRects = [];

                    for (const wrapper of bubbles) {
                        const variant = wrapper.getAttribute('data-variant') || '';
                        const svg = wrapper.querySelector('svg');
                        const bubbleEl = wrapper.firstElementChild;
                        const contentEl = wrapper.querySelector('span');

                        if (svg) {
                            metrics.svgCount += 1;
                            const vbAttr = svg.getAttribute('viewBox');
                            if (vbAttr) {
                                const [vx, vy, vw, vh] = vbAttr.split(/\s+/).map(Number);
                                const bbox = svg.getBBox();
                                const pad = 4;
                                if (
                                    bbox.x - pad < vx ||
                                    bbox.y - pad < vy ||
                                    bbox.x + bbox.width + pad > vx + vw ||
                                    bbox.y + bbox.height + pad > vy + vh
                                ) {
                                    issues.push(
                                        `[${variant}] SVG getBBox clips viewBox: bbox=(${bbox.x.toFixed(1)},${bbox.y.toFixed(1)},${bbox.width.toFixed(1)}x${bbox.height.toFixed(1)}) vs viewBox=(${vx},${vy},${vw}x${vh})`,
                                    );
                                }

                                const ctm = svg.getScreenCTM();
                                if (ctm) {
                                    const pt = svg.createSVGPoint();
                                    const corners = [
                                        [bbox.x, bbox.y],
                                        [bbox.x + bbox.width, bbox.y + bbox.height],
                                    ].map(([x, y]) => {
                                        pt.x = x;
                                        pt.y = y;
                                        return pt.matrixTransform(ctm);
                                    });
                                    inkRects.push({
                                        label: `${variant}:${(contentEl?.textContent || '').trim().slice(0, 14)}`,
                                        left: Math.min(corners[0].x, corners[1].x),
                                        top: Math.min(corners[0].y, corners[1].y),
                                        right: Math.max(corners[0].x, corners[1].x),
                                        bottom: Math.max(corners[0].y, corners[1].y),
                                    });
                                }
                            }

                            if (variant === 'shout' || variant === 'explosion') {
                                const strokedPaths = Array.from(svg.querySelectorAll('path')).filter(
                                    (p) =>
                                        p.getAttribute('stroke') &&
                                        p.getAttribute('stroke') !== 'none',
                                );
                                for (const p of strokedPaths) {
                                    const ml = Number(p.getAttribute('stroke-miterlimit') || 4);
                                    if (ml < minMiter) {
                                        issues.push(
                                            `[${variant}] stroke-miterlimit=${ml} < required ${minMiter}`,
                                        );
                                    }
                                }
                            }

                            if (checkWhisperPixels && variant === 'whisper') {
                                const dashedPaths = Array.from(svg.querySelectorAll('path')).filter(
                                    (p) => p.getAttribute('stroke-dasharray'),
                                );
                                if (dashedPaths.length >= 3) {
                                    const tailLeg1 = dashedPaths[1];
                                    const tailLeg2 = dashedPaths[2];
                                    const samplePts = [
                                        { name: 'rootEnd', pt: tailLeg1.getPointAtLength(0) },
                                        {
                                            name: 'tip',
                                            pt: tailLeg1.getPointAtLength(tailLeg1.getTotalLength()),
                                        },
                                        {
                                            name: 'rootStart',
                                            pt: tailLeg2.getPointAtLength(tailLeg2.getTotalLength()),
                                        },
                                    ];

                                    const vb = (svg.getAttribute('viewBox') || '0 0 200 100')
                                        .split(/\s+/)
                                        .map(Number);
                                    const [vx, vy, vw, vh] = vb;
                                    const scale = 2;
                                    const clone = svg.cloneNode(true);
                                    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
                                    clone.setAttribute('width', String(vw));
                                    clone.setAttribute('height', String(vh));
                                    const xml = new XMLSerializer().serializeToString(clone);
                                    const dataUrl =
                                        'data:image/svg+xml;charset=utf-8,' +
                                        encodeURIComponent(xml);

                                    const img = new Image();
                                    await new Promise((resolve, reject) => {
                                        img.onload = resolve;
                                        img.onerror = reject;
                                        img.src = dataUrl;
                                    });

                                    const canvas = document.createElement('canvas');
                                    canvas.width = Math.ceil(vw * scale);
                                    canvas.height = Math.ceil(vh * scale);
                                    const ctx = canvas.getContext('2d');
                                    ctx.fillStyle = '#ffffff';
                                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                                    for (const sp of samplePts) {
                                        const px = Math.round((sp.pt.x - vx) * scale);
                                        const py = Math.round((sp.pt.y - vy) * scale);
                                        const radius = 5;
                                        const x0 = Math.max(0, px - radius);
                                        const y0 = Math.max(0, py - radius);
                                        const w = Math.min(canvas.width - x0, radius * 2 + 1);
                                        const h = Math.min(canvas.height - y0, radius * 2 + 1);
                                        const data = ctx.getImageData(x0, y0, w, h).data;
                                        let darkPixels = 0;
                                        for (let k = 0; k < data.length; k += 4) {
                                            const lum =
                                                0.299 * data[k] +
                                                0.587 * data[k + 1] +
                                                0.114 * data[k + 2];
                                            if (lum < 120) darkPixels += 1;
                                        }
                                        metrics.whisperPixelChecks.push({
                                            point: sp.name,
                                            darkPixels,
                                        });
                                        if (darkPixels < 4) {
                                            issues.push(
                                                `[whisper] floating tail detected at ${sp.name}: only ${darkPixels} dark ink pixels near junction`,
                                            );
                                        }
                                    }
                                }
                            }
                        } else if (bubbleEl) {
                            const r = bubbleEl.getBoundingClientRect();
                            inkRects.push({
                                label: `${variant}:${(contentEl?.textContent || '').trim().slice(0, 14)}`,
                                left: r.left,
                                top: r.top,
                                right: r.right,
                                bottom: r.bottom,
                            });
                        }

                        if (bubbleEl && contentEl && variant !== 'underline') {
                            const br = bubbleEl.getBoundingClientRect();
                            const cr = contentEl.getBoundingClientRect();
                            const padL = cr.left - br.left;
                            const padR = br.right - cr.right;
                            const padT = cr.top - br.top;
                            const padB = br.bottom - cr.bottom;
                            if (
                                padL < minPadding ||
                                padR < minPadding ||
                                padT < minPadding ||
                                padB < minPadding
                            ) {
                                issues.push(
                                    `[${variant}] text clearance too tight: L=${padL.toFixed(1)} R=${padR.toFixed(1)} T=${padT.toFixed(1)} B=${padB.toFixed(1)}`,
                                );
                            }
                        }
                    }

                    if (checkCollisions && inkRects.length > 1) {
                        for (let i = 0; i < inkRects.length; i += 1) {
                            for (let j = i + 1; j < inkRects.length; j += 1) {
                                const a = inkRects[i];
                                const b = inkRects[j];
                                const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
                                const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
                                if (ox > 1 && oy > 1) {
                                    issues.push(
                                        `Sibling ink overlap (${ox.toFixed(1)}x${oy.toFixed(1)}px) between "${a.label}" and "${b.label}"`,
                                    );
                                }
                            }
                        }
                    }

                    // 2. Manpu SVG a11y + non-empty getBBox viewBox check
                    if (checkManpuSvg) {
                        const imgRoot = document.querySelector('[role="img"]');
                        const svg = document.querySelector('#storybook-root svg');
                        if (!imgRoot) {
                            issues.push('Manpu mark missing role="img" accessibility container');
                        }
                        if (!svg) {
                            issues.push('Manpu mark rendered no SVG element');
                        } else {
                            metrics.svgCount += 1;
                            const bbox = svg.getBBox();
                            if (bbox.width < 10 || bbox.height < 10) {
                                issues.push(
                                    `Manpu SVG bbox unexpectedly tiny: ${bbox.width.toFixed(1)}x${bbox.height.toFixed(1)}`,
                                );
                            }
                            const vb = (svg.getAttribute('viewBox') || '0 0 100 100')
                                .split(/\s+/)
                                .map(Number);
                            const [vx, vy, vw, vh] = vb;
                            const tol = 8; // outer stroke / subtle cel shadow allowance
                            if (
                                bbox.x < vx - tol ||
                                bbox.y < vy - tol ||
                                bbox.x + bbox.width > vx + vw + tol ||
                                bbox.y + bbox.height > vy + vh + tol
                            ) {
                                issues.push(
                                    `Manpu SVG overflows viewBox: bbox=(${bbox.x.toFixed(1)},${bbox.y.toFixed(1)},${bbox.width.toFixed(1)}x${bbox.height.toFixed(1)}) vs viewBox=(${vx},${vy},${vw}x${vh})`,
                                );
                            }
                        }
                    }

                    // 3. Canvas non-blank pixel check (prevents blank-mount speed line regressions)
                    if (checkCanvasPainted) {
                        const canvases = Array.from(document.querySelectorAll('canvas'));
                        metrics.canvasCount = canvases.length;
                        if (canvases.length === 0) {
                            issues.push('Expected at least one <canvas> element but found none');
                        }
                        for (let ci = 0; ci < canvases.length; ci += 1) {
                            const c = canvases[ci];
                            if (c.width === 0 || c.height === 0) {
                                issues.push(`Canvas #${ci} has zero dimensions (${c.width}x${c.height})`);
                                continue;
                            }
                            const ctx = c.getContext('2d');
                            if (!ctx) continue;
                            const data = ctx.getImageData(0, 0, c.width, c.height).data;
                            let nonTransparent = 0;
                            // Sample stride for speed while still checking thousands of pixels
                            for (let k = 3; k < data.length; k += 16) {
                                if (data[k] > 10) nonTransparent += 1;
                            }
                            if (nonTransparent < 50) {
                                issues.push(
                                    `Canvas #${ci} appears blank on mount (only ${nonTransparent} sampled painted pixels)`,
                                );
                            }
                        }
                    }

                    return { issues, metrics };
                },
                {
                    checkCollisions: Boolean(spec.checkCollisions),
                    checkWhisperPixels: Boolean(spec.checkWhisperPixels),
                    checkManpuSvg: Boolean(spec.checkManpuSvg),
                    checkCanvasPainted: Boolean(spec.checkCanvasPainted),
                    minPadding: contracts.speechBubble.textClearance.minPaddingInsideShapePx,
                    minMiter: contracts.speechBubble.shout.minStrokeMiterlimit,
                },
            );

            const outPath = path.join(OUT_DIR, spec.file);
            if (spec.cropRoot) {
                const root = page.locator('#storybook-root > *').first();
                await root.screenshot({ path: outPath });
            } else {
                await page.screenshot({ path: outPath });
            }

            const storyIssues = [
                ...consoleErrors.map((e) => `Console error: ${e}`),
                ...pageErrors.map((e) => `Page error: ${e}`),
                ...failedRequests.map((e) => `Network error: ${e}`),
                ...domAudit.issues,
            ];

            report.stories.push({
                id: spec.id,
                file: spec.file,
                status: storyIssues.length === 0 ? 'PASS' : 'FAIL',
                metrics: domAudit.metrics,
                issues: storyIssues,
            });

            if (storyIssues.length > 0) {
                for (const issue of storyIssues) {
                    report.failures.push(`${spec.id}: ${issue}`);
                }
            }

            await page.close();
        }

        // Verify 2026 AI-native & distribution endpoints (llms.txt, llms-full.txt, shadcn registry)
        const staticEndpoints = [
            '/llms.txt',
            '/llms-full.txt',
            '/r/registry.json',
            '/r/speech-bubble.json',
            '/r/beta-flash.json',
            '/r/impact-frame.json',
            '/r/manga-tone-filter.json',
            '/r/manga-reaction.json',
        ];
        for (const ep of staticEndpoints) {
            const res = await fetch(`${baseUrl}${ep}`);
            if (!res.ok) {
                report.failures.push(`Static endpoint ${ep} returned HTTP ${res.status}`);
            }
        }

        // Verify built dist/style.css wraps rules in @layer manga-effects AND confirm in real Chromium
        // that Tailwind v4 @layer utilities cleanly overrides @layer manga-effects without !important.
        const distCssPath = path.join(ROOT, 'dist', 'style.css');
        if (fs.existsSync(distCssPath)) {
            const distCss = fs.readFileSync(distCssPath, 'utf8').trim();
            if (!distCss.startsWith('@layer manga-effects')) {
                report.failures.push('dist/style.css is not wrapped in @layer manga-effects');
            } else {
                const layerPage = await context.newPage();
                await layerPage.setContent(`
                    <!doctype html>
                    <html>
                    <head>
                        <style>
                            @layer manga-effects, utilities;
                            ${distCss}
                            @layer utilities {
                                .tw-override { overflow: visible; }
                            }
                        </style>
                    </head>
                    <body>
                        <div id="probe" class="iris-wipe tw-override" data-state="open">ok</div>
                    </body>
                    </html>
                `);
                const overflow = await layerPage.evaluate(
                    () => getComputedStyle(document.getElementById('probe')).overflow,
                );
                if (overflow !== 'visible') {
                    report.failures.push(
                        `@layer utilities failed to override @layer manga-effects (got overflow=${overflow})`,
                    );
                }
                await layerPage.close();
            }
        }

        // Generate all 4 labeled 2x close-up contact sheets
        await renderContactSheet(
            context,
            'Sheet 1: SpeechBubble 2x Close-Up Visual QA Contact Sheet',
            'contact-sheet-speechbubble.png',
            STORIES.filter((s) => s.sheet === 'speechbubble'),
            3,
            240,
        );
        await renderContactSheet(
            context,
            'Sheet 2: All 14 Manpu Emotion Marks (3D Cel) Close-Up Contact Sheet',
            'contact-sheet-manpu.png',
            STORIES.filter((s) => s.sheet === 'manpu'),
            5,
            175,
        );
        await renderContactSheet(
            context,
            'Sheet 3: BetaFlash, Auras, ImpactFrame, MangaToneFilter, SpeedLines & Transitions',
            'contact-sheet-effects.png',
            STORIES.filter((s) => s.sheet === 'effects'),
            3,
            205,
        );
        await renderContactSheet(
            context,
            'Sheet 4: DX Wrappers, Theme & Real-World UI Recipes',
            'contact-sheet-dx.png',
            STORIES.filter((s) => s.sheet === 'dx'),
            2,
            270,
        );

        await context.close();
    } finally {
        await browser.close();
        server.close();
    }

    fs.writeFileSync(path.join(OUT_DIR, 'report.json'), JSON.stringify(report, null, 2));

    console.log('\n=== Visual QA Audit Summary ===');
    for (const s of report.stories) {
        console.log(
            `[${s.status}] ${s.id} (bubbles=${s.metrics.bubbleCount}, svgs=${s.metrics.svgCount}, canvases=${s.metrics.canvasCount}) -> qa-artifacts/${s.file}`,
        );
        for (const issue of s.issues) {
            console.error(`       - ${issue}`);
        }
    }
    console.log('Contact sheets -> qa-artifacts/contact-sheet-{speechbubble,manpu,effects,dx}.png');
    console.log('JSON report    -> qa-artifacts/report.json\n');

    if (report.failures.length > 0) {
        console.error(`Visual QA FAILED with ${report.failures.length} issue(s).`);
        process.exit(1);
    }
    console.log(
        `Visual QA PASSED (${report.stories.length}/${report.stories.length} stories clean).`,
    );
}

runAudit().catch((err) => {
    console.error(err);
    process.exit(1);
});
