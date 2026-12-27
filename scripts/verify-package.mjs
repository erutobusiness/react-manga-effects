/**
 * Production package & shadcn registry verification script (`npm run verify:pkg`).
 *
 * 1. Verifies every package.json `exports` target exists on disk.
 * 2. Verifies ESM & CJS bundles begin with `"use client";` for Next.js App Router.
 * 3. Verifies `dist/style.css` is wrapped in `@layer manga-effects { ... }` with balanced braces.
 * 4. Extracts EVERY generated `public/r/*.json` shadcn registry item into an isolated
 *    temp directory and runs `tsc --noEmit` in strict mode on each item independently,
 *    guaranteeing zero missing files or broken relative imports when users run `npx shadcn add`.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const TSC_BIN = path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc');
const NODE_TYPES_ROOT = path.join(ROOT, 'node_modules', '@types');
const NODE_MODULES = path.join(ROOT, 'node_modules');

const failures = [];

// 1. Check package.json export targets
const exportTargets = new Set();
const collectExports = (val) => {
    if (typeof val === 'string') {
        exportTargets.add(val);
    } else if (val && typeof val === 'object') {
        for (const sub of Object.values(val)) collectExports(sub);
    }
};
collectExports(PKG.exports);
if (PKG.main) exportTargets.add(PKG.main);
if (PKG.module) exportTargets.add(PKG.module);
if (PKG.types) exportTargets.add(PKG.types);

for (const rel of exportTargets) {
    const abs = path.resolve(ROOT, rel);
    if (!fs.existsSync(abs)) {
        failures.push(`Missing package export target: ${rel}`);
    }
}

// 2. Check `"use client";` directive at top of ESM & CJS bundles
for (const bundleRel of ['dist/index.js', 'dist/index.cjs']) {
    const abs = path.join(ROOT, bundleRel);
    if (fs.existsSync(abs)) {
        const head = fs.readFileSync(abs, 'utf8').slice(0, 64).trimStart();
        if (!head.startsWith('"use client"') && !head.startsWith("'use client'")) {
            failures.push(`${bundleRel} does not start with "use client" directive`);
        }
    }
}

// 3. Check `dist/style.css` @layer manga-effects wrapper & balanced braces
const stylePath = path.join(ROOT, 'dist', 'style.css');
if (fs.existsSync(stylePath)) {
    const css = fs.readFileSync(stylePath, 'utf8').trim();
    if (!css.startsWith('@layer manga-effects {') || !css.endsWith('}')) {
        failures.push('dist/style.css is not cleanly wrapped in @layer manga-effects { ... }');
    }
    let depth = 0;
    for (const ch of css) {
        if (ch === '{') depth += 1;
        else if (ch === '}') depth -= 1;
        if (depth < 0) break;
    }
    if (depth !== 0) {
        failures.push(`dist/style.css has unbalanced CSS braces (depth=${depth})`);
    }
}

// 4. Isolated TypeScript strict compile test for every shadcn registry JSON item
const registryDir = path.join(ROOT, 'public', 'r');
const registryIndexPath = path.join(registryDir, 'registry.json');
if (!fs.existsSync(registryIndexPath)) {
    failures.push('Missing public/r/registry.json — run npm run generate:registry first');
} else {
    const index = JSON.parse(fs.readFileSync(registryIndexPath, 'utf8'));
    const tempBase = fs.mkdtempSync(path.join(os.tmpdir(), 'rme-registry-verify-'));
    try {
        for (const entry of index.items) {
            const itemPath = path.join(registryDir, `${entry.name}.json`);
            if (!fs.existsSync(itemPath)) {
                failures.push(`Registry item JSON missing: ${entry.name}.json`);
                continue;
            }
            const item = JSON.parse(fs.readFileSync(itemPath, 'utf8'));
            const itemDir = path.join(tempBase, entry.name);
            fs.mkdirSync(itemDir, { recursive: true });

            for (const f of item.files) {
                const dest = path.join(itemDir, f.target || f.path);
                fs.mkdirSync(path.dirname(dest), { recursive: true });
                fs.writeFileSync(dest, f.content, 'utf8');
            }

            // Provide standard CSS module declaration matching Vite/Next consumer apps
            fs.writeFileSync(
                path.join(itemDir, 'css-modules.d.ts'),
                'declare module "*.module.css" { const classes: Record<string, string>; export default classes; }\n',
                'utf8',
            );

            const tsconfig = {
                compilerOptions: {
                    target: 'ES2020',
                    lib: ['ES2020', 'DOM', 'DOM.Iterable'],
                    module: 'ESNext',
                    moduleResolution: 'bundler',
                    jsx: 'react-jsx',
                    strict: true,
                    noEmit: true,
                    skipLibCheck: true,
                    typeRoots: [NODE_TYPES_ROOT],
                    paths: {
                        react: [path.join(NODE_TYPES_ROOT, 'react', 'index.d.ts')],
                        'react/jsx-runtime': [
                            path.join(NODE_TYPES_ROOT, 'react', 'jsx-runtime.d.ts'),
                        ],
                        'react-dom': [path.join(NODE_TYPES_ROOT, 'react-dom', 'index.d.ts')],
                    },
                },
                include: ['**/*.ts', '**/*.tsx'],
            };
            const tsconfigPath = path.join(itemDir, 'tsconfig.json');
            fs.writeFileSync(tsconfigPath, JSON.stringify(tsconfig, null, 2), 'utf8');

            try {
                execFileSync(process.execPath, [TSC_BIN, '-p', tsconfigPath], {
                    stdio: 'pipe',
                    env: { ...process.env, NODE_PATH: NODE_MODULES },
                });
                console.log(`[PASS] registry item "${entry.name}" (${item.files.length} files)`);
            } catch (err) {
                const out = `${err.stdout?.toString() ?? ''}\n${err.stderr?.toString() ?? ''}`.trim();
                failures.push(`Registry item "${entry.name}" failed tsc --noEmit:\n${out}`);
            }
        }
    } finally {
        fs.rmSync(tempBase, { recursive: true, force: true });
    }
}

if (failures.length > 0) {
    console.error('\nPackage verification FAILED:');
    for (const f of failures) console.error(`- ${f}`);
    process.exit(1);
}

console.log('\nPackage & shadcn registry verification PASSED.');
