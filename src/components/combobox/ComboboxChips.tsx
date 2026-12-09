// 選択中の項目（チップ）の一覧。フォーカス・並べ替え（キーボード・ドラッグ・前へ/後ろへボタン）・削除。公開 API ではない。
import {
  useLayoutEffect,
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent,
  type MouseEvent,
  type RefObject,
} from 'react'
import { useTranslate } from '../../i18n'
import { chevronLeft, chevronRight, xMark } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { renderIcon } from '../../internal/render-icon'
import {
  CHIP,
  CHIP_DRAGGABLE,
  CHIP_LABEL,
  CHIP_MOVE,
  CHIP_REMOVE,
  CHIPS,
} from './combobox-classes'
import type { ComboboxItem } from './combobox-types'

export type ChipFocus = { value: string } | { index: number } | 'input'

export interface ComboboxChipsProps {
  chips: readonly ComboboxItem[]
  editable: boolean
  reorderable: boolean
  hintId: string
  /** 外から（入力欄の ←）チップへフォーカスを移すための ref */
  focusRef: RefObject<((target: ChipFocus) => void) | null>
  onRemove: (value: string) => void
  /** 値を to 番目へ動かす。動いたら true */
  onMove: (value: string, to: number) => boolean
  focusInput: () => void
  classNames?: { chips?: string; chip?: string; chipRemove?: string; chipMove?: string }
}

type Drop = { value: string; side: 'before' | 'after' }

/** ボタンを押してもフォーカスを動かさない */
const keepFocus = (event: MouseEvent) => event.preventDefault()

export function ComboboxChips(props: ComboboxChipsProps) {
  const { chips, editable, reorderable, hintId, focusRef, onRemove, onMove, focusInput, classNames } = props
  const t = useTranslate()
  const listRef = useRef<HTMLUListElement>(null)
  const pending = useRef<ChipFocus | null>(null)
  const dragValue = useRef<string | undefined>(undefined)
  const [drop, setDrop] = useState<Drop | undefined>(undefined)
  const values = chips.map((c) => c.value)
  const canReorder = editable && reorderable && chips.length > 1

  const chipEls = () => [...(listRef.current?.querySelectorAll<HTMLElement>('[data-part="chip"]') ?? [])]
  const applyFocus = (target: ChipFocus) => {
    if (target === 'input') return focusInput()
    const els = chipEls()
    if ('value' in target) return els.find((c) => c.dataset.value === target.value)?.focus()
    const index = Math.max(target.index, 0)
    if (index >= els.length) focusInput()
    else els[index]?.focus()
  }
  focusRef.current = applyFocus

  // 値が変わった後（再描画の後）にフォーカスを移す
  useLayoutEffect(() => {
    const target = pending.current
    if (!target) return
    pending.current = null
    applyFocus(target)
  })
  const focusAfterRender = (target: ChipFocus) => {
    pending.current = target
  }

  const move = (value: string, to: number) => {
    if (onMove(value, to)) focusAfterRender({ value })
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLLIElement>, value: string) => {
    if (event.ctrlKey || event.metaKey || event.target !== event.currentTarget) return
    const at = values.indexOf(value)
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowRight': {
        const step = event.key === 'ArrowLeft' ? -1 : 1
        event.preventDefault()
        if (event.altKey) {
          if (reorderable) move(value, at + step)
        } else applyFocus({ index: Math.max(at + step, 0) })
        return
      }
      case 'Home':
      case 'End': {
        event.preventDefault()
        const edge = event.key === 'Home' ? 0 : values.length - 1
        if (event.altKey && reorderable) move(value, edge)
        else applyFocus({ index: edge })
        return
      }
      case 'Delete':
      case 'Backspace':
        event.preventDefault()
        onRemove(value)
        focusAfterRender({ index: Math.min(at, values.length - 1) })
        return
      case 'Escape':
      case 'ArrowDown':
      case 'Enter':
        event.preventDefault()
        focusInput()
        return
    }
  }

  // ---- ドラッグ（マウス）での並べ替え ---------------------------------------------------------
  const dropIndex = (event: DragEvent<HTMLElement>, value: string) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const after = event.clientX > rect.left + rect.width / 2
    const i = values.indexOf(value)
    return after ? i + 1 : i
  }
  const handleDragStart = (event: DragEvent<HTMLLIElement>, value: string) => {
    dragValue.current = value
    event.dataTransfer?.setData('text/plain', value)
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
  }
  const handleDragOver = (event: DragEvent<HTMLLIElement>, value: string) => {
    if (dragValue.current === undefined) return
    event.preventDefault()
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
    const side = dropIndex(event, value) > values.indexOf(value) ? 'after' : 'before'
    if (drop?.value !== value || drop.side !== side) setDrop({ value, side })
  }
  const handleDrop = (event: DragEvent<HTMLLIElement>, target: string) => {
    const value = dragValue.current
    dragValue.current = undefined
    setDrop(undefined)
    if (value === undefined) return
    event.preventDefault()
    const to = dropIndex(event, target)
    // 元の位置より後ろへ動かすときは、取り除いた分だけ詰める
    onMove(value, to > values.indexOf(value) ? to - 1 : to)
  }
  const handleDragEnd = () => {
    dragValue.current = undefined
    setDrop(undefined)
  }

  return (
    <>
      <ul ref={listRef} data-part="chips" className={cx(CHIPS, classNames?.chips)} aria-label={t('combobox.selectedList')}>
        {chips.map((c, i) => (
          <li
            key={c.value}
            data-part="chip"
            data-value={c.value}
            data-drop={drop?.value === c.value ? drop.side : undefined}
            className={cx(CHIP, canReorder && CHIP_DRAGGABLE, classNames?.chip)}
            tabIndex={editable ? -1 : undefined}
            draggable={canReorder || undefined}
            aria-describedby={editable ? hintId : undefined}
            onKeyDown={(e) => handleKeyDown(e, c.value)}
            onDragStart={canReorder ? (e) => handleDragStart(e, c.value) : undefined}
            onDragOver={canReorder ? (e) => handleDragOver(e, c.value) : undefined}
            onDrop={canReorder ? (e) => handleDrop(e, c.value) : undefined}
            onDragEnd={canReorder ? handleDragEnd : undefined}
          >
            <span className={CHIP_LABEL}>{c.label}</span>
            {canReorder ? (
              <>
                <button
                  type="button"
                  tabIndex={-1}
                  data-part="chip-move"
                  className={cx(CHIP_MOVE, classNames?.chipMove)}
                  aria-label={t('combobox.movePrev', { label: c.label })}
                  disabled={i === 0}
                  onMouseDown={keepFocus}
                  onClick={() => move(c.value, i - 1)}
                >
                  {renderIcon(chevronLeft, 'jb:size-3.5')}
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  data-part="chip-move"
                  className={cx(CHIP_MOVE, classNames?.chipMove)}
                  aria-label={t('combobox.moveNext', { label: c.label })}
                  disabled={i === chips.length - 1}
                  onMouseDown={keepFocus}
                  onClick={() => move(c.value, i + 1)}
                >
                  {renderIcon(chevronRight, 'jb:size-3.5')}
                </button>
              </>
            ) : null}
            {editable ? (
              <button
                type="button"
                tabIndex={-1}
                data-part="chip-remove"
                className={cx(CHIP_REMOVE, classNames?.chipRemove)}
                aria-label={t('combobox.remove', { label: c.label })}
                onMouseDown={keepFocus}
                onClick={() => {
                  onRemove(c.value)
                  focusInput()
                }}
              >
                {renderIcon(xMark, 'jb:size-3.5')}
              </button>
            ) : null}
          </li>
        ))}
      </ul>
      <span id={hintId} className="jb:sr-only">
        {reorderable ? t('combobox.reorderHint') : t('combobox.chipHint')}
      </span>
    </>
  )
}
