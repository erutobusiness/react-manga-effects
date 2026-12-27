/// <reference types="vitest" />
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import dts from 'vite-plugin-dts'
import { resolve } from 'path'
import { existsSync, readFileSync, writeFileSync } from 'fs'
import { fileURLToPath } from 'url'

// `__dirname` is unavailable to Vite's native config loader, which Vite 8 warns
// about and plans to make the default.
const here = fileURLToPath(new URL('.', import.meta.url))

/**
 * Wraps the emitted library stylesheet inside `@layer manga-effects { ... }` so
 * Tailwind CSS v4 utilities (`@layer utilities`) always win without specificity fights,
 * while standalone apps without CSS layers still apply all styles identically.
 */
const wrapLibraryCssInLayer = (): Plugin => ({
  name: 'wrap-library-css-in-layer',
  apply: 'build',
  enforce: 'post',
  closeBundle() {
    const cssPath = resolve(here, 'dist/style.css')
    if (!existsSync(cssPath)) return
    const raw = readFileSync(cssPath, 'utf8')
      .replace(/\/\*\$vite\$:\d+\*\//g, '')
      .trim()
    if (raw && !raw.startsWith('@layer manga-effects')) {
      writeFileSync(cssPath, `@layer manga-effects {\n${raw}\n}\n`, 'utf8')
    }
  },
})

export default defineConfig({
  plugins: [
    react(),
    dts({
      include: ['src'],
      exclude: ['**/*.stories.tsx', '**/*.test.ts', '**/*.test.tsx', 'src/test'],
    }),
    wrapLibraryCssInLayer(),
  ],
  build: {
    // Keep public/ (GitHub Pages llms.txt & shadcn registry JSONs) out of the npm dist/ tarball
    copyPublicDir: false,
    lib: {
      entry: resolve(here, 'src/index.ts'),
      formats: ['es', 'cjs'],
      fileName: (format) => `index.${format === 'es' ? 'js' : 'cjs'}`,
      // Vite 8 changed the default library CSS filename from `style.css` to the
      // package name. package.json publishes `"./style.css": "./dist/style.css"`,
      // so taking the new default would ship a broken subpath export to every
      // consumer. Pin the old name to keep the published artifact identical.
      cssFileName: 'style'
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      output: {
        banner: '"use client";',
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM'
        }
      }
    }
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  }
})
