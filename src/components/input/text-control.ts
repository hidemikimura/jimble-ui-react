// Input / Textarea 共通の内部ヘルパー（元の base/text-control.ts）。公開 API ではない。
import {
  useCallback,
  useEffect,
  useRef,
  type ChangeEvent,
  type ChangeEventHandler,
  type CompositionEventHandler,
  type FocusEvent,
  type FocusEventHandler,
  type FormEvent,
  type FormEventHandler,
  type KeyboardEvent,
  type KeyboardEventHandler,
  type Ref,
} from 'react'
import { cx } from '../../internal/cx'
import { useFieldControl } from '../../internal/field-context'
import { useIme } from '../../internal/ime'

export type TextControlSize = 'sm' | 'md' | 'lg'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。
// 公開 CSS 変数（--jimble-input-*）→ 内部変数（--_x）→ ユーティリティ、の順に受ける。
const VARS =
  'jb:[--_bg:var(--jimble-input-bg,var(--_t-color-surface))] ' +
  'jb:[--_fg:var(--jimble-input-fg,var(--_t-color-fg))] ' +
  'jb:[--_ph:var(--jimble-input-placeholder,var(--_t-color-fg-placeholder))] ' +
  'jb:[--_ring:var(--jimble-input-ring,var(--_t-color-line-control))] ' +
  'jb:[--_ring-focus:var(--jimble-input-ring-focus,var(--_t-color-focus))]'
const INVALID_VARS =
  'jb:[--_ring:var(--jimble-input-ring-invalid,var(--_t-color-invalid))] ' +
  'jb:[--_ring-focus:var(--jimble-input-ring-invalid,var(--_t-color-invalid))]'
const SIZE: Record<TextControlSize, string> = {
  sm:
    'jb:[--_h:var(--jimble-input-height,var(--jimble-control-height-sm,2rem))] ' +
    'jb:[--_px:var(--jimble-input-padding-x,calc(var(--_t-spacing)*2.5))] jb:text-sm',
  md:
    'jb:[--_h:var(--jimble-input-height,var(--jimble-control-height-md,2.25rem))] ' +
    'jb:[--_px:var(--jimble-input-padding-x,calc(var(--_t-spacing)*3))] jb:text-sm',
  lg:
    'jb:[--_h:var(--jimble-input-height,var(--jimble-control-height-lg,2.5rem))] ' +
    'jb:[--_px:var(--jimble-input-padding-x,calc(var(--_t-spacing)*3.5))] jb:text-base',
}
// 元の :host { display: block; width: var(--jimble-input-width, auto) } と、内側の枠（base）を 1 つの要素にまとめる
const WRAP =
  'jimble jb:flex jb:w-(--jimble-input-width,auto) jb:min-h-(--_h) jb:gap-2 jb:bg-(--_bg) jb:text-(--_fg) jb:px-(--_px) ' +
  'jb:[--_shadow:var(--jimble-input-shadow,var(--_t-shadow-sm))] jb:relative jb:isolate ' +
  'jb:before:pointer-events-none jb:before:absolute jb:before:inset-0 jb:before:-z-10 jb:before:rounded-[inherit] jb:before:[box-shadow:var(--_shadow)] ' +
  'jb:ring-1 jb:ring-inset jb:ring-(--_ring) jb:focus-within:ring-2 jb:focus-within:ring-(--_ring-focus) ' +
  'jb:[border-radius:var(--jimble-input-radius,var(--_t-radius-control))] ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:focus-within:outline-2'
// disabled 属性のほか、祖先の fieldset[disabled] でも効くよう :disabled で選ぶ
const DISABLED =
  'jb:has-[[data-part=input]:disabled]:cursor-not-allowed jb:has-[[data-part=input]:disabled]:opacity-50 ' +
  'jb:has-[[data-part=input]:disabled]:bg-surface-sunken'

/** 枠（root 兼 base）のクラス */
export function textWrapClasses(size: TextControlSize, invalid: boolean, ...extra: (string | undefined)[]): string {
  return cx(WRAP, VARS, SIZE[size] ?? SIZE.md, invalid && INVALID_VARS, DISABLED, ...extra)
}

/** 内部の input / textarea のクラス */
export const TEXT_INNER =
  'jb:min-w-0 jb:flex-1 jb:bg-transparent jb:p-0 jb:outline-none jb:placeholder:text-(--_ph) jb:disabled:cursor-not-allowed'
/** prefix / suffix を包む要素のクラス */
export const AFFIX = 'jb:inline-flex jb:shrink-0 jb:items-center jb:text-fg-muted'

type TextElement = HTMLInputElement | HTMLTextAreaElement

export interface UseTextControlOptions<E extends TextElement> {
  id?: string
  required?: boolean
  /** 利用者が明示した invalid（aria-invalid を含む） */
  invalid?: boolean
  describedBy?: string
  ariaLabel?: string
  ariaLabelledBy?: string
  /** 制御モードの値（undefined なら非制御） */
  value?: unknown
  ref?: Ref<E>
  onChange?: ChangeEventHandler<E>
  onValueChange?: (value: string, event: ChangeEvent<E>) => void
  onBlur?: FocusEventHandler<E>
  onInvalid?: FormEventHandler<E>
  onKeyDown?: KeyboardEventHandler<E>
  onCompositionStart?: CompositionEventHandler<E>
  onCompositionEnd?: CompositionEventHandler<E>
  /** IME の変換確定の Enter で、フォームの暗黙の送信が起きないようにする（1 行入力だけ） */
  blockComposingEnter?: boolean
}

/** aria-invalid の値を真偽値にする */
export function toInvalid(ariaInvalid: unknown, invalid: boolean | undefined): boolean | undefined {
  if (invalid !== undefined) return invalid
  if (ariaInvalid === undefined) return undefined
  return ariaInvalid === true || ariaInvalid === 'true' || ariaInvalid === 'grammar' || ariaInvalid === 'spelling'
}

/**
 * Input / Textarea 共通: Field との連携（id・required・aria-*・触れた後の検証メッセージ）、
 * Field の validate の反映（最初・値の変化・validate の差し替え）、IME、ref の結合をまとめる。
 */
export function useTextControl<E extends TextElement>(options: UseTextControlOptions<E>) {
  const ctl = useFieldControl({
    id: options.id,
    required: options.required,
    describedBy: options.describedBy,
    invalid: options.invalid,
  })
  const ime = useIme()
  const elRef = useRef<E | null>(null)
  const { ref } = options

  const setRef = useCallback(
    (node: E | null) => {
      elRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) (ref as { current: E | null }).current = node
    },
    [ref],
  )

  // 最初・制御された値の変化・Field の validate の差し替えのたびに検証し直す（表示は触れた後だけ）。
  // 非制御の入力は onChange で検証するので、ここでは二重に呼ばない
  const { onValueChange: evaluate } = ctl
  const controlled = options.value !== undefined
  useEffect(() => {
    if (elRef.current) evaluate(elRef.current)
  }, [evaluate, options.value])

  const handleChange = (event: ChangeEvent<E>) => {
    if (!controlled) evaluate(event.currentTarget)
    options.onChange?.(event)
    options.onValueChange?.(event.currentTarget.value, event)
  }
  const handleBlur = (event: FocusEvent<E>) => {
    ctl.onBlur(event)
    options.onBlur?.(event)
  }
  const handleInvalid = (event: FormEvent<E>) => {
    ctl.onInvalid(event)
    options.onInvalid?.(event)
  }
  const handleKeyDown = (event: KeyboardEvent<E>) => {
    // 変換確定の Enter は、ネイティブの暗黙の送信（Enter でフォーム送信）を止める
    if (options.blockComposingEnter && event.key === 'Enter' && ime.isComposing(event)) event.preventDefault()
    options.onKeyDown?.(event)
  }

  // 1 つの Field に部品が複数あるとき（姓と名など）、aria-label だけだと Field のラベルが読まれない。
  // 「Field のラベル + 部品の aria-label」になるよう、ラベルと自分を aria-labelledby で並べる
  const labelId = ctl.field?.labelId
  const ariaLabelledBy =
    options.ariaLabelledBy ?? (labelId && options.ariaLabel ? `${labelId} ${ctl.id}` : undefined)

  return {
    ctl,
    elRef,
    controlProps: {
      ...ctl.controlProps,
      ref: setRef,
      'aria-label': options.ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      onChange: handleChange,
      onBlur: handleBlur,
      onInvalid: handleInvalid,
      onKeyDown: handleKeyDown,
      onCompositionStart: (event: Parameters<CompositionEventHandler<E>>[0]) => {
        ime.handlers.onCompositionStart()
        options.onCompositionStart?.(event)
      },
      onCompositionEnd: (event: Parameters<CompositionEventHandler<E>>[0]) => {
        ime.handlers.onCompositionEnd()
        options.onCompositionEnd?.(event)
      },
    },
  }
}
