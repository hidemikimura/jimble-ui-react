/// <reference types="vitest/config" />
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/postcss'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const root = import.meta.dirname

/** 配布用の素の CSS（トークン・密度・テーマ）をそのまま dist にコピーする */
function copyStaticCss(): Plugin {
  return {
    name: 'jimble-copy-static-css',
    apply: 'build',
    closeBundle() {
      const out = resolve(root, 'dist')
      for (const f of ['tokens.css', 'density.css']) copyFileSync(resolve(root, 'src/styles', f), resolve(out, f))
      mkdirSync(resolve(out, 'themes'), { recursive: true })
      for (const f of readdirSync(resolve(root, 'src/styles/themes'))) {
        copyFileSync(resolve(root, 'src/styles/themes', f), resolve(out, 'themes', f))
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), copyStaticCss()],
  css: { postcss: { plugins: [tailwindcss({ base: root })] } },
  build: {
    lib: {
      entry: {
        index: resolve(root, 'src/index.ts'),
        icons: resolve(root, 'src/icons/index.ts'),
        // CodeMirror を使うので、全部入りとは別の入口にする（元の jimble-ui と同じ）
        'code-editor': resolve(root, 'src/components/code-editor/index.ts'),
        'locales/en': resolve(root, 'src/locales/en.ts'),
        styles: resolve(root, 'src/styles/index.css'),
      },
      formats: ['es'],
    },
    cssCodeSplit: true,
    sourcemap: true,
    rollupOptions: {
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        'react-dom/client',
        /^@codemirror\//,
        /^@lezer\//,
      ],
      output: {
        preserveModules: false,
        assetFileNames: (info) => (info.names?.[0]?.endsWith('.css') ? 'styles.css' : 'assets/[name][extname]'),
      },
    },
  },
  // theme-lab の試験が、ビルド済みの dist ではなく src を読むように（theme-lab/vite.config.ts と同じ）
  resolve: {
    alias: [
      { find: /^@hidemikimura\/jimble-ui-react$/, replacement: resolve(root, 'src/index.ts') },
      { find: /^@hidemikimura\/jimble-ui-react\/icons$/, replacement: resolve(root, 'src/icons/index.ts') },
      { find: /^@hidemikimura\/jimble-ui-react\/code-editor$/, replacement: resolve(root, 'src/components/code-editor/index.ts') },
    ],
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}', 'theme-lab/src/**/*.test.{ts,tsx}'],
    css: false,
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.*', 'src/icons/generated.ts', 'src/i18n/messages.ts', 'src/locales/**', 'src/test/**'],
    },
  },
})
