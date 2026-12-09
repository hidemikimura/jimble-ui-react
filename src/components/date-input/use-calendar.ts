// DateInput のカレンダーの状態（表示する月・フォーカスの日・期間の選びかけ・読み上げ）。公開 API ではない。
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { addDays, addMonths, addYears, clamp, today, weekday, type YMD } from '../../internal/date'
import { monthIndex, type Bounds } from './date-input-model'

/** 読み上げの文言を消すまでの時間（同じ文言を続けて読ませるため） */
const ANNOUNCE_CLEAR_MS = 3000
const DAYS_PER_WEEK = 7

const firstOfMonth = (v: YMD): YMD => ({ y: v.y, m: v.m, d: 1 })

export interface UseCalendarOptions {
  bounds: Bounds
  monthCount: number
  firstDayOfWeek: number
}

export function useCalendar(options: UseCalendarOptions) {
  const { bounds, monthCount, firstDayOfWeek } = options
  const min = bounds.min?.date ?? null
  const max = bounds.max?.date ?? null
  const [view, setView] = useState<YMD>(() => firstOfMonth(today()))
  const [focusDay, setFocusDay] = useState<YMD>(() => today())
  const [hoverDay, setHoverDay] = useState<YMD | null>(null)
  const [pending, setPending] = useState<YMD | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  /** 次の描画の後にフォーカスする日 */
  const focusRequest = useRef<YMD | null>(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const announce = useCallback((text: string) => {
    setAnnouncement(text)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setAnnouncement(''), ANNOUNCE_CLEAR_MS)
  }, [])

  /** 開くときの表示（選択中の日、無ければ今日。範囲に収める） */
  const reset = useCallback(
    (start: YMD | null, focus: boolean) => {
      const day = clamp(start ?? today(), min, max)
      setView(firstOfMonth(day))
      setFocusDay(day)
      setPending(null)
      setHoverDay(null)
      focusRequest.current = focus ? day : null
    },
    [min, max],
  )

  /** フォーカスの日が表示中の月の外なら、表示する最初の月の中に移す */
  const keepFocusInView = (first: YMD) => {
    setFocusDay((cur) => {
      const idx = monthIndex(cur) - monthIndex(first)
      if (idx >= 0 && idx < monthCount) return cur
      return clamp({ y: first.y, m: first.m, d: Math.min(cur.d, 28) }, min, max)
    })
  }

  const shiftMonth = (n: number) => {
    const first = addMonths(view, n)
    setView(first)
    keepFocusInView(first)
  }

  /** 月・年を直接選ぶ（見出しの月の選択、年の入力）。範囲の外の月には移らない */
  const gotoMonth = (y: number, m: number) => {
    let first: YMD = { y, m, d: 1 }
    if (min && monthIndex(first) < monthIndex(min)) first = firstOfMonth(min)
    if (max && monthIndex(first) > monthIndex(max)) first = firstOfMonth(max)
    setView(first)
    keepFocusInView(first)
  }

  const moveFocus = (day: YMD) => {
    const target = clamp(day, min, max)
    setFocusDay(target)
    const idx = monthIndex(target) - monthIndex(view)
    if (idx < 0) setView(firstOfMonth(target))
    else if (idx >= monthCount) setView(addMonths(firstOfMonth(target), -(monthCount - 1)))
    if (pending) setHoverDay(target)
    focusRequest.current = target
  }

  /** グリッドの矢印・Home / End・PageUp / PageDown。処理したら true */
  const handleNavKey = (event: KeyboardEvent): boolean => {
    const day = focusDay
    const fromWeekStart = (weekday(day) - firstDayOfWeek + DAYS_PER_WEEK) % DAYS_PER_WEEK
    const moves: Record<string, () => YMD> = {
      ArrowLeft: () => addDays(day, -1),
      ArrowRight: () => addDays(day, 1),
      ArrowUp: () => addDays(day, -DAYS_PER_WEEK),
      ArrowDown: () => addDays(day, DAYS_PER_WEEK),
      Home: () => addDays(day, -fromWeekStart),
      End: () => addDays(day, DAYS_PER_WEEK - 1 - fromWeekStart),
      PageUp: () => (event.shiftKey ? addYears(day, -1) : addMonths(day, -1)),
      PageDown: () => (event.shiftKey ? addYears(day, 1) : addMonths(day, 1)),
    }
    const move = moves[event.key]
    if (!move) return false
    event.preventDefault()
    moveFocus(move())
    return true
  }

  /** 表示をその日の月に合わせる（開いたまま入力したとき） */
  const showDay = useCallback((day: YMD) => {
    setView(firstOfMonth(day))
    setFocusDay(day)
  }, [])

  return {
    view,
    showDay,
    focusDay,
    setFocusDay,
    hoverDay,
    setHoverDay,
    pending,
    setPending,
    announcement,
    announce,
    focusRequest,
    reset,
    shiftMonth,
    gotoMonth,
    handleNavKey,
  }
}
