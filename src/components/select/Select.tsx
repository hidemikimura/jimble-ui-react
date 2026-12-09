import {
  Children,
  Fragment,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from 'react'
import { useTranslate } from '../../i18n'
import { chevronUpDown } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { useFieldControl } from '../../internal/field-context'
import { useIme } from '../../internal/ime'
import { renderIcon } from '../../internal/render-icon'
import { Typeahead } from '../../internal/typeahead'
import { useControllableState } from '../../internal/use-controllable'
import { Option, optionValueOf, type OptionProps } from './Option'
import {
  ANCHOR,
  CHEVRON,
  EMPTY,
  LIST,
  ROOT,
  VALUE,
  VALUE_PLACEHOLDER,
  buttonClasses,
  type SelectSize,
} from './select-classes'
import { SelectContext, type SelectContextValue } from './select-context'

export type { SelectSize }
export type SelectPart = 'base' | 'button' | 'value' | 'listbox' | 'option'

/** `options` prop の 1 件 */
export interface SelectOptionData {
  value: string
  label: ReactNode
  disabled?: boolean
}

type NativeButtonProps = Omit<
  ComponentPropsWithRef<'button'>,
  'value' | 'defaultValue' | 'onChange' | 'children' | 'type' | 'form' | 'name'
>

export interface SelectProps extends NativeButtonProps {
  /** 選ばれている値（制御）。未選択は空文字 */
  value?: string
  /** 最初に選ばれている値（非制御）。フォームの reset でもこの値に戻る。既定は空文字（未選択） */
  defaultValue?: string
  /** 選択が変わったとき（値そのもの） */
  onValueChange?: (value: string) => void
  /** 送信するときの名前。未選択なら送信されない */
  name?: string
  /** 属するフォームの id（ネイティブの form 属性） */
  form?: string
  /** 未選択のときの案内。既定は辞書の select.placeholder（「選択してください」） */
  placeholder?: string
  /** 必須。未選択だと送信できない（Field の中では Field の required も効く） */
  required?: boolean
  /** エラー表示にする（Field の中では自動） */
  invalid?: boolean
  /** 高さ 32 / 36 / 40px。既定は md */
  size?: SelectSize
  /** 一覧を開いているか（制御） */
  open?: boolean
  /** 最初に開いているか（非制御） */
  defaultOpen?: boolean
  /** 一覧の開閉が変わったとき */
  onOpenChange?: (open: boolean) => void
  /** 選択肢をデータで渡す（children の Option の後に並ぶ） */
  options?: readonly SelectOptionData[]
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<SelectPart, string>>
  /** 選択肢（Option）。直接の子（Fragment・配列は可）だけを選択肢として扱う */
  children?: ReactNode
}

type FocusTarget = 'selected' | 'last'

/** children から Option を集める（Fragment・配列は展開する。元の「jimble-select の直接の子」と同じ制約） */
function collectOptions(children: ReactNode): ReactElement<OptionProps>[] {
  const found: ReactElement<OptionProps>[] = []
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return
    if (child.type === Fragment) {
      found.push(...collectOptions((child.props as { children?: ReactNode }).children))
    } else if (child.type === Option) {
      found.push(child as ReactElement<OptionProps>)
    }
  })
  return found
}

/** 一覧の中の選択肢要素（DOM の順） */
function optionElements(list: HTMLElement | null): HTMLElement[] {
  return list ? [...list.querySelectorAll<HTMLElement>('[data-part="option"]')] : []
}
const isEnabled = (el: HTMLElement) => el.getAttribute('aria-disabled') !== 'true'
const labelOf = (el: HTMLElement) => (el.textContent ?? '').trim()

function isPopoverOpen(el: HTMLElement): boolean {
  try {
    return el.matches(':popover-open')
  } catch {
    return false
  }
}

/** anchor-name に使える識別子にする（useId の記号を落とす） */
const toAnchorName = (id: string) => `--jb-select-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`

/**
 * セレクト（WAI-ARIA の collapsible dropdown listbox パターン）。選択肢は `Option` で書く。
 * ボタンの下に Popover API（popover="auto"）の一覧を出し、位置は CSS Anchor Positioning で決める。
 * 開くとフォーカスは選択肢へ移る（ロービング tabindex）。Tab は選択を変えずに同期的に閉じ、ボタンの次へ進む。
 *
 * フォームには、名前付きの hidden input（値）と、検証用の視覚的に隠した `<select>`（required）で参加する。
 * 絞り込み・複数選択・グループは未対応（Combobox を使う）。
 *
 * 状態は data 属性で CSS から選べる: root の `data-open` / `data-disabled` / `data-invalid`、選択肢の `data-selected`。
 *
 * @cssprop [--jimble-select-radius] - 一覧の角丸
 * @cssprop [--jimble-input-radius] - ボタンの角丸
 * @cssprop [--jimble-input-height] - ボタンの高さ
 * @cssprop [--jimble-input-width] - 幅（既定 auto）
 * @cssprop [--jimble-input-ring] / [--jimble-input-ring-focus] / [--jimble-input-ring-invalid] - 枠の色
 * @cssprop [--jimble-input-bg] / [--jimble-input-fg] / [--jimble-input-placeholder] - 色
 */
export function Select(props: SelectProps) {
  const {
    value: valueProp,
    defaultValue = '',
    onValueChange,
    name,
    form,
    placeholder,
    disabled = false,
    required,
    invalid: invalidProp,
    size = 'md',
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    options,
    classNames,
    className,
    style,
    children,
    id: idProp,
    onClick,
    onKeyDown,
    onPointerDown,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    ...rest
  } = props
  const t = useTranslate()
  const ime = useIme()
  const fieldCtl = useFieldControl({
    id: idProp,
    required,
    describedBy: ariaDescribedby,
    invalid: invalidProp,
  })
  const { field } = fieldCtl
  const uid = useId()
  const listId = `${uid}-listbox`
  const labelId = `${uid}-label`
  const valueId = `${uid}-value`

  const [value, setValue] = useControllableState(valueProp, defaultValue, onValueChange)
  const [open, setOpenState] = useControllableState(openProp, defaultOpen, onOpenChange)
  const [activeValue, setActiveValue] = useState<string | undefined>(undefined)

  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const carrierRef = useRef<HTMLSelectElement>(null)
  const typeahead = useMemo(() => new Typeahead(), [])
  const focusOnOpen = useRef<FocusTarget>('selected')
  const wasOpenOnPointerDown = useRef(false)
  const openRef = useRef(open)
  openRef.current = open
  const valueRef = useRef(value)
  valueRef.current = value
  const defaultValueRef = useRef(defaultValue)
  defaultValueRef.current = defaultValue

  const changeOpen = useCallback(
    (next: boolean) => {
      if (openRef.current === next) return
      openRef.current = next
      setOpenState(next)
    },
    [setOpenState],
  )

  // ---- 選択肢 ---------------------------------------------------------------------------------
  const collected = useMemo(() => collectOptions(children), [children])
  const selectedNode = useMemo(() => {
    if (value === '') return undefined
    const fromChildren = collected.find((o) => optionValueOf(o.props) === value)
    if (fromChildren) return { label: fromChildren.props.children }
    const fromData = options?.find((o) => o.value === value)
    return fromData ? { label: fromData.label } : undefined
  }, [collected, options, value])
  const hasOptions = collected.length > 0 || (options?.length ?? 0) > 0

  const enabledOptions = useCallback(() => optionElements(listRef.current).filter(isEnabled), [])
  const selectedElement = useCallback(
    () => optionElements(listRef.current).find((el) => value !== '' && el.dataset.value === value),
    [value],
  )

  const focusOption = useCallback((el: HTMLElement | undefined) => {
    if (!el) return
    setActiveValue(el.dataset.value)
    el.focus()
  }, [])

  const choose = useCallback(
    (el: HTMLElement) => {
      if (!isEnabled(el)) return
      const next = el.dataset.value ?? ''
      if (next !== valueRef.current) {
        valueRef.current = next
        setValue(next)
      }
    },
    [setValue],
  )

  /** ボタンへフォーカスを戻して閉じる。描画を待たず同期的に隠す（Tab の既定動作が表示中の選択肢へ移らないように） */
  const closeToButton = useCallback(() => {
    buttonRef.current?.focus()
    const list = listRef.current
    openRef.current = false
    if (list && isPopoverOpen(list)) list.hidePopover()
    setOpenState(false)
  }, [setOpenState])

  const pick = useCallback(
    (el: HTMLElement) => {
      if (!isEnabled(el)) return
      choose(el)
      closeToButton()
    },
    [choose, closeToButton],
  )

  // ---- 開閉と popover の同期 ------------------------------------------------------------------
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const shown = isPopoverOpen(list)
    if (open && !shown) {
      list.showPopover()
      const enabled = enabledOptions()
      const selected = selectedElement()
      focusOption(
        focusOnOpen.current === 'last'
          ? enabled[enabled.length - 1]
          : selected && isEnabled(selected)
            ? selected
            : enabled[0],
      )
      focusOnOpen.current = 'selected'
    } else if (!open && shown) {
      list.hidePopover()
    }
    // 開閉が変わったときだけ同期する
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // 外側クリック・Esc などの light dismiss を状態へ反映する
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const onToggle = (event: Event) => {
      const isOpen = (event as ToggleEvent).newState === 'open'
      if (!isOpen && list.contains(document.activeElement)) buttonRef.current?.focus()
      changeOpen(isOpen)
    }
    list.addEventListener('toggle', onToggle)
    return () => list.removeEventListener('toggle', onToggle)
  }, [changeOpen])

  useEffect(() => {
    if (disabled && openRef.current) closeToButton()
  }, [disabled, closeToButton])

  // ---- フォーム（検証用の select の同期・reset） -----------------------------------------------
  useLayoutEffect(() => {
    const carrier = carrierRef.current
    if (carrier && carrier.value !== value) carrier.value = value
  })
  const { onValueChange: reportValue } = fieldCtl
  useEffect(() => {
    const carrier = carrierRef.current
    if (carrier) reportValue(carrier, value)
  }, [value, reportValue])

  useEffect(() => {
    const formEl = carrierRef.current?.form
    if (!formEl) return
    const onReset = () => {
      if (valueRef.current !== defaultValueRef.current) setValue(defaultValueRef.current)
      // reset の既定動作が検証用の select を初期状態へ戻した後に、現在値へ合わせ直す
      setTimeout(() => {
        const carrier = carrierRef.current
        if (carrier) carrier.value = valueRef.current
      }, 0)
    }
    formEl.addEventListener('reset', onReset)
    return () => formEl.removeEventListener('reset', onReset)
  }, [setValue, form])

  // ---- ボタン ---------------------------------------------------------------------------------
  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    onPointerDown?.(event)
    wasOpenOnPointerDown.current = openRef.current
  }
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event)
    const wasOpen = wasOpenOnPointerDown.current || openRef.current
    wasOpenOnPointerDown.current = false
    if (event.defaultPrevented || disabled) return
    if (wasOpen) closeToButton()
    else {
      focusOnOpen.current = 'selected'
      changeOpen(true)
    }
  }
  const handleButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || disabled || event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      focusOnOpen.current = event.key === 'ArrowUp' ? 'last' : 'selected'
      changeOpen(true)
      return
    }
    // 閉じているとき、文字を打つとネイティブの select と同じように値が変わる
    if (Typeahead.isChar(event) && !ime.isComposing(event)) {
      const hit = typeahead.match(event.key, enabledOptions(), selectedElement(), labelOf)
      if (hit) choose(hit)
    }
  }

  // ---- 一覧 -----------------------------------------------------------------------------------
  const handleListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const enabled = enabledOptions()
    const current = (event.target as Element).closest<HTMLElement>('[data-part="option"]')
    const at = current ? enabled.indexOf(current) : -1
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        focusOption(enabled[Math.min(at + 1, enabled.length - 1)])
        return
      case 'ArrowUp':
        event.preventDefault()
        focusOption(enabled[Math.max(at - 1, 0)])
        return
      case 'Home':
        event.preventDefault()
        focusOption(enabled[0])
        return
      case 'End':
        event.preventDefault()
        focusOption(enabled[enabled.length - 1])
        return
      case 'Enter':
      case ' ':
        if (ime.isComposing(event)) return
        event.preventDefault()
        if (current) pick(current)
        return
      case 'Escape':
        if (ime.isComposing(event)) return
        event.preventDefault()
        closeToButton()
        return
      case 'Tab':
        // 選択は変えずに閉じ、ボタンの次へ進む（既定動作は止めない）
        closeToButton()
        return
    }
    if (Typeahead.isChar(event) && !ime.isComposing(event)) {
      const hit = typeahead.match(event.key, enabled, current ?? undefined, labelOf)
      if (hit) focusOption(hit)
    }
  }
  const handleListClick = (event: MouseEvent<HTMLDivElement>) => {
    const option = (event.target as Element).closest<HTMLElement>('[data-part="option"]')
    if (option) pick(option)
  }
  const handleListPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const option = (event.target as Element).closest<HTMLElement>('[data-part="option"]')
    if (option && isEnabled(option) && document.activeElement !== option) focusOption(option)
  }

  // ---- フォーカスが部品の外へ出たら「触れた」 ------------------------------------------------------
  const { touch: fieldTouch } = fieldCtl
  const handleRootBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (rootRef.current?.contains(event.relatedTarget as Node | null)) return
    const carrier = carrierRef.current
    // フォーカスを受けるのはボタン、検証するのは隠した select
    if (carrier) fieldTouch(carrier)
  }

  // ---- 描画 -----------------------------------------------------------------------------------
  const invalid = fieldCtl.invalid
  const isRequired = fieldCtl.controlProps.required ?? false
  const accessibleName = field?.label || ariaLabel
  const shownText = selectedNode ? selectedNode.label : placeholder || t('select.placeholder')
  const labelledBy = ariaLabelledby
    ? `${ariaLabelledby} ${valueId}`
    : accessibleName
      ? `${labelId} ${valueId}`
      : undefined
  const ctx = useMemo<SelectContextValue>(
    () => ({ value, activeValue, optionClassName: classNames?.option }),
    [value, activeValue, classNames?.option],
  )
  const rootStyle = { ...style, '--_anchor': toAnchorName(uid) } as CSSProperties

  return (
    <div
      ref={rootRef}
      data-jimble="select"
      data-part="base"
      data-open={open || undefined}
      data-disabled={disabled || undefined}
      data-invalid={invalid || undefined}
      className={cx(ROOT, classNames?.base, className)}
      style={rootStyle}
      onBlur={handleRootBlur}
      {...ime.handlers}
    >
      <button
        {...rest}
        ref={(el) => {
          buttonRef.current = el
          const { ref } = props
          if (typeof ref === 'function') return ref(el)
          if (ref) ref.current = el
        }}
        id={fieldCtl.id}
        type="button"
        data-part="button"
        className={cx(buttonClasses(size, invalid, disabled), ANCHOR, classNames?.button)}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={labelledBy ? undefined : ariaLabel}
        aria-labelledby={labelledBy}
        aria-invalid={fieldCtl.controlProps['aria-invalid']}
        aria-describedby={fieldCtl.controlProps['aria-describedby']}
        onPointerDown={handlePointerDown}
        onClick={handleClick}
        onKeyDown={handleButtonKeyDown}
      >
        <span
          id={valueId}
          data-part="value"
          className={cx(VALUE, !selectedNode && VALUE_PLACEHOLDER, classNames?.value)}
        >
          {shownText}
        </span>
        {renderIcon(chevronUpDown, CHEVRON)}
      </button>
      {accessibleName && !ariaLabelledby ? (
        <span id={labelId} className="jb:sr-only">
          {accessibleName}
          {isRequired ? ` (${t('field.required')})` : ''}
        </span>
      ) : null}
      <div
        ref={listRef}
        id={listId}
        popover="auto"
        role="listbox"
        data-part="listbox"
        aria-label={accessibleName || placeholder || t('select.placeholder')}
        className={cx(LIST, classNames?.listbox)}
        onKeyDown={handleListKeyDown}
        onClick={handleListClick}
        onPointerMove={handleListPointerMove}
      >
        <SelectContext.Provider value={ctx}>
          {children}
          {options?.map((o) => (
            <Option key={o.value} value={o.value} disabled={o.disabled}>
              {o.label}
            </Option>
          ))}
        </SelectContext.Provider>
        {hasOptions ? null : (
          <div role="option" aria-selected={false} aria-disabled="true" className={EMPTY}>
            {t('select.noOptions')}
          </div>
        )}
      </div>
      {name && value !== '' ? (
        <input type="hidden" name={name} value={value} form={form} disabled={disabled} />
      ) : null}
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
        {value !== '' ? <option value={value}>{value}</option> : null}
      </select>
    </div>
  )
}
