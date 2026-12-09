import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type DragEvent,
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react'
import { useTranslate } from '../../i18n'
import { cx } from '../../internal/cx'
import { useFieldControl } from '../../internal/field-context'
import { useFormReset, useMergedRef } from '../../internal/form-helpers'
import { useIme } from '../../internal/ime'
import { useControllableState } from '../../internal/use-controllable'
import type { TextControlSize } from '../input/text-control'
import { BASE, LAYOUT, ROOT } from './dual-listbox-classes'
import { DualListboxControls } from './DualListboxControls'
import {
  moveTo,
  rangeOf,
  rowsOf,
  shiftValues,
  uniqueItems,
  type DualListboxItem,
  type MatchMode,
  type Side,
} from './dual-listbox-model'
import { DualListboxPanel, type DualListboxPart } from './DualListboxPanel'

export type { DualListboxItem, DualListboxPart }
export type DualListboxMatch = MatchMode
export type DualListboxSize = TextControlSize

type NativeDivProps = Omit<ComponentPropsWithRef<'div'>, 'defaultValue' | 'onChange' | 'children' | 'role'>

export interface DualListboxProps extends NativeDivProps {
  /** 項目（元の jimble-option / items） */
  options?: readonly DualListboxItem[]
  /** 選択済みの値（制御）。追加した順 */
  value?: readonly string[]
  /** 最初の選択済みの値（非制御）。フォームの reset でもこの値に戻る */
  defaultValue?: readonly string[]
  /** 選択済みの値が変わったとき（移す・並べ替え。新しい配列） */
  onValueChange?: (values: string[]) => void
  /** 右の一覧を並べ替えたとき（元の jimble-reorder）。新しい順の値 */
  onReorder?: (values: string[]) => void
  /** 送信するときの名前。選択済みの値を 1 件ずつ同じ名前で送る */
  name?: string
  /** 属するフォームの id（ネイティブの form 属性） */
  form?: string
  /** 必須（1 件以上）。Field の中では Field の required も効く */
  required?: boolean
  /** 無効 */
  disabled?: boolean
  /** エラー表示にする（Field の中では自動） */
  invalid?: boolean
  /** 絞り込み欄の高さ。既定は md */
  size?: DualListboxSize
  /** 左の見出し。既定は辞書の transfer.available（「未選択項目」） */
  availableLabel?: string
  /** 右の見出し。既定は辞書の transfer.selected（「選択済み項目」） */
  selectedLabel?: string
  /** 「すべて追加」「すべて削除」のボタンを出す */
  moveAll?: boolean
  /** 選べる数の上限 */
  maxItems?: number
  /** 絞り込みの一致のさせ方。既定は contains（含む） */
  match?: DualListboxMatch
  /** 右の一覧の並べ替えを許可する（Alt+↑↓、「上へ」「下へ」、ドラッグ）。右の一覧はグループでまとめず、選んだ順に並ぶ */
  reorderable?: boolean
  /** グループ名も絞り込みの対象にする */
  searchGroup?: boolean
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<DualListboxPart, string>>
}

type PerSide<T> = Record<Side, T>
const NO_VALUES: readonly string[] = []
const NO_ITEMS: readonly DualListboxItem[] = []
const ANNOUNCE_MS = 3000
const OPTION_SELECTOR = '[role="option"]'

/**
 * 左右に分かれた選択（デュアルリストボックス・トランスファーリスト）。左に未選択、右に選択済みの項目を並べ、
 * 「追加」「削除」で移す。項目は `options` で渡す。
 *
 * - 各リストは複数選択のリストボックス。行のクリックで選び（もう一度で解除。Shift でまとめて）、行の右の ＋ / − や
 *   ダブルクリックで 1 件だけ移す。
 * - キーボード: ↑ ↓ Home End で移動（Shift で選択を広げる）、Space で選ぶ、Ctrl+A ですべて選ぶ、Enter で移す
 *   （選んだ項目。無ければフォーカス中の 1 件）。
 * - 左右それぞれに絞り込み欄がある（読み・全角半角・ひらがな/カタカナの違いを無視）。
 * - 選択済みは追加した順に並ぶ。`maxItems` で上限、`reorderable` で並べ替え、`group` で見出し付きにまとめる。
 * - フォームには、`name` の hidden input を値ごとに 1 つずつ出して参加する。`required` は 1 件以上。
 *
 * @cssprop [--jimble-dual-listbox-height=16rem] - リストの高さ
 * @cssprop [--jimble-input-width] - 全体の幅（既定 auto）
 * @cssprop [--jimble-input-radius] - 絞り込み欄の角丸
 */
export function DualListbox(props: DualListboxProps) {
  const {
    options = NO_ITEMS,
    value: valueProp,
    defaultValue = NO_VALUES,
    onValueChange,
    onReorder,
    name,
    form,
    required,
    disabled = false,
    invalid: invalidProp,
    size = 'md',
    availableLabel,
    selectedLabel,
    moveAll = false,
    maxItems,
    match = 'contains',
    reorderable = false,
    searchGroup = false,
    classNames,
    className,
    id: idProp,
    ref,
    onBlur,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    ...rest
  } = props
  const t = useTranslate()
  const ime = useIme()
  const uid = useId()
  const fieldCtl = useFieldControl({ id: idProp, required, describedBy: ariaDescribedby, invalid: invalidProp })
  const [rawValues, setRawValues] = useControllableState<readonly string[]>(
    valueProp,
    defaultValue,
    onValueChange as ((next: readonly string[]) => void) | undefined,
  )
  const values = [...new Set(rawValues)]
  const valuesKey = values.join('\0')
  const items = uniqueItems(options)

  const [picked, setPicked] = useState<PerSide<string[]>>({ available: [], selected: [] })
  const [query, setQuery] = useState<PerSide<string>>({ available: '', selected: '' })
  const [active, setActive] = useState<PerSide<string | undefined>>({ available: undefined, selected: undefined })
  const [drop, setDrop] = useState<{ value: string; after: boolean } | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const anchor = useRef<PerSide<string | undefined>>({ available: undefined, selected: undefined })
  const pendingFocus = useRef<Side | null>(null)
  const dragValue = useRef<string | undefined>(undefined)
  const announceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const carrierRef = useRef<HTMLSelectElement | null>(null)
  const mergedRef = useMergedRef(rootRef, ref)

  const grouped = (side: Side) => side === 'available' || !reorderable
  const rows = (side: Side, q = query[side]) =>
    rowsOf(side, { items, values, query: q, match, searchGroup, grouped: grouped(side) })
  const enabledValues = (side: Side) => rows(side).filter((i) => !i.disabled).map((i) => i.value)
  // 存在しなくなった・見えなくなった項目は、選択に数えない
  const pickedOf = (side: Side) => {
    const known = new Set(enabledValues(side))
    return picked[side].filter((v) => known.has(v))
  }
  const room = maxItems == null ? Infinity : Math.max(maxItems - values.length, 0)
  const canReorder = reorderable && !disabled && !query.selected.trim()
  const labelOf = (v: string) => items.find((i) => i.value === v)?.label ?? v

  const setSide = <T,>(setter: (fn: (prev: PerSide<T>) => PerSide<T>) => void, side: Side, next: T) =>
    setter((prev) => ({ ...prev, [side]: next }))

  // ---- 読み上げ ---------------------------------------------------------------------------------
  const announce = (text: string) => {
    setAnnouncement(text)
    clearTimeout(announceTimer.current)
    announceTimer.current = setTimeout(() => setAnnouncement(''), ANNOUNCE_MS)
  }
  useEffect(() => () => clearTimeout(announceTimer.current), [])

  // ---- フォーカス -------------------------------------------------------------------------------
  const optionsIn = (side: Side) => [
    ...(rootRef.current?.querySelectorAll<HTMLElement>(`[data-side="${side}"] ${OPTION_SELECTOR}`) ?? []),
  ]
  const focusRow = (side: Side, value: string) => optionsIn(side).find((r) => r.dataset.value === value)?.focus()
  const focusList = (side: Side) => {
    const list = optionsIn(side)
    const target = list.find((r) => r.tabIndex === 0) ?? list[0]
    if (target) target.focus()
    else rootRef.current?.querySelector<HTMLInputElement>(`[data-side="${side}"] input`)?.focus()
  }
  // 移したあとは、ボタンが無効になってフォーカスが消えないよう、元のリストへ戻す（描画の後）
  useEffect(() => {
    const side = pendingFocus.current
    if (!side) return
    pendingFocus.current = null
    focusList(side)
  })

  // ---- 移す -------------------------------------------------------------------------------------
  /** 値を移す。side は「移す元」 */
  const move = (side: Side, list: readonly string[]) => {
    if (disabled) return
    const movableRows = enabledValues(side)
    const movable = new Set(movableRows)
    const filtered = list.filter((v) => movable.has(v))
    const moving = side === 'available' ? filtered.slice(0, room) : filtered
    if (!moving.length) {
      if (side === 'available' && list.length && room === 0) announce(t('combobox.maxReached', { max: maxItems ?? 0 }))
      return
    }
    const movingSet = new Set(moving)
    const firstIndex = movableRows.indexOf(moving[0] ?? '')
    const remaining = movableRows.filter((v) => !movingSet.has(v))
    const nextActive = remaining[Math.min(firstIndex, remaining.length - 1)]
    setRawValues(side === 'available' ? [...values, ...moving] : values.filter((v) => !movingSet.has(v)))
    setSide(setPicked, side, picked[side].filter((v) => !movingSet.has(v)))
    setSide(setActive, side, nextActive)
    anchor.current = { ...anchor.current, [side]: undefined }
    announce(t(side === 'available' ? 'transfer.added' : 'transfer.removed', { count: moving.length }))
    pendingFocus.current = side
  }
  const moveSelected = (side: Side) => move(side, pickedOf(side))
  const moveEverything = (side: Side) => move(side, enabledValues(side))

  // ---- 並べ替え（右の一覧） ------------------------------------------------------------------------
  const afterReorder = (next: string[], focusValue: string) => {
    setRawValues(next)
    onReorder?.(next)
    setSide(setActive, 'selected', focusValue)
    announce(
      t('combobox.moved', { label: labelOf(focusValue), pos: next.indexOf(focusValue) + 1, total: next.length }),
    )
    pendingFocus.current = 'selected'
  }
  const reorderByStep = (list: readonly string[], dir: -1 | 1, focusValue: string) => {
    if (!canReorder || !list.length) return
    const next = shiftValues(values, list, dir)
    if (next) afterReorder(next, focusValue)
  }
  const canShift = (dir: -1 | 1) => canReorder && shiftValues(values, pickedOf('selected'), dir) !== null
  /** ボタンで動かしたあとにフォーカスする項目（動かす向きの先頭） */
  const firstPicked = (dir: -1 | 1) => {
    const list = values.filter((v) => picked.selected.includes(v))
    return (dir < 0 ? list[0] : list[list.length - 1]) ?? ''
  }

  // ドラッグ（マウス）での並べ替え。キーボードは Alt+↑↓、ポインター 1 本での代わりは「上へ」「下へ」ボタン
  const dropAfter = (event: DragEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    return event.clientY > rect.top + rect.height / 2
  }
  const onDragStart = (event: DragEvent<HTMLDivElement>, value: string) => {
    if (!canReorder) return event.preventDefault()
    dragValue.current = value
    event.dataTransfer?.setData('text/plain', value)
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
  }
  const onDragOver = (event: DragEvent<HTMLDivElement>, value: string) => {
    if (dragValue.current === undefined) return
    event.preventDefault()
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
    const after = dropAfter(event)
    if (drop?.value !== value || drop.after !== after) setDrop({ value, after })
  }
  const onDrop = (event: DragEvent<HTMLDivElement>, target: string) => {
    const value = dragValue.current
    dragValue.current = undefined
    setDrop(null)
    if (value === undefined) return
    event.preventDefault()
    if (!canReorder) return
    const next = moveTo(values, value, target, dropAfter(event))
    if (next) afterReorder(next, value)
  }
  const onDragEnd = () => {
    dragValue.current = undefined
    setDrop(null)
  }

  // ---- 選ぶ -------------------------------------------------------------------------------------
  const toggle = (side: Side, value: string) => {
    const list = pickedOf(side)
    setSide(setPicked, side, list.includes(value) ? list.filter((v) => v !== value) : [...list, value])
  }
  /** anchor から value までを、選択に足す（Shift） */
  const selectRange = (side: Side, from: string, to: string) =>
    setSide(setPicked, side, [...new Set([...pickedOf(side), ...rangeOf(enabledValues(side), from, to)])])

  const onRowClick = (side: Side, item: DualListboxItem, event: MouseEvent<HTMLDivElement>) => {
    if (disabled || item.disabled) return
    setSide(setActive, side, item.value)
    if (event.shiftKey) selectRange(side, anchor.current[side] ?? item.value, item.value)
    else {
      toggle(side, item.value)
      anchor.current = { ...anchor.current, [side]: item.value }
    }
  }
  const onRowDoubleClick = (side: Side, item: DualListboxItem) => {
    if (!item.disabled) move(side, [item.value])
  }

  const onListKeyDown = (side: Side, event: KeyboardEvent<HTMLDivElement>) => {
    const current = (event.target as HTMLElement).closest<HTMLElement>(OPTION_SELECTOR)?.dataset.value
    if (event.altKey && side === 'selected' && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
      if (current && reorderable) {
        event.preventDefault()
        const list = pickedOf('selected')
        reorderByStep(list.includes(current) && list.length > 1 ? list : [current], event.key === 'ArrowUp' ? -1 : 1, current)
      }
      return
    }
    if (event.altKey || event.metaKey || disabled) return
    const list = enabledValues(side)
    if (!list.length) return
    const at = current ? list.indexOf(current) : -1
    const goto = (index: number) => {
      const target = list[Math.min(Math.max(index, 0), list.length - 1)] ?? ''
      event.preventDefault()
      if (event.shiftKey) {
        const from = anchor.current[side] ?? current ?? target
        anchor.current = { ...anchor.current, [side]: from }
        selectRange(side, from, target)
      }
      setSide(setActive, side, target)
      focusRow(side, target)
    }
    switch (event.key) {
      case 'ArrowDown':
        return goto(at + 1)
      case 'ArrowUp':
        return goto(at - 1)
      case 'Home':
        return goto(0)
      case 'End':
        return goto(list.length - 1)
      case ' ':
        if (!current) return
        event.preventDefault()
        toggle(side, current)
        anchor.current = { ...anchor.current, [side]: current }
        return
      case 'a':
      case 'A':
        if (!event.ctrlKey) return
        event.preventDefault()
        setSide(setPicked, side, list)
        return
      case 'Enter': {
        if (ime.isComposing(event)) return
        event.preventDefault()
        const chosen = pickedOf(side)
        move(side, chosen.length ? chosen : current ? [current] : [])
        return
      }
    }
  }

  const onSearch = (side: Side, event: ChangeEvent<HTMLInputElement>) => {
    const q = event.currentTarget.value
    setSide(setQuery, side, q)
    // 見えなくなった項目は、選択から外す（見えていないものを移してしまわないため）
    const visible = new Set(rows(side, q).map((i) => i.value))
    setSide(setPicked, side, picked[side].filter((v) => visible.has(v)))
  }
  const onSearchKeyDown = (side: Side, event: KeyboardEvent<HTMLInputElement>) => {
    if (ime.isComposing(event)) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      focusList(side)
    } else if (event.key === 'Enter') event.preventDefault()
  }

  // ---- フォーム（検証用の select・reset） -----------------------------------------------------------
  const carrierValue = values.length ? 'set' : ''
  useLayoutEffect(() => {
    const carrier = carrierRef.current
    if (carrier && carrier.value !== carrierValue) carrier.value = carrierValue
  })
  const { onValueChange: reportValue, touch } = fieldCtl
  useEffect(() => {
    const carrier = carrierRef.current
    if (carrier) reportValue(carrier, valuesKey ? valuesKey.split('\0') : [])
  }, [valuesKey, reportValue])
  useFormReset(
    carrierRef,
    (el) => el.form,
    valueProp !== undefined
      ? undefined
      : () => {
          setRawValues([...defaultValue])
          setPicked({ available: [], selected: [] })
        },
  )
  const handleRootBlur = (event: FocusEvent<HTMLDivElement>) => {
    onBlur?.(event)
    if (rootRef.current?.contains(event.relatedTarget as Node | null)) return
    const carrier = carrierRef.current
    if (carrier) touch(carrier, values)
  }
  const handleInvalid = (event: FormEvent<HTMLSelectElement>) => {
    // ブラウザ標準の吹き出しの代わりに、Field のエラーとして表示する
    if (fieldCtl.field) event.preventDefault()
    touch(event.currentTarget, values)
  }

  // ---- 描画 -------------------------------------------------------------------------------------
  const labels: PerSide<string> = {
    available: availableLabel || t('transfer.available'),
    selected: selectedLabel || t('transfer.selected'),
  }
  const target = labels.selected
  const hintId = `${uid}-hint`
  const isRequired = fieldCtl.controlProps.required ?? false
  const labelledBy = ariaLabelledby ?? (ariaLabel ? undefined : fieldCtl.field?.labelId)
  const pickedAvailable = pickedOf('available')
  const pickedSelected = pickedOf('selected')

  const renderPanel = (side: Side) => {
    const sideRows = rows(side)
    const firstEnabled = sideRows.find((r) => !r.disabled)?.value
    const activeValue = sideRows.some((r) => r.value === active[side] && !r.disabled) ? active[side] : firstEnabled
    return (
      <DualListboxPanel
        side={side}
        idPrefix={uid}
        label={labels[side]}
        rows={sideRows}
        picked={new Set(side === 'available' ? pickedAvailable : pickedSelected)}
        activeValue={activeValue}
        query={query[side]}
        total={side === 'available' ? items.filter((i) => !values.includes(i.value)).length : values.length}
        disabled={disabled}
        grouped={grouped(side)}
        draggable={side === 'selected' && canReorder}
        showGroupTag={side === 'selected' && reorderable}
        drop={side === 'selected' ? drop : null}
        hintId={side === 'selected' && reorderable ? hintId : undefined}
        size={size}
        searchPlaceholder={t('transfer.search')}
        searchLabel={t('transfer.searchLabel', { label: labels[side] })}
        emptyText={t('transfer.empty')}
        noMatchText={t('transfer.noMatch')}
        classNames={classNames}
        onSearch={onSearch}
        onSearchKeyDown={onSearchKeyDown}
        onListKeyDown={onListKeyDown}
        onRowClick={onRowClick}
        onRowDoubleClick={onRowDoubleClick}
        onMoveOne={(s, v) => move(s, [v])}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onDragEnd={onDragEnd}
      />
    )
  }

  return (
    <div
      {...rest}
      ref={mergedRef}
      id={fieldCtl.id}
      role="group"
      data-jimble="dual-listbox"
      data-part="base"
      data-disabled={disabled || undefined}
      data-invalid={fieldCtl.invalid || undefined}
      aria-label={labelledBy ? undefined : ariaLabel}
      aria-labelledby={labelledBy}
      aria-invalid={fieldCtl.controlProps['aria-invalid']}
      aria-describedby={fieldCtl.controlProps['aria-describedby']}
      className={cx(ROOT, BASE, classNames?.base, className)}
      onBlur={handleRootBlur}
      {...ime.handlers}
    >
      <div className={LAYOUT}>
        {renderPanel('available')}
        <DualListboxControls
          target={target}
          moveAll={moveAll}
          reorderable={reorderable}
          classNames={classNames}
          canAddAll={!disabled && enabledValues('available').length > 0 && room > 0}
          canAdd={!disabled && pickedAvailable.length > 0 && room > 0}
          canRemove={!disabled && pickedSelected.length > 0}
          canRemoveAll={!disabled && values.length > 0}
          canMoveUp={canShift(-1)}
          canMoveDown={canShift(1)}
          onAddAll={() => moveEverything('available')}
          onAdd={() => moveSelected('available')}
          onRemove={() => moveSelected('selected')}
          onRemoveAll={() => moveEverything('selected')}
          onMoveUp={() => reorderByStep(pickedSelected, -1, firstPicked(-1))}
          onMoveDown={() => reorderByStep(pickedSelected, 1, firstPicked(1))}
        />
        {renderPanel('selected')}
      </div>
      {reorderable ? (
        <span id={hintId} className="jb:sr-only">
          {t('transfer.reorderHint')}
        </span>
      ) : null}
      <div role="status" className="jb:sr-only">
        {announcement}
      </div>
      {name
        ? values.map((v) => <input key={v} type="hidden" name={name} value={v} form={form} disabled={disabled} />)
        : null}
      <select
        ref={carrierRef}
        tabIndex={-1}
        aria-hidden="true"
        className="jb:sr-only"
        form={form}
        disabled={disabled}
        required={isRequired || undefined}
        defaultValue=""
        onInvalid={handleInvalid}
      >
        <option value="" />
        <option value="set">set</option>
      </select>
    </div>
  )
}
