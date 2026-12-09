import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react'
import { useTranslate } from '../../i18n'
import { chevronDown, xMark } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { warn } from '../../internal/env'
import { useFieldControl } from '../../internal/field-context'
import { useIme } from '../../internal/ime'
import { useMergedRef } from '../../internal/form-helpers'
import { renderIcon } from '../../internal/render-icon'
import { useControllableState } from '../../internal/use-controllable'
import { AFFIX, textWrapClasses } from '../input/text-control'
import { ICON_BUTTON, INPUT, INPUT_MULTI, ROOT_MULTI, ROOT_SINGLE } from './combobox-classes'
import type { ComboboxProps } from './combobox-props'
import { buildRows, dedupe, isRowDisabled, type ComboboxItem, type Row } from './combobox-types'
import { ComboboxChips, type ChipFocus } from './ComboboxChips'
import { collectItems } from './ComboboxOption'
import { ComboboxPopup } from './ComboboxPopup'
import { isPopoverOpen, sameList, toAnchorName, toList, useIdMap } from './combobox-utils'
import { useComboboxForm } from './use-combobox-form'
import { useComboboxLoad } from './use-combobox-load'

const ANNOUNCE_MS = 2000
const EMPTY_LIST: readonly ComboboxItem[] = []

/**
 * 絞り込みできるセレクト（WAI-ARIA の combobox・list autocomplete パターン）。文字を入力すると候補が絞られ、
 * 選択肢から選ぶ。フォーカスは入力欄に残し、`aria-activedescendant` で候補を指す。
 * 選択肢は `ComboboxOption`（keywords・group 付き）か Select の `Option`、または `items` で渡す。
 *
 * - 一致は、全角・半角、大文字・小文字、ひらがな・カタカナ、空白を区別しない。`keywords` に読み
 *   （`とうきょう tokyo`）を書くと、それでも一致する。独自の絞り込みは `filter`。
 * - `load` に関数を渡すと、入力した文字からその関数で候補を取得して表示する（サーバーへの問い合わせも同じ）。
 *   入力が止まってから呼ばれ（`loadDelay`）、古い検索は `signal` で中止される。取得中・失敗も表示される。
 * - `multiple` で複数選択（チップで表示。値は配列。同じ `name` で複数の値を送信する）。
 * - `maxItems` で選べる数の上限、`reorderable` でチップの並べ替え。
 * - `group` で候補を見出し付きにまとめる。`searchGroup` でグループ名でも絞り込める。
 * - `creatable` で、一覧にない文字を項目として追加できる。`create` で項目の作り方（サーバーへの登録など）を決める。
 * - 既定（単一選択・`creatable` なし）では、自由入力は値にならない。選択肢に無い文字のまま離れると、選択中の表示に戻る。
 *
 * `className`・`style` は枠（root）に、ほかの props（`ref` を含む）は内部の `<input role="combobox">` に渡る。
 * 状態は root の data 属性で選べる: `data-open` / `data-disabled` / `data-readonly` / `data-invalid`。
 *
 * @cssprop [--jimble-icon-button-hover-bg] / [--jimble-icon-button-hover-fg] - 消去・開閉・チップの × などの hover の色
 * @cssprop [--jimble-combobox-radius] - 候補の面の角丸
 * @cssprop [--jimble-input-radius] / [--jimble-input-height] / [--jimble-input-width] / [--jimble-input-ring] - 入力欄
 */
export function Combobox(props: ComboboxProps) {
  const {
    multiple: multipleProp,
    value: valueProp,
    defaultValue: defaultValueProp,
    onValueChange,
    name,
    form,
    placeholder,
    disabled = false,
    readOnly = false,
    required,
    invalid: invalidProp,
    size = 'md',
    clearable = false,
    creatable = false,
    match = 'contains',
    searchGroup = false,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    loadDelay = 250,
    loadMinLength = 0,
    maxItems,
    reorderable = false,
    items = EMPTY_LIST,
    filter,
    load,
    create,
    onSearch,
    onCreate,
    onLoadError,
    onReorder,
    classNames,
    className,
    style,
    children,
    id: idProp,
    ref,
    onKeyDown,
    onBlur,
    onCompositionStart,
    onCompositionEnd,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    ...rest
  } = props
  const multiple = multipleProp === true
  const t = useTranslate()
  const ime = useIme()
  const fieldCtl = useFieldControl({ id: idProp, required, describedBy: ariaDescribedby, invalid: invalidProp })
  const { field } = fieldCtl
  const uid = useId()
  const listId = `${uid}-listbox`
  const hintId = `${uid}-chip-hint`
  const optionId = useIdMap(`${uid}-option`)
  const groupId = useIdMap(`${uid}-group`)

  // ---- 値 -------------------------------------------------------------------------------------
  const defaultList = toList(defaultValueProp, multiple) ?? []
  const defaultRef = useRef(defaultList)
  defaultRef.current = defaultList
  const emit = useCallback(
    (next: string[]) => {
      if (!onValueChange) return
      if (multiple) (onValueChange as (v: string[]) => void)(next)
      else (onValueChange as (v: string) => void)(next[0] ?? '')
    },
    [multiple, onValueChange],
  )
  const [rawValues, setRawValues] = useControllableState<string[]>(toList(valueProp, multiple), defaultList, emit)
  const values = multiple ? rawValues : rawValues.slice(0, 1)
  const valuesKey = values.join('\u0001')
  const valuesRef = useRef(values)
  valuesRef.current = values

  const commit = useCallback(
    (next: string[]) => {
      if (sameList(next, valuesRef.current)) return
      valuesRef.current = next
      setRawValues(next)
    },
    [setRawValues],
  )

  // ---- 状態 -----------------------------------------------------------------------------------
  const [open, setOpenState] = useControllableState(openProp, defaultOpen, onOpenChange)
  const editable = !disabled && !readOnly
  const shownOpen = open && editable
  const openRef = useRef(shownOpen)
  openRef.current = shownOpen
  const [typing, setTyping] = useState(false)
  const [text, setText] = useState('')
  const [activeKey, setActiveKey] = useState<string | undefined>(undefined)
  const [created, setCreated] = useState<ComboboxItem[]>([])
  const [announcement, setAnnouncement] = useState('')
  const [settled, setSettled] = useState(0)
  const announceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  // 値が変わったら（外からの変更も）入力途中の文字を捨て、選択中の表示に戻す
  const [prevKey, setPrevKey] = useState(valuesKey)
  if (prevKey !== valuesKey) {
    setPrevKey(valuesKey)
    setTyping(false)
  }

  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  const chipFocus = useRef<((target: ChipFocus) => void) | null>(null)
  const mergedRef = useMergedRef(inputRef, ref)

  const loader = useComboboxLoad({
    load,
    delay: loadDelay,
    minLength: loadMinLength,
    onError: onLoadError,
    onSettled: () => setSettled((n) => n + 1),
  })

  // ---- 項目と行 -------------------------------------------------------------------------------
  const fromChildren = useMemo(() => collectItems(children), [children])
  const local = useMemo(() => dedupe([...fromChildren, ...items, ...created]), [fromChildren, items, created])
  const labels = useRef(new Map<string, string>())
  for (const i of [...local, ...loader.loaded]) labels.current.set(i.value, i.label)
  const labelOf = (value: string): string | undefined =>
    labels.current.get(value) ?? (load || creatable ? value : undefined)

  const inputText = typing ? text : multiple || !values[0] ? '' : (labelOf(values[0]) ?? '')
  const rowsFor = (query: string, isTyping: boolean): Row[] =>
    buildRows({
      local,
      loaded: loader.loaded,
      hasLoad: !!load,
      text: query,
      typing: isTyping,
      filter,
      match,
      searchGroup,
      creatable,
    })
  const rows = rowsFor(inputText, typing)
  const atMax = multiple && maxItems != null && values.length >= maxItems
  const rowDisabled = (r: Row) => isRowDisabled(r, valuesRef.current, atMax)
  const firstEnabled = (list: readonly Row[]) => list.find((r) => !rowDisabled(r))?.key
  const active = rows.find((r) => r.key === activeKey)

  // ---- 読み上げ -------------------------------------------------------------------------------
  const announce = useCallback((message: string) => {
    setAnnouncement(message)
    clearTimeout(announceTimer.current)
    announceTimer.current = setTimeout(() => setAnnouncement(''), ANNOUNCE_MS)
  }, [])
  useEffect(() => () => clearTimeout(announceTimer.current), [])

  // ---- 開閉 -----------------------------------------------------------------------------------
  const changeOpen = (next: boolean) => {
    if (openRef.current === next) return
    openRef.current = next
    setOpenState(next)
  }
  const openList = () => {
    if (editable) changeOpen(true)
  }
  /** 閉じて、入力欄の文字を選択中の表示に戻す */
  const close = () => {
    setTyping(false)
    setActiveKey(undefined)
    loader.cancel()
    const popup = popupRef.current
    if (popup && isPopoverOpen(popup)) popup.hidePopover()
    changeOpen(false)
  }

  useLayoutEffect(() => {
    const popup = popupRef.current
    if (!popup) return
    const shown = isPopoverOpen(popup)
    if (shownOpen && !shown) popup.showPopover()
    else if (!shownOpen && shown) popup.hidePopover()
  }, [shownOpen])

  useEffect(() => {
    if (!editable && open) setOpenState(false)
  }, [editable, open, setOpenState])

  // load の取得が終わったら、先頭の選べる候補を active にする
  useEffect(() => {
    if (settled > 0) setActiveKey(firstEnabled(rows))
    // 取得の完了のときだけ
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settled])

  useEffect(() => {
    if (!shownOpen || !activeKey) return
    document.getElementById(optionId(activeKey))?.scrollIntoView?.({ block: 'nearest' })
  }, [shownOpen, activeKey, optionId])

  // ---- 操作 -----------------------------------------------------------------------------------
  const loadOnOpen = () => {
    if (load && loader.loadedQuery !== '') loader.schedule('', true)
  }

  const move = (step: 1 | -1, edge: 'first' | 'last') => {
    const wasOpen = openRef.current
    let list = rows
    if (!wasOpen) {
      setTyping(false)
      openList()
      loadOnOpen()
      list = rowsFor(inputText, false)
    }
    const enabled = list.filter((r) => !rowDisabled(r))
    if (!enabled.length) return
    if (!wasOpen) {
      const sel = enabled.find((r) => valuesRef.current.includes(r.key))
      setActiveKey((sel ?? (edge === 'last' ? enabled[enabled.length - 1] : enabled[0]))?.key)
      return
    }
    const at = activeKey ? enabled.findIndex((r) => r.key === activeKey) : -1
    const next = at === -1 ? (step === 1 ? 0 : enabled.length - 1) : at + step
    setActiveKey(enabled[Math.min(Math.max(next, 0), enabled.length - 1)]?.key)
  }

  const remove = (value: string) => {
    const label = labelOf(value) ?? value
    commit(valuesRef.current.filter((v) => v !== value))
    announce(t('combobox.unpicked', { label }))
  }

  const moveValue = (value: string, toIndex: number): boolean => {
    const current = valuesRef.current
    const from = current.indexOf(value)
    const to = Math.min(Math.max(toIndex, 0), current.length - 1)
    if (from < 0 || from === to) return false
    const rest = current.filter((v) => v !== value)
    const next = [...rest.slice(0, to), value, ...rest.slice(to)]
    commit(next)
    announce(t('combobox.moved', { label: labelOf(value) ?? value, pos: to + 1, total: next.length }))
    onReorder?.(next)
    return true
  }

  const makeItem = async (row: Row): Promise<ComboboxItem | null> => {
    if (!row.create) return row.item
    try {
      const made = create ? await create(row.item.label) : row.item
      if (!made) return null
      setCreated((prev) => (prev.some((c) => c.value === made.value) ? prev : [...prev, made]))
      onCreate?.(made)
      announce(t('combobox.created', { label: made.label }))
      return made
    } catch (error: unknown) {
      warn('Combobox', `create が失敗しました: ${error instanceof Error ? error.message : String(error)}`)
      return null
    }
  }

  const pick = async (row: Row) => {
    if (row.item.disabled) return
    if (rowDisabled(row)) {
      announce(t('combobox.maxReached', { max: maxItems ?? 0 }))
      return
    }
    const item = await makeItem(row)
    if (!item) return
    labels.current.set(item.value, item.label)
    if (!multiple) {
      commit([item.value])
      close()
      return
    }
    const current = valuesRef.current
    const has = current.includes(item.value)
    commit(has ? current.filter((v) => v !== item.value) : [...current, item.value])
    // 選び続けられるよう開いたままにする。入力した文字は消す
    setTyping(false)
    setActiveKey(row.create ? item.value : row.key)
    if (!row.create) announce(t(has ? 'combobox.unpicked' : 'combobox.picked', { label: item.label }))
    if (load) loader.schedule('', true)
  }

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.currentTarget.value
    setText(next)
    setTyping(true)
    setAnnouncement('')
    openList()
    if (load) {
      setActiveKey(undefined)
      loader.schedule(next)
    } else setActiveKey(firstEnabled(rowsFor(next, true)))
    onSearch?.(next)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    if (ime.isComposing(event)) {
      // 変換確定の Enter で、フォームの暗黙の送信をしない
      if (event.key === 'Enter') event.preventDefault()
      return
    }
    if (event.ctrlKey || event.metaKey) return
    const empty = event.currentTarget.value === ''
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        move(1, 'first')
        return
      case 'ArrowUp':
        event.preventDefault()
        move(-1, 'last')
        return
      case 'Enter':
        // 開いている間は送信せずに選ぶ。閉じているときはネイティブの暗黙の送信に任せる
        if (openRef.current) {
          event.preventDefault()
          if (active) void pick(active)
        }
        return
      case 'Escape':
        if (openRef.current) {
          event.preventDefault()
          close()
        }
        return
      case 'ArrowLeft':
        // 入力が空のとき、最後のチップへ移る（並べ替え・削除のため）
        if (multiple && values.length && empty && !event.altKey && editable) {
          event.preventDefault()
          chipFocus.current?.({ index: values.length - 1 })
        }
        return
      case 'Backspace':
        // 入力が空のとき、最後のチップを削除する
        if (multiple && empty && values.length && editable) {
          event.preventDefault()
          remove(values[values.length - 1]!)
        }
        return
    }
  }

  const handleInputBlur = (event: FocusEvent<HTMLInputElement>) => {
    close()
    onBlur?.(event)
  }

  const handleClear = () => {
    commit([])
    close()
    inputRef.current?.focus()
  }

  const handleToggle = () => {
    if (!editable) return
    inputRef.current?.focus()
    if (openRef.current) close()
    else move(1, 'first')
  }

  /** ボタンを押してもフォーカスを入力欄から動かさない */
  const keepFocus = (event: MouseEvent) => event.preventDefault()

  // ---- フォーム（検証用の select の同期・Field への報告・reset・触れた） --------------------------
  const { carrierRef, handleRootBlur, first } = useComboboxForm({
    values,
    multiple,
    form,
    rootRef,
    reportValue: fieldCtl.onValueChange,
    touch: fieldCtl.touch,
    onReset: () => {
      commit(defaultRef.current)
      setTyping(false)
    },
  })

  // ---- 描画 -----------------------------------------------------------------------------------
  const invalid = fieldCtl.invalid
  const isRequired = fieldCtl.controlProps.required ?? false
  const chips = multiple
    ? values.flatMap((v) => {
        const label = labelOf(v)
        return label === undefined ? [] : [{ value: v, label }]
      })
    : []
  const empty = rows.length === 0
  const emptyText = loader.loading
    ? t('combobox.loading')
    : loader.loadError
      ? t('combobox.loadError')
      : load && inputText.trim().length < loadMinLength
        ? t('combobox.typeToSearch', { min: loadMinLength })
        : t('combobox.noResults')
  const status =
    announcement ||
    (shownOpen && (typing || loader.loading || loader.loadError)
      ? empty
        ? emptyText
        : t('combobox.results', { count: rows.length })
      : '')
  const labelId = field?.labelId
  const labelledBy = ariaLabelledby ?? (labelId && ariaLabel ? `${labelId} ${fieldCtl.id}` : undefined)
  const listLabel = field?.label || ariaLabel || placeholder || undefined
  const rootStyle = { ...style, '--_anchor': toAnchorName(uid) } as CSSProperties

  return (
    <div
      ref={rootRef}
      data-jimble="combobox"
      data-part="base"
      data-open={shownOpen || undefined}
      data-disabled={disabled || undefined}
      data-readonly={readOnly || undefined}
      data-invalid={invalid || undefined}
      className={textWrapClasses(size, invalid, multiple ? ROOT_MULTI : ROOT_SINGLE, classNames?.base, className)}
      style={rootStyle}
      onBlur={handleRootBlur}
    >
      {chips.length ? (
        <ComboboxChips
          chips={chips}
          editable={editable}
          reorderable={reorderable}
          hintId={hintId}
          focusRef={chipFocus}
          onRemove={remove}
          onMove={moveValue}
          focusInput={() => inputRef.current?.focus()}
          classNames={classNames}
        />
      ) : null}
      <input
        {...rest}
        ref={mergedRef}
        id={fieldCtl.id}
        type="text"
        role="combobox"
        autoComplete="off"
        data-part="input"
        className={cx(multiple ? INPUT_MULTI : INPUT, classNames?.input)}
        value={inputText}
        placeholder={chips.length ? undefined : placeholder}
        disabled={disabled}
        readOnly={readOnly}
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        aria-autocomplete="list"
        aria-expanded={shownOpen}
        aria-controls={listId}
        aria-activedescendant={shownOpen && active ? optionId(active.key) : undefined}
        aria-required={isRequired || undefined}
        aria-invalid={fieldCtl.controlProps['aria-invalid']}
        aria-describedby={fieldCtl.controlProps['aria-describedby']}
        onChange={handleInput}
        onKeyDown={handleKeyDown}
        onBlur={handleInputBlur}
        onCompositionStart={(event) => {
          ime.handlers.onCompositionStart()
          onCompositionStart?.(event)
        }}
        onCompositionEnd={(event) => {
          ime.handlers.onCompositionEnd()
          onCompositionEnd?.(event)
        }}
      />
      <span className={cx(AFFIX, 'jb:ml-auto')}>
        {clearable && values.length > 0 && editable ? (
          <button
            type="button"
            tabIndex={-1}
            data-part="clear"
            className={cx(ICON_BUTTON, classNames?.clear)}
            aria-label={t('combobox.clear')}
            onMouseDown={keepFocus}
            onClick={handleClear}
          >
            {renderIcon(xMark, 'jb:size-4')}
          </button>
        ) : null}
        <button
          type="button"
          tabIndex={-1}
          data-part="toggle"
          className={cx(ICON_BUTTON, classNames?.toggle)}
          aria-label={t('combobox.toggle')}
          disabled={!editable}
          onMouseDown={keepFocus}
          onClick={handleToggle}
        >
          {renderIcon(chevronDown, 'jb:size-5')}
        </button>
      </span>
      <ComboboxPopup
        popupRef={popupRef}
        listId={listId}
        rows={rows}
        values={values}
        activeKey={activeKey}
        multiple={multiple}
        loading={loader.loading}
        label={listLabel}
        emptyText={emptyText}
        optionId={optionId}
        groupId={groupId}
        isDisabled={rowDisabled}
        onPick={(r) => void pick(r)}
        onHover={(r) => setActiveKey(r.key)}
        classNames={classNames}
      />
      <div role="status" className="jb:sr-only">
        {status}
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
        onInvalid={fieldCtl.onInvalid}
      >
        <option value="" />
        {first !== '' ? <option value={first}>{first}</option> : null}
      </select>
    </div>
  )
}
