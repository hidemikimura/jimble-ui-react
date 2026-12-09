import type { ChangeEvent, ComponentPropsWithRef, FocusEvent, FormEvent, ReactNode } from 'react'
import { cx } from '../../internal/cx'
import { warn } from '../../internal/env'
import { useRadioGroupContext, type RadioSize } from './radio-context'

export type RadioPart = 'base' | 'indicator' | 'label'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
const BOX: Record<RadioSize, string> = { sm: 'jb:size-3.5', md: 'jb:size-4', lg: 'jb:size-5' }
const DOT: Record<RadioSize, string> = { sm: 'jb:size-1.5', md: 'jb:size-1.5', lg: 'jb:size-2' }
const TEXT: Record<RadioSize, string> = { sm: 'jb:text-sm', md: 'jb:text-sm', lg: 'jb:text-base' }
const DISABLED =
  'jb:cursor-pointer jb:has-[:disabled]:cursor-not-allowed jb:has-[:disabled]:opacity-(--jimble-opacity-disabled,0.5)'
const ROOT = 'jimble jb:flex jb:min-h-6 jb:items-start jb:gap-2'
const INDICATOR =
  'jb:peer jb:appearance-none jb:rounded-full jb:bg-surface jb:shadow-sm jb:ring-1 jb:ring-inset jb:ring-line-control jb:cursor-[inherit] ' +
  'jb:checked:bg-primary-600 jb:checked:ring-primary-600 ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:focus-visible:outline-2 jb:focus-visible:outline-offset-2 jb:focus-visible:outline-focus'
const DOT_BASE =
  'jb:pointer-events-none jb:absolute jb:inset-0 jb:m-auto jb:hidden jb:rounded-full jb:bg-fg-on-primary jb:peer-checked:block'
// 区切った見た目（appearance="segmented"）の 1 つ分。選ばれたものは、面・枠・影・太字で示す（色だけに頼らない）
const SEGMENT: Record<RadioSize, string> = {
  sm: 'jb:px-2.5 jb:py-0.5 jb:text-sm',
  md: 'jb:px-3 jb:py-1 jb:text-sm',
  lg: 'jb:px-4 jb:py-1.5 jb:text-base',
}
const SEGMENT_BASE =
  'jimble jb:inline-flex jb:items-center jb:justify-center jb:whitespace-nowrap jb:rounded-md jb:select-none ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:has-[:focus-visible]:outline-2 ' +
  'jb:has-[:focus-visible]:outline-offset-1 jb:has-[:focus-visible]:outline-focus ' +
  'jb:text-fg-secondary jb:hover:text-fg ' +
  'jb:has-[:checked]:bg-surface jb:has-[:checked]:text-fg jb:has-[:checked]:shadow-sm jb:has-[:checked]:ring-1 ' +
  'jb:has-[:checked]:ring-inset jb:has-[:checked]:ring-line-control jb:has-[:checked]:[font-weight:var(--_t-font-weight-medium)]'

type NativeInputProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'name' | 'value' | 'checked' | 'defaultChecked' | 'size' | 'required' | 'children' | 'prefix'
>

export interface RadioProps extends NativeInputProps {
  /** このラジオが選ばれたときにグループが持つ値 */
  value: string
  /** このラジオだけ操作不可にする */
  disabled?: boolean
  /** 内部の要素に足すクラス（元の ::part() の代わり。segmented では indicator は無い） */
  classNames?: Partial<Record<RadioPart, string>>
  /** ラベル */
  children?: ReactNode
}

/**
 * ラジオ。`RadioGroup` の中で使う。ネイティブの `<input type="radio">` で、送信名・選択状態・必須はグループから受ける。
 * `ref` と、残りの props はネイティブの input に渡す。`className` は root の label に足す。
 *
 * 状態は root の data 属性で CSS から選べる: `data-checked` / `data-disabled` / `data-segmented`。
 */
export function Radio({
  value,
  disabled = false,
  onChange,
  onBlur,
  onInvalid,
  className,
  classNames,
  children,
  ...rest
}: RadioProps) {
  const group = useRadioGroupContext()
  if (!group) warn('Radio', 'RadioGroup の中で使ってください（送信名と選択はグループが管理します）。')

  const size = group?.size ?? 'md'
  const isDisabled = disabled || (group?.disabled ?? false)
  const checked = group ? group.value === value : false
  const checkedProps = group?.controlled ? { checked } : { defaultChecked: group?.defaultValue === value }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.currentTarget.checked) group?.select(value)
    onChange?.(event)
  }
  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    group?.onRadioBlur(event)
    onBlur?.(event)
  }
  const handleInvalid = (event: FormEvent<HTMLInputElement>) => {
    group?.onRadioInvalid(event)
    onInvalid?.(event)
  }

  const inputProps = {
    ...rest,
    ...checkedProps,
    type: 'radio' as const,
    name: group?.name,
    value,
    disabled: isDisabled,
    required: group?.required || undefined,
    onChange: handleChange,
    onBlur: handleBlur,
    onInvalid: handleInvalid,
  }
  const common = {
    'data-jimble': 'radio',
    'data-part': 'base',
    'data-checked': checked || undefined,
    'data-disabled': isDisabled || undefined,
  }

  if (group?.segmented) {
    return (
      <label
        {...common}
        data-segmented=""
        className={cx(SEGMENT_BASE, SEGMENT[size] ?? SEGMENT.md, DISABLED, classNames?.base, className)}
      >
        <input {...inputProps} className="jb:peer jb:sr-only" />
        <span data-part="label" className={classNames?.label}>
          {children}
        </span>
      </label>
    )
  }

  const box = BOX[size] ?? BOX.md
  return (
    <label {...common} className={cx(ROOT, DISABLED, classNames?.base, className)}>
      <span className={cx('jb:relative jb:mt-[0.1875rem] jb:inline-flex jb:shrink-0', box)}>
        <input {...inputProps} data-part="indicator" className={cx(INDICATOR, box, classNames?.indicator)} />
        <span data-part="dot" aria-hidden="true" className={cx(DOT_BASE, DOT[size] ?? DOT.md)} />
      </span>
      <span data-part="label" className={cx('jb:select-none jb:text-fg', TEXT[size] ?? TEXT.md, classNames?.label)}>
        {children}
      </span>
    </label>
  )
}
