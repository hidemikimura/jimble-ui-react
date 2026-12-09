// theme-lab の「出発点」（既製のテーマ・余白の段階）が、ライブラリが配布する CSS を読めることを確かめる。
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ALL } from './catalog'
import { parseDensityCss, parseThemeCss } from './presets'

const styles = resolve(import.meta.dirname, '../../src/styles')
const read = (rel: string) => readFileSync(resolve(styles, rel), 'utf8')
const themeNames = readdirSync(resolve(styles, 'themes')).map((f) => f.replace(/\.css$/, ''))
const known = new Set(ALL.map((e) => e.name))

describe('theme-lab starting points', () => {
  it.each(themeNames)('theme %s: reads its name, description and overrides', (name) => {
    const preset = parseThemeCss(read(`themes/${name}.css`))
    expect(preset.name).toBe(name)
    expect(preset.description).not.toBe('')
    expect(preset.decls.length).toBeGreaterThan(0)
    for (const d of preset.decls) expect(known, d.name).toContain(d.name)
  })

  it('density: reads the four levels and their values', () => {
    const levels = parseDensityCss(read('density.css'))
    expect(levels.map((l) => l.name)).toEqual(['compact', 'default', 'comfortable', 'spacious'])
    for (const level of levels) {
      expect(level.description).not.toBe('')
      for (const d of level.decls) expect(known, d.name).toContain(d.name)
    }
  })

  it('throws on CSS of an unexpected shape instead of returning nothing', () => {
    expect(() => parseThemeCss(':root { --x: 1; }')).toThrow()
    expect(() => parseDensityCss(':root { --x: 1; }')).toThrow()
  })
})
