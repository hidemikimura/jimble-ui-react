import type { ComponentPropsWithRef, ReactNode } from 'react'
import { check } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { warn } from '../../internal/env'
import { renderIcon } from '../../internal/render-icon'
import { OPTION, OPTION_CHECK, OPTION_DISABLED, OPTION_LABEL } from './select-classes'
import { useSelectContext } from './select-context'

export interface OptionProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'role'> {
  /** 送信される値。省略すると表示している文字（children が文字列のとき）が値になる */
  value?: string
  /** 選べない選択肢。キーボード移動でも飛ばす */
  disabled?: boolean
  /** 表示する内容 */
  children?: ReactNode
}

/** Option の実際の値（value、なければ children の文字） */
export function optionValueOf(props: Pick<OptionProps, 'value' | 'children'>): string {
  if (props.value !== undefined) return String(props.value)
  const { children } = props
  if (typeof children === 'string' || typeof children === 'number') return String(children).trim()
  return ''
}

/**
 * セレクトの選択肢（元の jimble-option）。`Select` の直接の子（Fragment・配列は可）として使う。
 * ロールは option、選択状態は aria-selected と `data-selected`。
 */
export function Option(props: OptionProps) {
  const { value: _value, disabled = false, className, children, ...rest } = props
  const ctx = useSelectContext()
  const value = optionValueOf(props)
  if (!ctx) {
    warn('Option', 'Option は Select の中で使ってください。')
    return null
  }
  // value="" と明示したもの（「使わない」などの選択肢）は正当。省略して children からも決まらないときだけ知らせる
  if (value === '' && _value === undefined) warn('Option', '値が空です。value を指定してください（children が文字列でないときは必須）。')
  const selected = ctx.value !== '' && ctx.value === value
  return (
    <div
      {...rest}
      role="option"
      data-part="option"
      data-value={value}
      data-selected={selected || undefined}
      data-disabled={disabled || undefined}
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      tabIndex={ctx.activeValue === value ? 0 : -1}
      className={cx(OPTION, disabled && OPTION_DISABLED, ctx.optionClassName, className)}
    >
      <span className={OPTION_LABEL}>{children}</span>
      {selected ? renderIcon(check, OPTION_CHECK) : null}
    </div>
  )
}
