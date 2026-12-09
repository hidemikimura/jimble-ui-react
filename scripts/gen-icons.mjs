// icons/svg/*.svg → src/icons/generated.ts（アイコンごとに名前付き export。ツリーシェイクできる）
// 実行: node scripts/gen-icons.mjs [--check]
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const srcDir = resolve(root, 'icons/svg')
const outFile = resolve(root, 'src/icons/generated.ts')
const check = process.argv.includes('--check')
const camel = (s) => s.replace(/-(\w)/g, (_, c) => c.toUpperCase())

const lines = [
  '// 生成物: scripts/gen-icons.mjs が icons/svg から作る。直接編集しない。',
  "import type { IconDef } from './types'",
  '',
]
const names = []
for (const file of readdirSync(srcDir).filter((f) => f.endsWith('.svg')).sort()) {
  const name = file.replace(/\.svg$/, '')
  const svg = readFileSync(resolve(srcDir, file), 'utf8').trim()
  const viewBox = /viewBox="([^"]+)"/.exec(svg)?.[1]
  if (!viewBox) throw new Error(`${file}: viewBox がありません`)
  const fill = /<svg[^>]*\sfill="([^"]+)"/.exec(svg)?.[1] ?? 'currentColor'
  const body = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/\s*\n\s*/g, '').trim()
  names.push(name)
  lines.push(`export const ${camel(name)}: IconDef = { name: '${name}', viewBox: '${viewBox}', fill: '${fill}', body: ${JSON.stringify(body)} }`)
}
lines.push('', '/** 同梱アイコンの名前 */', `export const ICON_NAMES = ${JSON.stringify(names)} as const`, 'export type IconName = (typeof ICON_NAMES)[number]', '')
const out = lines.join('\n')

if (check) {
  let cur = ''
  try { cur = readFileSync(outFile, 'utf8') } catch { /* 無ければ古い */ }
  if (cur !== out) { console.error('src/icons/generated.ts が古いです。npm run gen を実行してください'); process.exit(1) }
} else {
  writeFileSync(outFile, out)
  console.log(`icons: ${names.length}`)
}
