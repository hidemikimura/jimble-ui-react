// 型定義（dist/types/**/*.d.ts）の相対 import に、拡張子を付ける（`./button` → `./button/index.js`）。
// ソースは拡張子なしで書いている（moduleResolution: bundler）。そのまま出した型は、
// 利用者が moduleResolution: node16 / nodenext のときに解決できないため、ビルドの後で書き換える。
// 実行: node scripts/fix-dts-extensions.ts（npm run build の最後に呼ぶ）
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const TYPES_DIR = resolve(import.meta.dirname, '../dist/types')
// from '…' / import('…') / declare module '…' の相対指定
const SPECIFIER = /(\bfrom\s+|\bimport\s*\(\s*|^\s*import\s+)(['"])(\.{1,2}\/[^'"]+)\2/gm

function listDts(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return listDts(path)
    return path.endsWith('.d.ts') ? [path] : []
  })
}

/** 相対指定を、実在する型定義に合わせて `.js` か `/index.js` 付きにする */
export function withExtension(fromFile: string, specifier: string): string {
  if (/\.(js|mjs|cjs|json|css)$/.test(specifier)) return specifier
  const base = resolve(dirname(fromFile), specifier)
  if (existsSync(`${base}.d.ts`)) return `${specifier}.js`
  if (existsSync(join(base, 'index.d.ts'))) return `${specifier.replace(/\/$/, '')}/index.js`
  throw new Error(`${fromFile}: 型定義の import を解決できません: ${specifier}`)
}

export function rewrite(fromFile: string, source: string): string {
  return source.replace(SPECIFIER, (_, head: string, quote: string, spec: string) => {
    return `${head}${quote}${withExtension(fromFile, spec)}${quote}`
  })
}

function main() {
  if (!existsSync(TYPES_DIR)) throw new Error('dist/types がありません。先に tsc -p tsconfig.build.json を実行してください。')
  let changed = 0
  for (const file of listDts(TYPES_DIR)) {
    const source = readFileSync(file, 'utf8')
    const next = rewrite(file, source)
    if (next === source) continue
    writeFileSync(file, next)
    changed++
  }
  console.log(`型定義の相対 import に拡張子を付けました（${changed} ファイル）`)
}

if (import.meta.main) main()
