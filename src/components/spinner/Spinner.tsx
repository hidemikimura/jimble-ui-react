import type { ComponentPropsWithRef } from 'react'
import { useTranslate } from '../../i18n'
import { spinner } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { renderIcon } from '../../internal/render-icon'

export type SpinnerSize = 'sm' | 'md' | 'lg'
export type SpinnerVariant = 'current' | 'primary'
export type SpinnerPart = 'base' | 'icon'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
const SIZE: Record<SpinnerSize, string> = {
  sm: 'jb:[--_size:var(--jimble-spinner-size,calc(var(--_t-spacing)*4))]',
  md: 'jb:[--_size:var(--jimble-spinner-size,calc(var(--_t-spacing)*6))]',
  lg: 'jb:[--_size:var(--jimble-spinner-size,calc(var(--_t-spacing)*10))]',
}
const VARIANT: Record<SpinnerVariant, string> = {
  current: 'jb:text-inherit',
  primary: 'jb:text-icon-accent',
}
const ICON = 'jb:block jb:size-(--_size) jb:motion-safe:animate-spin jb:motion-reduce:animate-pulse'

export interface SpinnerProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** 大きさ: 1 / 1.5 / 2.5rem。既定は md */
  size?: SpinnerSize
  /** 色。`current`（文字色。既定）または `primary` */
  variant?: SpinnerVariant
  /** 読み上げる文字。未指定なら「読み込み中」（辞書で変更できる） */
  label?: string
  /** 読み上げから外す（隣に同じ意味の文字があるとき） */
  decorative?: boolean
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<SpinnerPart, string>>
}

/**
 * 読み込み中を示すスピナー。既定では「読み込み中」を `role="status"` で伝える。
 * すぐ隣に「読み込み中…」などの文字があるときは、`decorative` で読み上げから外す。
 *
 * @cssprop [--jimble-spinner-size] - 大きさ
 */
export function Spinner({
  size = 'md',
  variant = 'current',
  label,
  decorative = false,
  className,
  classNames,
  ...rest
}: SpinnerProps) {
  const t = useTranslate()
  return (
    <span
      role={decorative ? undefined : 'status'}
      data-jimble="spinner"
      data-part="base"
      {...rest}
      className={cx(
        'jimble jb:inline-flex jb:align-middle jb:leading-none',
        SIZE[size] ?? SIZE.md,
        VARIANT[variant] ?? VARIANT.current,
        classNames?.base,
        className,
      )}
    >
      <span data-part="icon" aria-hidden="true" className={cx('jb:inline-flex', classNames?.icon)}>
        {renderIcon(spinner, ICON)}
      </span>
      {decorative ? null : <span className="jb:sr-only">{label || t('common.loading')}</span>}
    </span>
  )
}
