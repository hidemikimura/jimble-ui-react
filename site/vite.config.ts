import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/postcss'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { generatePages } from './plugins/pages.ts'

const repo = resolve(import.meta.dirname, '..')
const src = (p: string) => resolve(repo, 'src', p)

// content / examples / dos / 部品のソース（API 表）が変わったら、ページを作り直してリロードする
function docsPages(): Plugin {
  return {
    name: 'jimble-docs-pages',
    configureServer(server) {
      const watch = ['content', 'examples', 'dos'].map((d) => resolve(import.meta.dirname, d))
      server.watcher.add(watch)
      const regen = async (file: string) => {
        if (!watch.some((w) => file.startsWith(w)) && !file.endsWith('.md')) return
        try {
          await generatePages()
          server.ws.send({ type: 'full-reload' })
        } catch (error) {
          server.config.logger.error(String(error))
        }
      }
      server.watcher.on('change', regen).on('add', regen).on('unlink', regen)
    },
  }
}

export default defineConfig(async () => {
  const pages = await generatePages()
  return {
    root: import.meta.dirname,
    // GitHub Pages ではリポジトリ名のサブパスになる（ワークフローが SITE_BASE を渡す）
    base: process.env.SITE_BASE ?? '/',
    plugins: [react(), docsPages()],
    css: { postcss: { plugins: [tailwindcss({ base: repo })] } },
    resolve: {
      alias: [
        { find: /^@hidemikimura\/jimble-ui-react$/, replacement: src('index.ts') },
        { find: /^@hidemikimura\/jimble-ui-react\/icons$/, replacement: src('icons/index.ts') },
        { find: /^@hidemikimura\/jimble-ui-react\/code-editor$/, replacement: src('components/code-editor/index.ts') },
        { find: /^@hidemikimura\/jimble-ui-react\/locales\/en$/, replacement: src('locales/en.ts') },
        { find: /^@hidemikimura\/jimble-ui-react\/styles\.css$/, replacement: src('styles/index.css') },
        { find: /^@hidemikimura\/jimble-ui-react\/(tokens|density)\.css$/, replacement: `${src('styles')}/$1.css` },
        { find: /^@hidemikimura\/jimble-ui-react\/themes\/([\w-]+)\.css$/, replacement: `${src('styles/themes')}/$1.css` },
      ],
    },
    server: { port: 5190, fs: { allow: [repo] } },
    build: { outDir: 'dist', emptyOutDir: true, rollupOptions: { input: pages } },
  }
})
