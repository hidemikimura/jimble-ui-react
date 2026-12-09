import { useLayoutEffect, type ChangeEvent, type ComponentPropsWithRef, type InputEvent } from 'react'
import { cx } from '../../internal/cx'
import { TEXT_INNER, textWrapClasses, toInvalid, useTextControl, type TextControlSize } from '../input/text-control'

export type TextareaSize = TextControlSize
export type TextareaPart = 'base' | 'input'

type NativeTextareaProps = Omit<ComponentPropsWithRef<'textarea'>, 'children'>

export interface TextareaProps extends NativeTextareaProps {
  /** 左右の余白と文字の大きさ。既定は md */
  size?: TextareaSize
  /** 表示する行数（autosize のときは最小の行数）。既定は 3 */
  rows?: number
  /** 入力に合わせて高さを自動で伸ばす */
  autosize?: boolean
  /** エラー表示にする（Field の中では自動で決まる） */
  invalid?: boolean
  /** 値が変わったときに、値そのものを受け取る（ネイティブの onChange と同時に呼ばれる） */
  onValueChange?: (value: string, event: ChangeEvent<HTMLTextAreaElement>) => void
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<TextareaPart, string>>
}

// field-sizing: content に未対応のブラウザ向けに、高さを内容に合わせる JS のフォールバックを使う
const NATIVE_AUTOSIZE = typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('field-sizing', 'content')

/** 高さを内容に合わせる（field-sizing 未対応のときだけ） */
function fit(el: HTMLTextAreaElement | null, autosize: boolean) {
  if (!el || !autosize || NATIVE_AUTOSIZE) return
  el.style.height = 'auto'
  el.style.height = `${el.scrollHeight}px`
}

/**
 * 複数行のテキスト入力。ネイティブの `<textarea>` を枠で包んだもの。Enter は改行（フォームは送信しない）。
 *
 * - 値は制御（`value` + `onChange`）と非制御（`defaultValue`）の両方に対応。値だけ欲しいときは `onValueChange`。
 * - `className`・`style` は枠（root）に、ほかの props（`ref` を含む）は内部の `<textarea>` に渡る。
 * - Field の中では、ラベル・ヒント・エラー・必須・検証メッセージ（触れた後）と連携する。
 *
 * @cssprop [--jimble-input-radius] - 角丸
 * @cssprop [--jimble-input-padding-x] - 左右の余白
 * @cssprop [--jimble-input-width] - 幅（既定 auto）
 * @cssprop [--jimble-input-bg] / [--jimble-input-fg] - 背景色・文字色
 * @cssprop [--jimble-input-ring] / [--jimble-input-ring-focus] / [--jimble-input-ring-invalid] - 枠の色
 * @cssprop [--jimble-input-placeholder] - プレースホルダーの色
 */
export function Textarea(props: TextareaProps) {
  const {
    size = 'md',
    rows = 3,
    autosize = false,
    invalid: invalidProp,
    classNames,
    className,
    style,
    id,
    required,
    ref,
    value,
    onChange,
    onValueChange,
    onBlur,
    onInvalid,
    onKeyDown,
    onCompositionStart,
    onCompositionEnd,
    onInput,
    'aria-invalid': ariaInvalid,
    'aria-describedby': ariaDescribedBy,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    ...rest
  } = props

  const { ctl, elRef, controlProps } = useTextControl<HTMLTextAreaElement>({
    id,
    required,
    invalid: toInvalid(ariaInvalid, invalidProp),
    describedBy: ariaDescribedBy,
    ariaLabel,
    ariaLabelledBy,
    value,
    ref,
    onChange,
    onValueChange,
    onBlur,
    onInvalid,
    onKeyDown,
    onCompositionStart,
    onCompositionEnd,
  })

  // 制御された値の変化・autosize の切り替えで高さを合わせ直す
  useLayoutEffect(() => fit(elRef.current, autosize), [elRef, autosize, value])

  const handleInput = (event: InputEvent<HTMLTextAreaElement>) => {
    fit(event.currentTarget, autosize)
    onInput?.(event)
  }

  return (
    <div
      data-jimble="textarea"
      data-part="base"
      data-invalid={ctl.invalid || undefined}
      data-touched={ctl.touched || undefined}
      data-disabled={rest.disabled || undefined}
      data-readonly={rest.readOnly || undefined}
      data-autosize={autosize || undefined}
      className={textWrapClasses(size, ctl.invalid, 'jb:py-1.5', classNames?.base, className)}
      style={style}
    >
      <textarea
        {...rest}
        {...controlProps}
        value={value}
        rows={rows}
        onInput={handleInput}
        data-part="input"
        className={cx(
          TEXT_INNER,
          autosize ? 'jb:resize-none jb:[field-sizing:content]' : 'jb:resize-y',
          classNames?.input,
        )}
      />
    </div>
  )
}
