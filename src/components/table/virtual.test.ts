import { describe, expect, it } from 'vitest'
import { visibleRange } from './virtual'

const base = { headerHeight: 40, viewport: 400, rowHeight: 40, total: 10000, overscan: 5 }

describe('visibleRange', () => {
  it('renders the visible rows plus overscan below at the top', () => {
    expect(visibleRange({ ...base, scrollTop: 0 })).toEqual({ start: 0, end: 15 })
  })

  it('adds overscan before and after the scrolled position', () => {
    // (4000 - 40) / 40 = 99 行目が先頭
    expect(visibleRange({ ...base, scrollTop: 4000 })).toEqual({ start: 94, end: 114 })
  })

  it('does not go past the end', () => {
    const last = visibleRange({ ...base, scrollTop: 10000 * 40 })
    expect(last.end).toBe(10000)
    expect(last.start).toBeLessThan(10000)
  })

  it('returns an empty range without rows and only overscan without viewport', () => {
    expect(visibleRange({ ...base, total: 0, scrollTop: 0 })).toEqual({ start: 0, end: 0 })
    expect(visibleRange({ ...base, viewport: 0, scrollTop: 0 })).toEqual({ start: 0, end: 5 })
  })

  it('renders all rows when there are few', () => {
    expect(visibleRange({ ...base, total: 3, scrollTop: 0 })).toEqual({ start: 0, end: 3 })
  })

  it('returns an empty range for a non-positive row height', () => {
    expect(visibleRange({ ...base, rowHeight: 0, scrollTop: 0 })).toEqual({ start: 0, end: 0 })
  })
})
