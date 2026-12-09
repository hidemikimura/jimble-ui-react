import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { visibleRange, type RowRange } from './virtual'

/** 上下に余分に描く行の数 */
export const OVERSCAN = 5
/** 既定の行の高さ(px) */
export const DEFAULT_ROW_HEIGHT = 40

interface Metrics {
  scrollTop: number
  viewport: number
  headerHeight: number
}

interface UseVirtualRowsOptions {
  /** 仮想スクロールを使うか（false なら全行を描く） */
  enabled: boolean
  total: number
  rowHeight: number
  scrollerRef: RefObject<HTMLElement | null>
  headerRef: RefObject<HTMLElement | null>
}

/**
 * 仮想スクロールで描く行の範囲。スクロールは requestAnimationFrame でまとめ、
 * 範囲が変わるときだけ再描画する（元の jimble-table の #onScroll と同じ）。
 */
export function useVirtualRows({ enabled, total, rowHeight, scrollerRef, headerRef }: UseVirtualRowsOptions) {
  const h = rowHeight > 0 ? rowHeight : DEFAULT_ROW_HEIGHT
  const [metrics, setMetrics] = useState<Metrics>({ scrollTop: 0, viewport: 0, headerHeight: h })
  const frame = useRef(0)

  const rangeOf = useCallback(
    (m: Metrics, count: number): RowRange => visibleRange({ ...m, rowHeight: h, total: count, overscan: OVERSCAN }),
    [h],
  )

  const measure = useCallback(() => {
    const s = scrollerRef.current
    if (!s) return
    const next: Metrics = {
      scrollTop: s.scrollTop,
      viewport: s.clientHeight,
      headerHeight: headerRef.current?.offsetHeight || h,
    }
    // 描く範囲が変わらないなら、状態を変えない（再描画しない）
    setMetrics((prev) => {
      const a = rangeOf(prev, total)
      const b = rangeOf(next, total)
      return a.start === b.start && a.end === b.end ? prev : next
    })
  }, [scrollerRef, headerRef, h, rangeOf, total])

  const onScroll = useCallback(() => {
    if (!enabled || frame.current) return
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      measure()
    })
  }, [enabled, measure])

  useLayoutEffect(() => {
    if (enabled) measure()
  }, [enabled, measure])

  useEffect(() => {
    const s = scrollerRef.current
    if (!enabled || !s) return
    const observer = new ResizeObserver(() => measure())
    observer.observe(s)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame.current)
      frame.current = 0
    }
  }, [enabled, measure, scrollerRef])

  const range: RowRange = enabled ? rangeOf(metrics, total) : { start: 0, end: total }
  return { range, rowHeight: h, onScroll }
}
