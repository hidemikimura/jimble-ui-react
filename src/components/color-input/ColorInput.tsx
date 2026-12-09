import {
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
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { useTranslate } from '../../i18n'
import { swatch } from '../../icons/generated'
import { OPAQUE, hexToHsl, hslToHex, normalizeHex, splitAlpha, withAlpha, type HSL } from '../../internal/color'
import { cx } from '../../internal/cx'
import { useFieldControl } from '../../internal/field-context'
import { useFormReset, useMergedRef } from '../../internal/form-helpers'
import { useIme } from '../../internal/ime'
import { renderIcon } from '../../internal/render-icon'
import { useControllableState } from '../../internal/use-controllable'
import { AFFIX, TEXT_INNER, textWrapClasses, type TextControlSize } from '../input/text-control'
import {
  ANCHOR,
  DEFAULT_PRESETS,
  FOOTER,
  POPUP,
  POPUP_BODY,
  PRESET,
  PRESETS,
  PREVIEW,
  ROOT,
  SLIDER,
  SLIDER_LABEL,
  SLIDER_LABEL_ALPHA,
  SLIDER_ROW,
  SWATCH_BUTTON,
  SWATCH_ICON,
  TEXT_BUTTON,
} from './color-input-classes'
import { withOwnValidity } from '../../internal/own-validity'

export type ColorInputSize = TextControlSize
export type ColorInputPart = 'base' | 'input' | 'swatch' | 'popup' | 'slider' | 'presets' | 'preset'

type NativeInputProps = Omit<
  ComponentPropsWithRef<'input'>,
  'size' | 'type' | 'value' | 'defaultValue' | 'onChange' | 'children' | 'prefix' | 'name' | 'form'
>

export interface ColorInputProps extends NativeInputProps {
  /** 現在の色（制御）。小文字の `#rrggbb`（`alpha` で透けた色なら `#rrggbbaa`）。未選択は空文字 */
  value?: string
  /** 最初の色（非制御）。フォームの reset でもこの色に戻る */
  defaultValue?: string
  /** 値が変わったとき（入力・スライダーの操作ごと。元の input イベント）。形式が不正な入力の間は空文字 */
  onValueChange?: (value: string) => void
  /** 入力が確定したとき（blur・Enter・スライダーを離す・候補の選択・クリア。元の change イベント） */
  onValueCommit?: (value: string) => void
  /** 送信するときの名前。未選択（または不正な入力）なら送信されない */
  name?: string
  /** 属するフォームの id（ネイティブの form 属性） */
  form?: string
  /** 透明度も選べるようにする（不透明度のスライダーが加わり、値が `#rrggbbaa` になることがある） */
  alpha?: boolean
  /** 候補の色。空白・カンマ区切りの文字列か配列。未指定なら既定の 12 色。`alpha` でなければ 8 桁の色は除く */
  presets?: string | readonly string[]
  /** 高さ 32 / 36 / 40px。既定は md */
  size?: ColorInputSize
  /** エラー表示にする（Field の中では自動） */
  invalid?: boolean
  /** ポップアップを開いているか（制御） */
  open?: boolean
  /** 最初に開いているか（非制御） */
  defaultOpen?: boolean
  /** ポップアップの開閉が変わったとき */
  onOpenChange?: (open: boolean) => void
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<ColorInputPart, string>>
}

type SliderKey = keyof HSL | 'a'

const DEFAULT_HSL: HSL = { h: 240, s: 60, l: 50 }
const PERCENT = 100

const normalizeFull = (text: string) => normalizeHex(text, { alpha: true }) ?? ''
const hslOf = (full: string, fallback: HSL) => (full ? hexToHsl(splitAlpha(full).rgb) : fallback)

function isPopoverOpen(el: HTMLElement): boolean {
  try {
    return el.matches(':popover-open')
  } catch {
    return false
  }
}

/** anchor-name に使える識別子にする（useId の記号を落とす） */
const toAnchorName = (id: string) => `--jb-color-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`

/** 候補の色の一覧（正規化し、解釈できないものは除く） */
function parsePresets(presets: string | readonly string[] | undefined, alpha: boolean): string[] {
  if (presets === undefined) return [...DEFAULT_PRESETS]
  const list = typeof presets === 'string' ? presets.split(/[\s,]+/) : presets
  return list.map((c) => normalizeHex(c, { alpha })).filter((c): c is string => !!c)
}

/**
 * 色の入力。`#rrggbb` を入力するか、ポップアップで色相・彩度・明度のスライダー、または候補の色から選ぶ。
 * 値は小文字の `#rrggbb`（例: `#4f46e5`）。`name` を付けると、名前付きの hidden input で普通のフォーム送信に乗る。
 *
 * - 入力は `#4F46E5`・`4f46e5`・`#46e`（3 桁）・全角でも受け付ける。確定（blur・Enter）で `#rrggbb` に整える。
 * - `alpha` を付けると、透明度も選べる（不透明度のスライダーが加わる）。値は、透けた色なら `#rrggbbaa`、
 *   不透明なら `#rrggbb`。入力は `#rgba`・`#rrggbbaa` も受け付ける。
 * - 他の色空間（oklch など）は未対応。
 * - Field の中では、ラベル・ヒント・必須・形式の検証メッセージ（触れた後）と連携する。
 * - `className`・`style` は root に、ほかの props（`ref` を含む）は内部のテキスト欄に渡る。
 *
 * 状態は root の data 属性で CSS から選べる: `data-open` / `data-invalid` / `data-disabled` / `data-readonly`。
 * 見た目の一部（市松模様・スライダー）は `color-input.css`。
 *
 * @cssprop [--jimble-input-radius] - 角丸
 * @cssprop [--jimble-input-height] - 高さ
 * @cssprop [--jimble-input-width] - 幅（既定 auto）
 * @cssprop [--jimble-color-input-popup-radius] - ポップアップの角丸
 */
export function ColorInput(props: ColorInputProps) {
  const {
    value: valueProp,
    defaultValue = '',
    onValueChange,
    onValueCommit,
    name,
    form,
    alpha = false,
    presets,
    size = 'md',
    invalid: invalidProp,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    classNames,
    className,
    style,
    id,
    ref,
    disabled = false,
    readOnly = false,
    required,
    placeholder,
    onKeyDown,
    onInvalid,
    onCompositionStart,
    onCompositionEnd,
    'aria-invalid': ariaInvalid,
    'aria-describedby': ariaDescribedBy,
    ...rest
  } = props
  const t = useTranslate()
  const ime = useIme()
  const uid = useId()
  const popupId = `${uid}-popup`
  const ctl = useFieldControl({
    id,
    required,
    describedBy: ariaDescribedBy,
    invalid: invalidProp ?? (ariaInvalid === undefined ? undefined : ariaInvalid === true || ariaInvalid === 'true'),
  })

  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  const mergedInputRef = useMergedRef(inputRef, ref)

  // ---- 値（透明度を含めた full と、表示の文字）------------------------------------------------
  const controlled = valueProp !== undefined
  const [innerFull, setInnerFull] = useState(() => normalizeFull(defaultValue))
  const full = controlled ? normalizeFull(valueProp) : innerFull
  const format = useCallback((f: string) => (f && !alpha ? splitAlpha(f).rgb : f), [alpha])
  const value = format(full)

  const [text, setText] = useState(value)
  const [hsl, setHsl] = useState<HSL>(() => hslOf(full, DEFAULT_HSL))
  // 外から値が変わったら（制御の値・reset）、表示の文字と HSL を合わせる（描画中の状態の調整）
  const [synced, setSynced] = useState(full)
  if (full !== synced) {
    setSynced(full)
    setText(format(full))
    if (full) setHsl(hslOf(full, DEFAULT_HSL))
  }
  // alpha を切り替えたら、入力欄の文字も、その形式（#rrggbb / #rrggbbaa）にそろえる
  const [syncedAlpha, setSyncedAlpha] = useState(alpha)
  if (alpha !== syncedAlpha) {
    setSyncedAlpha(alpha)
    if (full) setText(format(full))
  }

  const fullRef = useRef(full)
  fullRef.current = full
  const hslRef = useRef(hsl)
  hslRef.current = hsl
  const committedRef = useRef(full)
  const callbacks = useRef({ onValueChange, onValueCommit })
  callbacks.current = { onValueChange, onValueCommit }

  /** 値・文字・HSL をまとめて更新し、値が変わったら onValueChange を呼ぶ */
  const apply = useCallback(
    (next: string, nextText: string, nextHsl?: HSL) => {
      const prev = fullRef.current
      fullRef.current = next
      setSynced(next)
      setText(nextText)
      if (nextHsl) {
        hslRef.current = nextHsl
        setHsl(nextHsl)
      }
      if (!controlled) setInnerFull(next)
      if (format(next) !== format(prev)) callbacks.current.onValueChange?.(format(next))
    },
    [controlled, format],
  )
  /** 確定した値が前回の確定から変わっていれば onValueCommit を呼ぶ */
  const commit = useCallback(() => {
    const cur = fullRef.current
    if (cur === committedRef.current) return
    committedRef.current = cur
    callbacks.current.onValueCommit?.(format(cur))
  }, [format])
  /** 確定: 解釈できた色なら文字を整え、変わっていれば onValueCommit */
  const settle = useCallback(() => {
    const cur = fullRef.current
    if (cur) setText(format(cur))
    commit()
  }, [commit, format])

  // ---- 開閉 -----------------------------------------------------------------------------------
  const [open, setOpenState] = useControllableState(openProp, defaultOpen, onOpenChange)
  const openRef = useRef(open)
  openRef.current = open
  const wasOpenOnPointerDown = useRef(false)
  const changeOpen = useCallback(
    (next: boolean) => {
      if (openRef.current === next) return
      openRef.current = next
      setOpenState(next)
    },
    [setOpenState],
  )
  const closeToInput = useCallback(() => {
    inputRef.current?.focus()
    const popup = popupRef.current
    openRef.current = false
    if (popup && isPopoverOpen(popup)) popup.hidePopover()
    setOpenState(false)
  }, [setOpenState])

  useLayoutEffect(() => {
    const popup = popupRef.current
    if (!popup) return
    const shown = isPopoverOpen(popup)
    if (open && !shown) {
      popup.showPopover()
      popup.querySelector<HTMLElement>('[data-part="slider"]')?.focus()
    } else if (!open && shown) {
      popup.hidePopover()
    }
  }, [open])

  // 外側クリック・Esc などの light dismiss を状態へ反映する
  useEffect(() => {
    const popup = popupRef.current
    if (!popup) return
    const onToggle = (event: Event) => changeOpen((event as ToggleEvent).newState === 'open')
    popup.addEventListener('toggle', onToggle)
    return () => popup.removeEventListener('toggle', onToggle)
  }, [changeOpen])

  useEffect(() => {
    if ((disabled || readOnly) && openRef.current) closeToInput()
  }, [disabled, readOnly, closeToInput])

  // スライダーを離したとき（ネイティブの change）に確定する。React の onChange（input）の後に届くよう、document で受ける
  useEffect(() => {
    const doc = rootRef.current?.ownerDocument
    if (!doc) return
    const onNativeChange = (event: Event) => {
      const target = event.target as Element | null
      if (target?.closest?.('[data-part="slider"]') && popupRef.current?.contains(target)) commit()
    }
    doc.addEventListener('change', onNativeChange)
    return () => doc.removeEventListener('change', onNativeChange)
  }, [commit])

  // ---- 検証（形式の不正・必須）と Field の連携 ------------------------------------------------------
  const ownMessage =
    text.trim() !== '' && !normalizeHex(text, { alpha })
      ? t(alpha ? 'validation.colorFormatAlpha' : 'validation.colorFormat')
      : ''
  const { onValueChange: evaluate, touch } = ctl
  useEffect(() => {
    const el = inputRef.current
    if (el) evaluate(withOwnValidity(el, ownMessage), value)
  }, [evaluate, ownMessage, value, text])

  const defaultValueRef = useRef(defaultValue)
  defaultValueRef.current = defaultValue
  useFormReset(inputRef, (el) => el.form, () => {
    const initial = normalizeFull(defaultValueRef.current)
    apply(initial, format(initial), initial ? hslOf(initial, DEFAULT_HSL) : undefined)
    committedRef.current = initial
  })

  // ---- 操作 -----------------------------------------------------------------------------------
  const handleTextChange = (typed: string) => {
    const next = normalizeHex(typed, { alpha }) ?? ''
    apply(next, typed, next ? hslOf(next, DEFAULT_HSL) : undefined)
  }
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event)
    if (ime.isComposing(event)) {
      // 変換確定の Enter で、フォームの暗黙の送信をしない
      if (event.key === 'Enter') event.preventDefault()
      return
    }
    if (event.defaultPrevented) return
    if (event.key === 'ArrowDown' && !event.ctrlKey && !event.metaKey && !readOnly && !disabled) {
      event.preventDefault()
      settle()
      changeOpen(true)
      return
    }
    if (event.key === 'Enter') settle()
  }
  const handleInvalid = (event: FormEvent<HTMLInputElement>) => {
    if (ctl.field) event.preventDefault()
    touch(withOwnValidity(event.currentTarget, ownMessage), value)
    onInvalid?.(event)
  }
  const handleRootBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (event.target === inputRef.current) settle()
    if (rootRef.current?.contains(event.relatedTarget as Node | null)) return
    const el = inputRef.current
    if (el) touch(withOwnValidity(el, ownMessage), value)
  }

  const handleSwatchClick = () => {
    const wasOpen = wasOpenOnPointerDown.current
    wasOpenOnPointerDown.current = false
    if (wasOpen || disabled || readOnly) return
    settle()
    changeOpen(true)
  }

  const handleSlider = (key: SliderKey, n: number) => {
    const cur = fullRef.current
    const { rgb, alpha: a } = splitAlpha(cur)
    if (key === 'a') {
      // 未選択から不透明度だけ動かしたときは、いまのスライダーの色を使う
      const next = withAlpha(rgb || hslToHex(hslRef.current), Math.round((n / PERCENT) * OPAQUE))
      apply(next, format(next))
      return
    }
    const nextHsl = { ...hslRef.current, [key]: n }
    const next = withAlpha(hslToHex(nextHsl), cur ? a : OPAQUE)
    apply(next, format(next), nextHsl)
  }

  const pick = (hex: string) => {
    apply(hex, format(hex), hex ? hslOf(hex, hslRef.current) : undefined)
    commit()
  }
  const clear = () => {
    pick('')
    closeToInput()
  }

  const handlePopupKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && openRef.current && !ime.isComposing(event)) {
      event.preventDefault()
      closeToInput()
    }
  }

  // ---- 描画 -----------------------------------------------------------------------------------
  const presetList = useMemo(() => parsePresets(presets, alpha), [presets, alpha])
  const invalid = ctl.invalid
  const { rgb } = splitAlpha(full)
  const alphaPercent = Math.round((splitAlpha(full).alpha / OPAQUE) * PERCENT)
  const swatchStyle = { '--_swatch': value || 'transparent' } as CSSProperties
  const popupStyle = { '--_h': String(hsl.h), '--_s': `${hsl.s}%`, '--_l': `${hsl.l}%` } as CSSProperties
  const rootStyle = { ...style, '--_anchor': toAnchorName(uid) } as CSSProperties

  const slider = (key: SliderKey, label: string, max: number) => {
    const isAlpha = key === 'a'
    const current = Math.round(isAlpha ? alphaPercent : hsl[key])
    return (
      <label className={SLIDER_ROW}>
        <span className={alpha ? SLIDER_LABEL_ALPHA : SLIDER_LABEL}>{label}</span>
        <input
          type="range"
          data-part="slider"
          data-slider={key}
          className={cx(SLIDER, classNames?.slider)}
          min={0}
          max={max}
          step={1}
          aria-label={label}
          aria-valuetext={isAlpha ? `${current}%` : undefined}
          value={String(current)}
          onChange={(event) => handleSlider(key, Number(event.currentTarget.value))}
        />
      </label>
    )
  }

  return (
    <div
      ref={rootRef}
      data-jimble="color-input"
      data-open={open || undefined}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      data-readonly={readOnly || undefined}
      className={cx(ROOT, className)}
      style={rootStyle}
      onBlur={handleRootBlur}
    >
      <div data-part="base" className={textWrapClasses(size, invalid, ANCHOR, classNames?.base)}>
        <span className={AFFIX}>
          <button
            type="button"
            data-part="swatch"
            data-swatch=""
            className={cx(SWATCH_BUTTON, classNames?.swatch)}
            style={swatchStyle}
            aria-label={t('color.open')}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={popupId}
            disabled={disabled || readOnly}
            onPointerDown={() => (wasOpenOnPointerDown.current = openRef.current)}
            onClick={handleSwatchClick}
          >
            {rgb ? null : renderIcon(swatch, SWATCH_ICON)}
          </button>
        </span>
        <input
          {...rest}
          {...ctl.controlProps}
          ref={mergedInputRef}
          type="text"
          data-part="input"
          className={cx(TEXT_INNER, classNames?.input)}
          autoComplete="off"
          spellCheck={false}
          value={text}
          placeholder={placeholder ?? '#4f46e5'}
          disabled={disabled}
          readOnly={readOnly}
          form={form}
          onChange={(event) => handleTextChange(event.currentTarget.value)}
          onKeyDown={handleKeyDown}
          onInvalid={handleInvalid}
          onCompositionStart={(event) => {
            ime.handlers.onCompositionStart()
            onCompositionStart?.(event)
          }}
          onCompositionEnd={(event) => {
            ime.handlers.onCompositionEnd()
            onCompositionEnd?.(event)
          }}
        />
      </div>
      <div
        ref={popupRef}
        id={popupId}
        popover="auto"
        role="dialog"
        data-part="popup"
        aria-label={t('color.dialog')}
        className={cx(POPUP, classNames?.popup)}
        style={popupStyle}
        onKeyDown={handlePopupKeyDown}
      >
        <div className={POPUP_BODY}>
          <div data-swatch="" className={PREVIEW} style={swatchStyle} aria-hidden="true" />
          {slider('h', t('color.hue'), 360)}
          {slider('s', t('color.saturation'), PERCENT)}
          {slider('l', t('color.lightness'), PERCENT)}
          {alpha ? slider('a', t('color.alpha'), PERCENT) : null}
          <div role="group" aria-label={t('color.presets')} data-part="presets" className={cx(PRESETS, classNames?.presets)}>
            {presetList.map((c) => (
              <button
                key={c}
                type="button"
                data-part="preset"
                data-swatch=""
                data-color={c}
                className={cx(PRESET, classNames?.preset)}
                style={{ '--_swatch': c } as CSSProperties}
                aria-label={c}
                aria-pressed={c === value}
                onClick={() => pick(c)}
              />
            ))}
          </div>
          <div className={FOOTER}>
            <button type="button" data-part="clear" className={TEXT_BUTTON} onClick={clear}>
              {t('color.clear')}
            </button>
          </div>
        </div>
      </div>
      {name && value ? <input type="hidden" name={name} value={value} form={form} disabled={disabled} /> : null}
    </div>
  )
}
