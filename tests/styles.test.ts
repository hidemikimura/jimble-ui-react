// @vitest-environment node
// 配布する CSS の約束を確かめる（部品のクラスの書き間違いも、ここで見つかる）。
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import tailwindcss from '@tailwindcss/postcss'
import postcss from 'postcss'
import { beforeAll, describe, expect, it } from 'vitest'

const root = resolve(import.meta.dirname, '..')
let css = ''

beforeAll(async () => {
  const from = resolve(root, 'src/styles/index.css')
  const result = await postcss([tailwindcss({ base: root })]).process(readFileSync(from, 'utf8'), { from })
  css = result.css
}, 60_000)

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sourceFiles(path)
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : []
  })
}

describe('styles.css', () => {
  it('emits only prefixed utility classes', () => {
    const classSelectors = [...css.matchAll(/(^|[\s,{}>+~(])\.((?:\\.|[\w-])+)/g)].map((m) => m[2]!)
    const unprefixed = classSelectors.filter((c) => !c.startsWith('jb\\:') && c !== 'jimble')
    expect(unprefixed).toEqual([])
  })

  it('does not reference theme variables that only exist inside Tailwind (use --_t-*)', () => {
    // 任意値の中の var(--color-…) などは実行時に存在しない。var(--_t-…) にする
    const bad = [...css.matchAll(/var\(--(color|shadow|radius|spacing|font|text|ease)[\w-]*/g)].map((m) => m[0])
    expect([...new Set(bad)]).toEqual([])
  })

  it('does not reset elements outside the components (no global preflight)', () => {
    // Tailwind 自身の --tw-* の初期値(@layer properties)以外に、素の要素セレクタへの指定が無いこと
    const offenders: string[] = []
    postcss.parse(css).walkRules((rule) => {
      const global = rule.selectors.some((s) => /^(\*|html|body|button|input|select|textarea|a|h[1-6]|p|ul|ol|table|::?before|::?after|::backdrop)$/.test(s.trim()))
      if (!global) return
      rule.walkDecls((d) => {
        if (!d.prop.startsWith('--tw-')) offenders.push(`${rule.selector} { ${d.prop} }`)
      })
    })
    expect(offenders).toEqual([])
  })

  it('defines --_t-* tokens under .jimble', () => {
    expect(css).toMatch(/:where\(\.jimble\)\s*{[^}]*--_t-color-primary-600:/)
  })

  it('keeps public --jimble-* variables overridable (no declarations on :root)', () => {
    // 利用者が :root で --jimble-* を上書きできるよう、ライブラリは --jimble-* を宣言しない(参照だけ)
    expect(css).not.toMatch(/(^|[;{\s])--jimble-[\w-]+\s*:/m)
  })
})

describe('component sources', () => {
  const files = sourceFiles(resolve(root, 'src/components'))

  it('write Tailwind classes with the jb: prefix in className literals', () => {
    const offenders: string[] = []
    for (const file of files) {
      const text = readFileSync(file, 'utf8')
      for (const m of text.matchAll(/className="([^"]*)"/g)) {
        const tokens = m[1]!.split(/\s+/).filter(Boolean)
        const bad = tokens.filter((t) => !t.startsWith('jb:') && t !== 'jimble')
        if (bad.length) offenders.push(`${file.replace(root, '')}: ${bad.join(' ')}`)
      }
    }
    expect(offenders).toEqual([])
  })

  it('mark every component root with the jimble class', () => {
    const missing = files
      // フォルダ名と同じ名前の部品（button/Button.tsx）。内部の小部品（TableHeadCell など）は除く
      .filter((f) => {
        const m = /\/([a-z-]+)\/([A-Z]\w*)\.tsx$/.exec(f)
        return !!m && m[1]!.replace(/-(\w)/g, (_, c: string) => c.toUpperCase()).toLowerCase() === m[2]!.toLowerCase()
      })
      .filter((f) => !readFileSync(f, 'utf8').includes('jimble'))
      .map((f) => f.replace(root, ''))
    expect(missing).toEqual([])
  })
})
