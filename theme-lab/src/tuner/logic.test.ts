// テーマ調整パネルの計算（段階の作り方・検索・知らせる文言）
import { describe, expect, it } from 'vitest'
import type { Entry } from '../catalog'
import { CATALOG } from '../catalog'
import { MIX, countEntries, darkNotice, matchesQuery, pickedColorValue, scaleOverrides } from './logic'

const entry = (name: string, label: string, extra: Partial<Entry> = {}): Entry => ({ name, label, kind: 'color', ...extra })
const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((s) =>
  entry(`--jimble-color-primary-${s}`, String(s)),
)

describe('scaleOverrides', () => {
  it('mixes every step except 600 from the base color', () => {
    // Act
    const result = new Map(scaleOverrides('primary', steps, '#336699'))

    // Assert
    expect(result.get('--jimble-color-primary-50')).toBe('color-mix(in oklab, #336699 8%, white)')
    expect(result.get('--jimble-color-primary-950')).toBe('color-mix(in oklab, #336699 34%, black)')
    expect(result.size).toBe(Object.keys(MIX).length + 1)
  })

  it('writes the base color itself to step 600, last', () => {
    const result = scaleOverrides('primary', steps, '#336699')
    expect(result.at(-1)).toEqual(['--jimble-color-primary-600', '#336699'])
  })
})

describe('matchesQuery', () => {
  const e = entry('--jimble-button-radius', 'ボタンの角丸')

  it('matches everything when the query is blank', () => {
    expect(matchesQuery(e, '  ')).toBe(true)
  })

  it('matches the variable name case-insensitively', () => {
    expect(matchesQuery(e, 'BUTTON')).toBe(true)
  })

  it('matches the Japanese label', () => {
    expect(matchesQuery(e, '角丸')).toBe(true)
  })

  it('rejects unrelated queries', () => {
    expect(matchesQuery(e, 'shadow')).toBe(false)
  })
})

describe('pickedColorValue', () => {
  it('returns the picked color as is when the entry has no opacity variable', () => {
    expect(pickedColorValue(entry('--a', 'a'), '#112233')).toBe('#112233')
  })

  it('applies the opacity variable to the picked color', () => {
    const e = entry('--a', 'a', { withOpacity: '--jimble-a-opacity' })
    expect(pickedColorValue(e, '#112233')).toBe(
      'color-mix(in oklab, #112233 var(--jimble-a-opacity, 50%), transparent)',
    )
  })

  it('keeps an empty value empty (clearing)', () => {
    const e = entry('--a', 'a', { withOpacity: '--jimble-a-opacity' })
    expect(pickedColorValue(e, '')).toBe('')
  })
})

describe('darkNotice', () => {
  it('reports success with only the count when nothing else happened', () => {
    const n = darkNotice({ made: 39, kept: 0, fixed: 0, failed: 0 })
    expect(n.variant).toBe('success')
    expect(n.message).toBe('ライトの色から、ダークの色を作りました（39 個）。')
  })

  it('mentions kept and fixed counts', () => {
    const n = darkNotice({ made: 30, kept: 2, fixed: 3, failed: 0 })
    expect(n.message).toContain('手で直したダークの色 2 個は、そのままです。')
    expect(n.message).toContain('3 個の明るさを直しました。')
  })

  it('warns when some pairs still fail', () => {
    const n = darkNotice({ made: 30, kept: 0, fixed: 0, failed: 4 })
    expect(n.variant).toBe('warning')
    expect(n.message).toContain('4 件の組み合わせが基準に届きません。')
  })
})

describe('countEntries', () => {
  it('counts every entry of the catalog', () => {
    expect(countEntries(CATALOG)).toBe(CATALOG.flatMap((g) => g.entries).length)
  })
})
