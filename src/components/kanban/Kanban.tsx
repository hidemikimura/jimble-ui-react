import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { useTranslate } from '../../i18n'
import { cx } from '../../internal/cx'
import { useMergedRef } from '../../internal/form-helpers'
import { useIme } from '../../internal/ime'
import type { KanbanCardMove } from './board'
import {
  KanbanContext,
  cardFromTarget,
  cardTitle,
  cardsOf,
  columnOfCard,
  columnTitle,
  columnsOf,
  findCard,
  findColumn,
  isLocked,
  readLayout,
  sameLayout,
  valueOf,
  type KanbanContextValue,
  type KanbanDropState,
  type KanbanLayout,
} from './context'
import { useKanbanDrag } from './use-kanban-drag'

export type KanbanPart = 'base' | 'board'

/** onCardMove に渡す情報。`preventDefault()` すると「移動できませんでした」と通知する（元の jimble-card-move のキャンセル） */
export interface KanbanCardMoveEvent extends KanbanCardMove {
  preventDefault(): void
  readonly defaultPrevented: boolean
}

export interface KanbanProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** ボード全体の名前（aria-label） */
  label?: string
  /** 動かせなくする（閲覧だけ） */
  readonly?: boolean
  /**
   * カードを動かそうとした（ドラッグ・移動ボタン・キーボード）。並びは利用者が持つ（制御）ので、
   * ここで状態を更新するとカードが動く（`moveCard()` が使える）。断るときは `preventDefault()`。
   */
  onCardMove?: (move: KanbanCardMoveEvent) => void
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<KanbanPart, string>>
  /** `KanbanColumn` */
  children?: ReactNode
}

const ANNOUNCE_MS = 3000
/** 動かしたカードへフォーカスを戻すのを待つ時間（利用者の状態の更新が描画されるまで） */
const REFOCUS_MS = 1000
const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}
const BOARD =
  'jb:flex jb:items-start jb:gap-(--jimble-kanban-gap,calc(var(--_t-spacing)*4)) jb:overflow-x-auto jb:p-1 jb:pb-3'

interface PendingFocus {
  value: string
  part: 'move' | undefined
  until: number
}

/**
 * カンバンボード。`KanbanColumn`（列）の中に `KanbanCard`（カード）を並べる。
 * カードは、ドラッグ（マウス・ペン・タッチの長押し）、カードの移動ボタン→「ここに移動」（ポインター 1 本）、
 * キーボード（Alt + 矢印で動かす、矢印でフォーカスを移す、Space / Enter で移動先の選択）で動かせる。
 *
 * 元の Web Components 版は DOM の要素そのものを入れ替えるが、React 版は **並びを利用者が持つ（制御）**。
 * `onCardMove` で状態を更新すると動く。断るなら更新せず `preventDefault()` を呼ぶ（読み上げが「移動できませんでした」になる）。
 *
 * @cssprop [--jimble-kanban-column-width=18rem] - 列の幅
 * @cssprop [--jimble-kanban-gap=1rem] - 列の間隔
 */
export function Kanban(props: KanbanProps) {
  const {
    label,
    readonly = false,
    onCardMove,
    classNames,
    className,
    children,
    ref,
    onKeyDown,
    onFocus,
    onPointerDown,
    onCompositionStart,
    onCompositionEnd,
    ...rest
  } = props
  const t = useTranslate()
  const ime = useIme()
  const rootRef = useRef<HTMLDivElement | null>(null)
  const boardRef = useRef<HTMLDivElement | null>(null)
  const mergedRef = useMergedRef<HTMLDivElement>(rootRef, ref)
  const [layout, setLayout] = useState<KanbanLayout>({ columns: [] })
  const [activeKey, setActiveKey] = useState<string>()
  const [moving, setMoving] = useState<string>()
  const [drop, setDrop] = useState<KanbanDropState>()
  const [announcement, setAnnouncement] = useState('')
  const announceTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pendingFocus = useRef<PendingFocus | undefined>(undefined)
  const state = useRef({ readonly, moving, onCardMove, t })
  state.current = { readonly, moving, onCardMove, t }

  const announce = useCallback((text: string) => {
    setAnnouncement(text)
    clearTimeout(announceTimer.current)
    announceTimer.current = setTimeout(() => setAnnouncement(''), ANNOUNCE_MS)
  }, [])
  useEffect(() => () => clearTimeout(announceTimer.current), [])

  /** DOM の並びを読み直し、動かしたカードへフォーカスを戻す */
  const sync = useCallback(() => {
    const root = rootRef.current
    if (!root) return
    const next = readLayout(root)
    setLayout((prev) => (sameLayout(prev, next) ? prev : next))
    const pending = pendingFocus.current
    if (!pending) return
    if (Date.now() > pending.until) {
      pendingFocus.current = undefined
      return
    }
    const active = document.activeElement
    if (active && active !== document.body && active.isConnected) return
    const card = findCard(root, pending.value)
    if (!card) return
    const target = (pending.part && card.querySelector<HTMLElement>(`[data-part="${pending.part}"]`)) || card
    target.focus({ preventScroll: true })
    pendingFocus.current = undefined
  }, [])

  useLayoutEffect(sync)
  // 子が自分の状態で描き直したとき（列やカードの増減）も追う
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const observer = new MutationObserver(sync)
    observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-value'] })
    return () => observer.disconnect()
  }, [sync])

  /** card を column の index 番目（動かすカードを除いた並びでの位置）へ。動かす要求を出したら true */
  const commit = useCallback(
    (card: HTMLElement, column: HTMLElement, index: number): boolean => {
      const root = rootRef.current
      const { readonly: ro, onCardMove: handler, t: tr } = state.current
      const from = root && columnOfCard(root, card)
      if (!root || !from || ro || isLocked(card)) return false
      const others = cardsOf(column).filter((c) => c !== card)
      const at = Math.min(Math.max(index, 0), others.length)
      if (from === column && cardsOf(from).indexOf(card) === at) return false
      let prevented = false
      const move: KanbanCardMoveEvent = {
        value: valueOf(card),
        from: valueOf(from),
        to: valueOf(column),
        index: at,
        preventDefault: () => (prevented = true),
        get defaultPrevented() {
          return prevented
        },
      }
      handler?.(move)
      if (prevented) {
        announce(tr('kanban.rejected', { title: cardTitle(card) }))
        return false
      }
      // 要素が入れ替わるとフォーカスが外れるので、描画のあとに戻す
      const focused = document.activeElement
      if (focused && card.contains(focused)) {
        const part = focused.getAttribute('data-part') === 'move' ? 'move' : undefined
        pendingFocus.current = { value: move.value, part, until: Date.now() + REFOCUS_MS }
      }
      setActiveKey(move.value)
      announce(
        tr('kanban.moved', {
          title: cardTitle(card),
          column: columnTitle(column),
          total: others.length + 1,
          pos: at + 1,
        }),
      )
      return true
    },
    [announce],
  )

  const startMove = useCallback(
    (card: HTMLElement) => {
      setMoving(valueOf(card))
      announce(state.current.t('kanban.moveStart', { title: cardTitle(card) }))
    },
    [announce],
  )
  const cancelMove = useCallback(
    (withAnnouncement = true) => {
      if (state.current.moving === undefined) return
      setMoving(undefined)
      if (withAnnouncement) announce(state.current.t('kanban.moveCancel'))
    },
    [announce],
  )

  const toggleMove = useCallback(
    (value: string) => {
      const root = rootRef.current
      const card = root && findCard(root, value)
      if (!card || state.current.readonly || isLocked(card)) return
      if (state.current.moving === value) cancelMove()
      else startMove(card)
    },
    [cancelMove, startMove],
  )

  const moveTo = useCallback(
    (columnValue: string, before: string | undefined) => {
      const root = rootRef.current
      const movingValue = state.current.moving
      setMoving(undefined)
      if (!root || movingValue === undefined) return
      const card = findCard(root, movingValue)
      const column = findColumn(root, columnValue)
      if (!card || !column) return
      const others = cardsOf(column).filter((c) => c !== card)
      const target = before === undefined ? undefined : others.find((c) => valueOf(c) === before)
      commit(card, column, target ? others.indexOf(target) : others.length)
    },
    [commit],
  )

  const handlePointerDown = useKanbanDrag({
    rootRef,
    boardRef,
    readonly,
    onBegin: () => cancelMove(false),
    onDropChange: (next) =>
      setDrop((prev) =>
        prev?.card === next?.card && prev?.column === next?.column && prev?.before === next?.before ? prev : next,
      ),
    onDrop: (card, column, index) => void commit(card, column, index),
    onCancel: () => announce(t('kanban.moveCancel')),
  })

  /** Alt + 矢印: ↑↓ は列の中の並べ替え、←→ は隣の列の同じ位置へ */
  const shift = (card: HTMLElement, dx: number, dy: number) => {
    const root = rootRef.current
    const column = root && columnOfCard(root, card)
    if (!root || !column) return
    const at = cardsOf(column).indexOf(card)
    if (dy) return void commit(card, column, at + dy)
    const columns = columnsOf(root)
    const dest = columns[columns.indexOf(column) + dx]
    if (dest) commit(card, dest, at)
  }

  /** 矢印: ↑↓ は列の中、←→ はカードのある隣の列の、同じ位置に近いカードへフォーカスを移す */
  const focusNeighbor = (card: HTMLElement, dx: number, dy: number) => {
    const root = rootRef.current
    const column = root && columnOfCard(root, card)
    if (!root || !column) return
    const list = cardsOf(column)
    const at = list.indexOf(card)
    if (dy) return list[at + dy]?.focus()
    const columns = columnsOf(root)
    for (let i = columns.indexOf(column) + dx; i >= 0 && i < columns.length; i += dx) {
      const cards = cardsOf(columns[i]!)
      if (cards.length) return cards[Math.min(at, cards.length - 1)]!.focus()
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    const root = rootRef.current
    if (e.defaultPrevented || !root || ime.isComposing(e)) return
    if (e.key === 'Escape') {
      if (drop) return // ドラッグ中の Esc は window 側で受ける
      if (moving !== undefined) {
        e.preventDefault()
        e.stopPropagation()
        cancelMove()
      }
      return
    }
    const card = cardFromTarget(root, e.target)
    if (!card) return
    const arrow = ARROWS[e.key]
    if (arrow && e.altKey && !e.ctrlKey && !e.metaKey) {
      e.preventDefault()
      if (!readonly && !isLocked(card)) shift(card, arrow[0], arrow[1])
      return
    }
    // 以降は、カード自身にフォーカスがあるときだけ（中のリンクや入力欄の操作は邪魔しない）
    if (e.target !== card || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
    if (arrow) {
      e.preventDefault()
      focusNeighbor(card, arrow[0], arrow[1])
    } else if ((e.key === ' ' || e.key === 'Enter') && !readonly && !isLocked(card)) {
      e.preventDefault()
      toggleMove(valueOf(card))
    }
  }

  const handleFocus = (e: FocusEvent<HTMLDivElement>) => {
    onFocus?.(e)
    const root = rootRef.current
    const card = root && cardFromTarget(root, e.target)
    if (card) setActiveKey(valueOf(card))
  }

  const allCards = layout.columns.flatMap((c) => c.cards)
  const active = activeKey !== undefined && allCards.includes(activeKey) ? activeKey : allCards[0]
  const movingValue = moving !== undefined && allCards.includes(moving) ? moving : undefined

  const context = useMemo<KanbanContextValue>(
    () => ({ readonly, active, moving: movingValue, drop, layout, toggleMove, moveTo }),
    [readonly, active, movingValue, drop, layout, toggleMove, moveTo],
  )

  return (
    <div
      role="group"
      aria-label={label}
      {...rest}
      ref={mergedRef}
      data-jimble="kanban"
      data-part="base"
      data-readonly={readonly || undefined}
      className={cx('jimble jb:block', classNames?.base, className)}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      onCompositionStart={(e) => {
        ime.handlers.onCompositionStart()
        onCompositionStart?.(e)
      }}
      onCompositionEnd={(e) => {
        ime.handlers.onCompositionEnd()
        onCompositionEnd?.(e)
      }}
      onPointerDown={(e) => {
        onPointerDown?.(e)
        handlePointerDown(e)
      }}
    >
      <div ref={boardRef} data-part="board" className={cx(BOARD, classNames?.board)}>
        <KanbanContext value={context}>{children}</KanbanContext>
      </div>
      <div role="status" className="jb:sr-only">
        {announcement}
      </div>
    </div>
  )
}
