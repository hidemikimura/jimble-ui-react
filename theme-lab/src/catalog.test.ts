// 調整パネルの変数一覧（catalog）が、ライブラリの公開する CSS 変数と過不足なく揃っていることを確かめる。
// 元の theme-lab.test.ts は部品の @cssprop を読んでいたが、React 版には manifest が無いので、
// ソースの var(--jimble-…) の参照と tokens.css の宣言を集める。
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ALL } from './catalog'
import { scanDecls } from './merge'

const root = resolve(import.meta.dirname, '../..')
function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = resolve(dir, name)
    return statSync(path).isDirectory() ? walk(path) : [path]
  })
}
const librarySource = walk(resolve(root, 'src'))
  .filter((f) => /\.(tsx?|css)$/.test(f) && !/\.test\.tsx?$/.test(f) && !f.includes('/styles/themes/'))
  .map((f) => readFileSync(f, 'utf8'))
  .join('\n')
const referenced = new Set([...librarySource.matchAll(/--jimble-[\w-]+/g)].map((m) => m[0]))
const catalog = new Set(ALL.map((e) => e.name))

describe('theme-lab catalog', () => {
  it('has no duplicate entries', () => {
    expect(ALL.length).toBe(catalog.size)
  })

  it('lists only variables the React library actually reads', () => {
    const unused = [...catalog].filter((n) => !referenced.has(n))
    expect(unused).toEqual([])
  })

  it('covers every token declared in tokens.css', () => {
    const tokens = scanDecls(readFileSync(resolve(root, 'src/styles/tokens.css'), 'utf8')).map((d) => d.name)
    expect(tokens.filter((n) => n.startsWith('--jimble-') && !catalog.has(n))).toEqual([])
  })

  it('theme.css lists every catalog variable', () => {
    const theme = readFileSync(resolve(root, 'theme-lab/src/theme.css'), 'utf8')
    expect([...catalog].filter((n) => !theme.includes(`${n}:`))).toEqual([])
  })
})
