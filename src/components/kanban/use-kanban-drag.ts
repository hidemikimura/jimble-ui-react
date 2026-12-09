// カンバンのポインターでのドラッグ（マウス・ペン・タッチの長押し）。HTML5 DnD は使わない（設計書: タッチで動かず、
// カード全体をドラッグ元にすると中のテキスト選択・リンクと衝突するため）。
import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from 'react'
import {
  cardFromTarget,
  cardsOf,
  columnOfCard,
  columnsOf,
  isLocked,
  valueOf,
  type KanbanDropState,
} from './context'

/** マウスは、これだけ動いたらドラッグとみなす(px) */
const DRAG_DISTANCE = 5
/** タッチは、動かさずにこれだけ押し続けたらドラッグを始める(ms)。それより前に動けば、画面のスクロールになる */
const LONG_PRESS = 300
/** 長押しの間に、これ以上動いたらスクロールとみなす(px) */
const LONG_PRESS_SLOP = 10
/** ドラッグ中、画面や列の端からこの距離に入ると自動でスクロールする(px) */
const EDGE = 48
const SCROLL_STEP = 12
/** カードの中の、押してもドラッグを始めない要素 */
const INTERACTIVE =
  'a[href],button,input,select,textarea,summary,label,[contenteditable],[role="button"],[role="link"],' +
  '[role="checkbox"],[role="switch"],[role="combobox"],[role="menuitem"]'

interface Press {
  card: HTMLElement
  id: number
  x: number
  y: number
  touch: boolean
}
interface Drag {
  card: HTMLElement
  column: HTMLElement
  index: number
  x0: number
  y0: number
  scrollLeft0: number
  scrollTop0: number
  x: number
  y: number
}

export interface KanbanDragOptions {
  rootRef: RefObject<HTMLElement | null>
  boardRef: RefObject<HTMLElement | null>
  readonly: boolean
  /** ドラッグを始めた（移動先の選択をやめる） */
  onBegin(): void
  /** 挿入位置の表示を変える */
  onDropChange(drop: KanbanDropState | undefined): void
  /** 落とした: card を column の index 番目へ */
  onDrop(card: HTMLElement, column: HTMLElement, index: number): void
  /** Esc で取り消した */
  onCancel(): void
}

/** 横方向に、ポインターからいちばん近い列（上にあれば距離 0） */
function nearestColumn(columns: HTMLElement[], x: number): HTMLElement | undefined {
  const distance = (c: HTMLElement) => {
    const r = c.getBoundingClientRect()
    return x < r.left ? r.left - x : x > r.right ? x - r.right : 0
  }
  return columns.reduce<HTMLElement | undefined>(
    (a, b) => (a === undefined || distance(b) < distance(a) ? b : a),
    undefined,
  )
}

/** ボードの pointerdown を受け取る関数を返す。動きは window で追う */
export function useKanbanDrag(options: KanbanDragOptions): (e: ReactPointerEvent<HTMLElement>) => void {
  const opts = useRef(options)
  opts.current = options
  const press = useRef<Press | undefined>(undefined)
  const drag = useRef<Drag | undefined>(undefined)
  const pressTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const frame = useRef(0)

  // 関数どうしが互いを参照するので、ひとまとめに作る（一度だけ）
  const api = useRef<{
    down(e: ReactPointerEvent<HTMLElement>): void
    end(commit: boolean): void
  } | null>(null)

  if (!api.current) {
    const scrollLeft = () => opts.current.boardRef.current?.scrollLeft ?? 0

    const update = () => {
      const d = drag.current
      const root = opts.current.rootRef.current
      if (!d || !root) return
      const dx = d.x - d.x0 + (scrollLeft() - d.scrollLeft0)
      const dy = d.y - d.y0 + (window.scrollY - d.scrollTop0)
      d.card.style.translate = `${dx}px ${dy}px`
      const column = nearestColumn(columnsOf(root), d.x)
      if (!column) return
      const others = cardsOf(column).filter((c) => c !== d.card)
      const before = others.findIndex((c) => {
        const r = c.getBoundingClientRect()
        return d.y < r.top + r.height / 2
      })
      d.column = column
      d.index = before < 0 ? others.length : before
      const beforeCard = others[d.index]
      opts.current.onDropChange({
        card: valueOf(d.card),
        column: valueOf(column),
        before: beforeCard ? valueOf(beforeCard) : undefined,
      })
    }

    const tick = () => {
      const d = drag.current
      if (!d) return
      const board = opts.current.boardRef.current
      if (board) {
        const r = board.getBoundingClientRect()
        if (d.x < r.left + EDGE) board.scrollLeft -= SCROLL_STEP
        else if (d.x > r.right - EDGE) board.scrollLeft += SCROLL_STEP
      }
      if (d.y < EDGE) window.scrollBy?.(0, -SCROLL_STEP)
      else if (d.y > window.innerHeight - EDGE) window.scrollBy?.(0, SCROLL_STEP)
      update()
      frame.current = requestAnimationFrame(tick)
    }

    const onMove = (e: PointerEvent) => {
      const p = press.current
      if (!p || e.pointerId !== p.id) return
      const d = drag.current
      if (d) {
        d.x = e.clientX
        d.y = e.clientY
        update()
        return
      }
      const distance = Math.hypot(e.clientX - p.x, e.clientY - p.y)
      if (p.touch) {
        if (distance > LONG_PRESS_SLOP) release() // 長押しの前に動いた = スクロール
      } else if (distance >= DRAG_DISTANCE) begin(e.clientX, e.clientY)
    }
    const onUp = (e: PointerEvent) => {
      if (press.current && e.pointerId === press.current.id) end(true)
    }
    const onCancelPointer = (e: PointerEvent) => {
      if (press.current && e.pointerId === press.current.id) end(false)
    }
    const onKeydown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !drag.current) return
      e.preventDefault()
      e.stopPropagation()
      end(false)
      opts.current.onCancel()
    }

    const release = () => {
      clearTimeout(pressTimer.current)
      press.current = undefined
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onCancelPointer)
    }

    const begin = (x: number, y: number) => {
      const p = press.current
      const root = opts.current.rootRef.current
      if (!p || drag.current || !root) return
      const column = columnOfCard(root, p.card)
      if (!column) return release()
      opts.current.onBegin()
      drag.current = {
        card: p.card,
        column,
        index: cardsOf(column).indexOf(p.card),
        x0: x,
        y0: y,
        x,
        y,
        scrollLeft0: scrollLeft(),
        scrollTop0: window.scrollY,
      }
      getSelection()?.removeAllRanges()
      window.addEventListener('keydown', onKeydown, true)
      update()
      frame.current = requestAnimationFrame(tick)
    }

    const end = (commit: boolean) => {
      const d = drag.current
      cancelAnimationFrame(frame.current)
      release()
      window.removeEventListener('keydown', onKeydown, true)
      if (!d) return
      drag.current = undefined
      d.card.style.translate = ''
      opts.current.onDropChange(undefined)
      // ドラッグのあとに出る click(リンクやカード全体の操作)は、止める
      const stop = (e: Event) => e.stopPropagation()
      window.addEventListener('click', stop, { capture: true, once: true })
      setTimeout(() => window.removeEventListener('click', stop, { capture: true }), 0)
      if (commit) opts.current.onDrop(d.card, d.column, d.index)
    }

    const down = (e: ReactPointerEvent<HTMLElement>) => {
      const root = opts.current.rootRef.current
      if (!root || opts.current.readonly || e.button !== 0 || !e.isPrimary) return
      if (press.current || drag.current) return
      const card = cardFromTarget(root, e.target)
      if (!card || isLocked(card)) return
      const target = e.target instanceof Element ? e.target : null
      const interactive = target?.closest(INTERACTIVE)
      if (interactive && card.contains(interactive) && interactive !== card) return
      const touch = e.pointerType === 'touch'
      const { clientX, clientY } = e
      press.current = { card, id: e.pointerId, x: clientX, y: clientY, touch }
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
      window.addEventListener('pointercancel', onCancelPointer)
      if (touch) pressTimer.current = setTimeout(() => begin(clientX, clientY), LONG_PRESS)
    }

    api.current = { down, end }
  }

  // 取り外されたら、ドラッグを終える
  useEffect(() => () => api.current?.end(false), [])

  // タッチのドラッグ中は、画面のスクロールを止める（passive: false が要る。始まる前に登録しておく）
  useEffect(() => {
    const root = options.rootRef.current
    if (!root) return
    const onTouchMove = (e: TouchEvent) => {
      if (drag.current && e.cancelable) e.preventDefault()
    }
    const onContextMenu = (e: Event) => {
      if (press.current || drag.current) e.preventDefault()
    }
    root.addEventListener('touchmove', onTouchMove, { passive: false })
    root.addEventListener('contextmenu', onContextMenu)
    return () => {
      root.removeEventListener('touchmove', onTouchMove)
      root.removeEventListener('contextmenu', onContextMenu)
    }
  }, [options.rootRef])

  return useCallback((e: ReactPointerEvent<HTMLElement>) => api.current?.down(e), [])
}
