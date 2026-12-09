// src/styles/theme.css(@theme inline) → src/styles/runtime-vars.generated.css
//
// Tailwind の任意値(`[--_bg:var(--color-primary-600)]` など)からトークンを参照するため、
// テーマ変数を `--_t-*` という内部名で、部品の root(`.jimble`)ごとに宣言する。
// :root ではなく部品ごとに宣言するので、利用者がページの一部で `--jimble-*` を上書きしても効く
// (元の Web Components 版が :host ごとに解決していたのと同じ)。
// 実行: node scripts/gen-runtime-vars.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const theme = readFileSync(resolve(root, 'src/styles/theme.css'), 'utf8')
const outFile = resolve(root, 'src/styles/runtime-vars.generated.css')
const check = process.argv.includes('--check')

const decls = []
for (const m of theme.matchAll(/^\s*--((?:color|spacing|radius|shadow|font|text|ease)[\w-]*):\s*(.+);$/gm)) {
  const [, name, value] = m
  if (value.trim() === 'initial') continue
  decls.push(`    --_t-${name}: ${value.trim()};`)
}
const out = [
  '/* 生成物: scripts/gen-runtime-vars.mjs が src/styles/theme.css から作る。直接編集しない。 */',
  '@layer base {',
  '  :where(.jimble) {',
  ...decls,
  '  }',
  '}',
  '',
].join('\n')

if (check) {
  let cur = ''
  try { cur = readFileSync(outFile, 'utf8') } catch { /* 無ければ古い */ }
  if (cur !== out) { console.error('runtime-vars.generated.css が古いです。npm run gen を実行してください'); process.exit(1) }
} else {
  writeFileSync(outFile, out)
  console.log(`runtime vars: ${decls.length}`)
}
