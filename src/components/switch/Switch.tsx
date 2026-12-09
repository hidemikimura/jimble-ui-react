import type { ChangeEvent, ComponentPropsWithRef, ReactNode } from 'react'
import { cx } from '../../internal/cx'
import { useToggleControl } from '../checkbox/toggle-control'

export type SwitchSize = 'sm' | 'md' | 'lg'
export type SwitchPart = 'base' | 'control' | 'track' | 'thumb' | 'label'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
const TRACK_SIZE: Record<SwitchSize, string> = { sm: 'jb:h-5 jb:w-9', md: 'jb:h-6 jb:w-11', lg: 'jb:h-7 jb:w-14' }
const THUMB_SIZE: Record<SwitchSize, string> = {
  sm: 'jb:size-4 jb:peer-checked:translate-x-4',
  md: 'jb:size-5 jb:peer-checked:translate-x-5',
  lg: 'jb:size-6 jb:peer-checked:translate-x-7',
}
const TEXT: Record<SwitchSize, string> = { sm: 'jb:text-sm', md: 'jb:text-sm', lg: 'jb:text-base' }
const ROOT =
  'jimble jb:inline-flex jb:align-middle jb:min-h-6 jb:items-center jb:gap-3 jb:cursor-pointer ' +
  'jb:has-[:disabled]:cursor-not-allowed jb:has-[:disabled]:opacity-(--jimble-opacity-disabled,0.5)'
const TRACK =
  'jb:absolute jb:inset-0 jb:rounded-full jb:bg-surface-track jb:ring-1 jb:ring-inset jb:transition-colors ' +
  'jb:peer-checked:bg-primary-600 jb:peer-checked:ring-primary-600 ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:peer-focus-visible:outline-2 ' +
  'jb:peer-focus-visible:outline-offset-2 jb:peer-focus-visible:outline-focus'
const THUMB =
  'jb:pointer-events-none jb:absolute jb:top-0.5 jb:left-0.5 jb:rounded-full jb:shadow-sm jb:ring-1 jb:ring-(--_thumb-ring) ' +
  'jb:[--_thumb-ring:var(--jimble-switch-thumb-ring,color-mix(in_oklab,var(--_t-color-fg)_12%,transparent))] ' +
  'jb:[background-color:var(--jimble-switch-thumb-bg,var(--_t-color-surface))] ' +
  'jb:transition-transform jb:motion-reduce:transition-none'

type NativeInputProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'role' | 'size' | 'checked' | 'defaultChecked' | 'onChange' | 'children' | 'prefix'
>

export interface SwitchProps extends NativeInputProps {
  /** オン/オフ（制御）。onChange と一緒に使う */
  checked?: boolean
  /** 初期のオン/オフ（非制御）。フォームの reset でここに戻る */
  defaultChecked?: boolean
  /** 状態が変わった。第 1 引数は新しい状態 */
  onChange?: (checked: boolean, event: ChangeEvent<HTMLInputElement>) => void
  /** 大きさ。既定は md */
  size?: SwitchSize
  /** エラー表示にする（Field の外で使うとき） */
  invalid?: boolean
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<SwitchPart, string>>
  /** ラベル（状態ではなく設定の名前）。無いときは aria-label で名前を付ける */
  children?: ReactNode
}

/**
 * オン/オフのスイッチ。ネイティブの `<input type="checkbox" role="switch">` を使い、オン時のみ `value`（既定 "on"）を送信する。
 * `ref` と、残りの props はネイティブの input に渡す。`className` は root の label に足す。
 *
 * 状態は root の data 属性で CSS から選べる: `data-checked` / `data-disabled` / `data-invalid`。
 * 強制色モードの指定は `switch.css` にある。
 *
 * @cssprop [--jimble-switch-thumb-bg=var(--jimble-color-surface)] - つまみ（丸）の塗り
 * @cssprop [--jimble-switch-thumb-ring=文字色の 12%] - つまみの縁の色
 */
export function Switch({
  checked: checkedProp,
  defaultChecked,
  onChange,
  onBlur,
  onInvalid,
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
}: SwitchProps) {
  const toggle = useToggleControl({
    checked: checkedProp,
    defaultChecked,
    onChange,
    onBlur,
    onInvalid,
    ref,
    id,
    required,
    invalid: invalidProp,
    describedBy: rest['aria-describedby'],
  })
  const hasLabel = children != null && children !== false && children !== ''

  return (
    <label
      data-jimble="switch"
      data-part="base"
      data-checked={toggle.checked || undefined}
      data-disabled={disabled || undefined}
      data-invalid={toggle.invalid || undefined}
      className={cx(ROOT, classNames?.base, className)}
    >
      <span className={cx('jb:relative jb:inline-flex jb:shrink-0', TRACK_SIZE[size] ?? TRACK_SIZE.md)}>
        <input
          {...rest}
          {...toggle.inputProps}
          type="checkbox"
          role="switch"
          data-part="control"
          disabled={disabled}
          className={cx('jb:peer jb:sr-only', classNames?.control)}
        />
        <span
          data-part="track"
          aria-hidden="true"
          className={cx(TRACK, toggle.invalid ? 'jb:ring-invalid' : 'jb:ring-line-control', classNames?.track)}
        />
        <span
          data-part="thumb"
          aria-hidden="true"
          className={cx(THUMB, THUMB_SIZE[size] ?? THUMB_SIZE.md, classNames?.thumb)}
        />
      </span>
      {hasLabel ? (
        <span data-part="label" className={cx('jb:select-none jb:text-fg', TEXT[size] ?? TEXT.md, classNames?.label)}>
          {children}
        </span>
      ) : null}
    </label>
  )
}
