import type { ChangeEvent, ComponentPropsWithRef, ReactNode } from 'react'
import { cx } from '../../internal/cx'
import { AFFIX, TEXT_INNER, textWrapClasses, toInvalid, useTextControl, type TextControlSize } from './text-control'

export type InputType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number'
export type InputSize = TextControlSize
export type InputPart = 'base' | 'input' | 'prefix' | 'suffix'

type NativeInputProps = Omit<ComponentPropsWithRef<'input'>, 'size' | 'prefix' | 'type' | 'children'>

export interface InputProps extends NativeInputProps {
  /** 入力の種類。日付系は対象外（DateInput を使う）。既定は text */
  type?: InputType
  /** 高さ 32 / 36 / 40px。ネイティブの size（文字数の幅）ではない。幅は `--jimble-input-width` で指定する */
  size?: InputSize
  /** 入力欄の前のアイコンや単位（元の prefix スロット） */
  prefix?: ReactNode
  /** 入力欄の後の単位や操作（元の suffix スロット） */
  suffix?: ReactNode
  /** エラー表示にする（Field の中では、触れた後の検証結果や Field の error から自動で決まる） */
  invalid?: boolean
  /** 値が変わったときに、値そのものを受け取る（ネイティブの onChange と同時に呼ばれる） */
  onValueChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<InputPart, string>>
}

/**
 * 1 行のテキスト入力。ネイティブの `<input>` を枠で包んだもの。`name` で普通のフォーム送信に乗る。
 *
 * - 値は React の慣習どおり、制御（`value` + `onChange`）と非制御（`defaultValue`）の両方に対応する。
 *   `onChange` はネイティブのイベントを受ける。値だけ欲しいときは `onValueChange(value, event)`。
 * - `className`・`style` は枠（root）に、ほかの props（`ref` を含む）は内部の `<input>` に渡る。
 * - Field の中では、ラベル・ヒント・エラー・必須・検証メッセージ（触れた後）と連携する。
 * - IME の変換確定の Enter では、フォームを送信しない。
 *
 * 状態は root の data 属性で CSS から選べる: `data-invalid` / `data-touched` / `data-disabled` / `data-readonly`。
 *
 * @cssprop [--jimble-input-radius] - 角丸
 * @cssprop [--jimble-input-shadow] - 影
 * @cssprop [--jimble-input-height] - 高さ（最小）
 * @cssprop [--jimble-input-padding-x] - 左右の余白
 * @cssprop [--jimble-input-width] - 幅（既定 auto）
 * @cssprop [--jimble-input-bg] / [--jimble-input-fg] - 背景色・文字色
 * @cssprop [--jimble-input-ring] / [--jimble-input-ring-focus] / [--jimble-input-ring-invalid] - 枠の色
 * @cssprop [--jimble-input-placeholder] - プレースホルダーの色
 */
export function Input(props: InputProps) {
  const {
    type = 'text',
    size = 'md',
    prefix,
    suffix,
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
    'aria-invalid': ariaInvalid,
    'aria-describedby': ariaDescribedBy,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    ...rest
  } = props

  const { ctl, controlProps } = useTextControl<HTMLInputElement>({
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
    blockComposingEnter: true,
  })

  return (
    <div
      data-jimble="input"
      data-part="base"
      data-invalid={ctl.invalid || undefined}
      data-touched={ctl.touched || undefined}
      data-disabled={rest.disabled || undefined}
      data-readonly={rest.readOnly || undefined}
      className={textWrapClasses(size, ctl.invalid, 'jb:items-center', classNames?.base, className)}
      style={style}
    >
      {prefix != null ? (
        <span data-part="prefix" className={cx(AFFIX, classNames?.prefix)}>
          {prefix}
        </span>
      ) : null}
      <input
        {...rest}
        {...controlProps}
        value={value}
        type={type}
        data-part="input"
        className={cx(TEXT_INNER, classNames?.input)}
      />
      {suffix != null ? (
        <span data-part="suffix" className={cx(AFFIX, classNames?.suffix)}>
          {suffix}
        </span>
      ) : null}
    </div>
  )
}
