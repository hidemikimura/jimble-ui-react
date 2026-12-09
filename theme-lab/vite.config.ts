import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/postcss'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const root = resolve(import.meta.dirname, '..')
const src = (p: string) => resolve(root, 'src', p)

// ライブラリは、公開している名前（@hidemikimura/jimble-ui-react）で、このリポジトリのソースを読む。
// 利用するアプリと同じ書き方で、ページを書くため（npm に出す前でも動く）。
export default defineConfig({
  root: import.meta.dirname,
  plugins: [react()],
  css: { postcss: { plugins: [tailwindcss({ base: root })] } },
  resolve: {
    alias: [
      { find: /^@hidemikimura\/jimble-ui-react$/, replacement: src('index.ts') },
      { find: /^@hidemikimura\/jimble-ui-react\/icons$/, replacement: src('icons/index.ts') },
      { find: /^@hidemikimura\/jimble-ui-react\/code-editor$/, replacement: src('components/code-editor/index.ts') },
      { find: /^@hidemikimura\/jimble-ui-react\/styles\.css$/, replacement: src('styles/index.css') },
      { find: /^@hidemikimura\/jimble-ui-react\/(tokens|density)\.css(\?raw)?$/, replacement: `${src('styles')}/$1.css$2` },
      { find: /^@hidemikimura\/jimble-ui-react\/themes\/([\w-]+)\.css(\?raw)?$/, replacement: `${src('styles/themes')}/$1.css$2` },
    ],
  },
  server: { port: 5199 },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // theme.css の light-dark() を、そのまま出す（ダークモード）。対応していないブラウザを対象にすると、
    // CSS の圧縮が --lightningcss-light/-dark の変数に置き換え、色が効かなくなる
    cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'],
  },
})
