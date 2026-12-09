import type { ComponentPropsWithRef } from 'react'
import type { IconDef } from '../../icons/types'
import { cx } from '../../internal/cx'

export type IconSize = 'sm' | 'md' | 'lg' | 'xl'

const SIZE: Record<IconSize, string> = {
  sm: 'jb:[--_size:var(--jimble-icon-size,1rem)]',
  md: 'jb:[--_size:var(--jimble-icon-size,1.25rem)]',
  lg: 'jb:[--_size:var(--jimble-icon-size,1.5rem)]',
  xl: 'jb:[--_size:var(--jimble-icon-size,2rem)]',
}

export interface IconProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** アイコン（`import { check } from '@hidemikimura/jimble-ui-react/icons'`）。独自の IconDef も渡せる */
  icon: IconDef
  /** 大きさ: 1 / 1.25 / 1.5 / 2rem。既定は md */
  size?: IconSize
  /** 読み上げる文字。付けなければ装飾として扱う（意味を持つアイコンには必ず付ける） */
  label?: string
}

/**
 * アイコン。色は周りの文字色（`currentColor`）に従う。
 * `label` を付けると、その文字で読み上げられる（`role="img"`）。
 *
 * @cssprop [--jimble-icon-size] - 大きさ
 */
export function Icon({ icon, size = 'md', label, className, ...rest }: IconProps) {
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      data-jimble="icon"
      data-part="base"
      {...rest}
      className={cx(
        'jimble jb:inline-flex jb:align-middle jb:leading-none jb:text-inherit',
        SIZE[size] ?? SIZE.md,
        className,
      )}
    >
      <svg
        className="jb:block jb:size-(--_size)"
        viewBox={icon.viewBox}
        fill={icon.fill}
        aria-hidden="true"
        focusable="false"
        // body は同梱または利用者がコードで渡した静的な SVG 文字列（入力値を入れないこと）
        dangerouslySetInnerHTML={{ __html: icon.body }}
      />
    </span>
  )
}
