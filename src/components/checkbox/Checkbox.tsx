import { useLayoutEffect, useState, type ChangeEvent, type ComponentPropsWithRef, type ReactNode } from 'react'
import { check, minus } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { renderIcon } from '../../internal/render-icon'
import { useToggleControl } from './toggle-control'

export type CheckboxSize = 'sm' | 'md' | 'lg'
export type CheckboxPart = 'base' | 'control' | 'label'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
const BOX: Record<CheckboxSize, string> = { sm: 'jb:size-3.5', md: 'jb:size-4', lg: 'jb:size-5' }
const ICON: Record<CheckboxSize, string> = { sm: 'jb:size-2.5', md: 'jb:size-3', lg: 'jb:size-3.5' }
const TEXT: Record<CheckboxSize, string> = { sm: 'jb:text-sm', md: 'jb:text-sm', lg: 'jb:text-base' }
const ROOT =
  'jimble jb:inline-flex jb:align-middle jb:min-h-6 jb:items-start jb:gap-2 jb:cursor-pointer ' +
  'jb:has-[:disabled]:cursor-not-allowed jb:has-[:disabled]:opacity-(--jimble-opacity-disabled,0.5)'
const INPUT =
  'jb:peer jb:appearance-none jb:rounded-sm jb:bg-surface jb:shadow-sm jb:ring-1 jb:ring-inset jb:cursor-[inherit] ' +
  'jb:checked:bg-primary-600 jb:checked:ring-primary-600 jb:indeterminate:bg-primary-600 jb:indeterminate:ring-primary-600 ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:focus-visible:outline-2 jb:focus-visible:outline-offset-2 ' +
  'jb:focus-visible:outline-focus jb:disabled:cursor-not-allowed'
const RING_DEFAULT = 'jb:ring-line-control'
const RING_INVALID = 'jb:ring-invalid'
const CHECK_ICON =
  'jb:pointer-events-none jb:absolute jb:inset-0 jb:m-auto jb:hidden jb:text-fg-on-primary jb:peer-[:checked:not(:indeterminate)]:block'
const MINUS_ICON =
  'jb:pointer-events-none jb:absolute jb:inset-0 jb:m-auto jb:hidden jb:text-fg-on-primary jb:peer-indeterminate:block'

type NativeInputProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'size' | 'checked' | 'defaultChecked' | 'onChange' | 'children' | 'prefix'
>

export interface CheckboxProps extends NativeInputProps {
  /** チェック状態（制御）。onChange と一緒に使う */
  checked?: boolean
  /** 初期のチェック状態（非制御）。フォームの reset でここに戻る */
  defaultChecked?: boolean
  /** チェック状態が変わった。第 1 引数は新しい状態 */
  onChange?: (checked: boolean, event: ChangeEvent<HTMLInputElement>) => void
  /** 部分選択の表示。ユーザーが操作するとネイティブと同様に解除される（prop が変わると再び反映） */
  indeterminate?: boolean
  /** 大きさ。既定は md */
  size?: CheckboxSize
  /** エラー表示にする（Field の外で使うとき） */
  invalid?: boolean
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<CheckboxPart, string>>
  /** ラベル。無いときは aria-label か外側の <label> で名前を付ける */
  children?: ReactNode
}

/**
 * チェックボックス。ネイティブの `<input type="checkbox">` を使い、チェック時のみ `value`（既定 "on"）を送信する。
 * `ref` と、残りの props はネイティブの input に渡す。`className` は root の label に足す。
 *
 * 状態は root の data 属性で CSS から選べる: `data-checked` / `data-indeterminate` / `data-disabled` / `data-invalid`。
 */
export function Checkbox({
  checked: checkedProp,
  defaultChecked,
  onChange,
  onBlur,
  onInvalid,
  indeterminate = false,
  size = 'md',
  invalid: invalidProp,
  required,
  disabled = false,
  id,
  ref,
  className,
  classNames,
  children,
  ...rest
}: CheckboxProps) {
  const toggle = useToggleControl({
    checked: checkedProp,
    defaultChecked,
    onChange: (next, event) => {
      setMixed(false)
      onChange?.(next, event)
    },
    onBlur,
    onInvalid,
    ref,
    id,
    required,
    invalid: invalidProp,
    describedBy: rest['aria-describedby'],
  })

  // indeterminate は prop が初期値。ユーザーの操作で解除し、prop が変わったら合わせ直す
  const [mixed, setMixed] = useState(indeterminate)
  const [prevIndeterminate, setPrevIndeterminate] = useState(indeterminate)
  if (prevIndeterminate !== indeterminate) {
    setPrevIndeterminate(indeterminate)
    setMixed(indeterminate)
  }
  const { elRef } = toggle
  useLayoutEffect(() => {
    if (elRef.current) elRef.current.indeterminate = mixed
  }, [elRef, mixed, toggle.checked])

  const box = BOX[size] ?? BOX.md
  const icon = ICON[size] ?? ICON.md
  const hasLabel = children != null && children !== false && children !== ''

  return (
    <label
      data-jimble="checkbox"
      data-part="base"
      data-checked={toggle.checked || undefined}
      data-indeterminate={mixed || undefined}
      data-disabled={disabled || undefined}
      data-invalid={toggle.invalid || undefined}
      className={cx(ROOT, classNames?.base, className)}
    >
      <span className={cx('jb:relative jb:mt-[0.1875rem] jb:inline-flex jb:shrink-0', box)}>
        <input
          {...rest}
          {...toggle.inputProps}
          type="checkbox"
          data-part="control"
          disabled={disabled}
          className={cx(INPUT, box, toggle.invalid ? RING_INVALID : RING_DEFAULT, classNames?.control)}
        />
        {renderIcon(check, cx(CHECK_ICON, icon))}
        {renderIcon(minus, cx(MINUS_ICON, icon))}
      </span>
      {hasLabel ? (
        <span data-part="label" className={cx('jb:select-none jb:text-fg', TEXT[size] ?? TEXT.md, classNames?.label)}>
          {children}
        </span>
      ) : null}
    </label>
  )
}
