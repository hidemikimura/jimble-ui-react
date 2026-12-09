import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cx } from '../../internal/cx'

export type BadgeVariant = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
export type BadgeSize = 'sm' | 'md'
export type BadgePart = 'base' | 'prefix' | 'label' | 'dot'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
// 各 variant は、既定の色を private 変数（--_bg など）で持つ。公開変数 `--jimble-badge-*` を書くと、そちらが勝つ。
// 枠の色（--_rc）は、20% の透明度で使う（元のクラスと同じ）。
const VARIANT: Record<BadgeVariant, string> = {
  neutral:
    'jb:[--_bg:var(--_t-color-surface-sunken)] jb:[--_fg:var(--_t-color-fg-secondary)] jb:[--_rc:var(--_t-color-line-control)]',
  primary:
    'jb:[--_bg:var(--_t-color-surface-accent)] jb:[--_fg:var(--_t-color-fg-accent)] jb:[--_rc:var(--_t-color-icon-accent)]',
  success:
    'jb:[--_bg:var(--_t-color-surface-success)] jb:[--_fg:var(--_t-color-fg-success)] jb:[--_rc:var(--_t-color-icon-success)]',
  warning:
    'jb:[--_bg:var(--_t-color-surface-warning)] jb:[--_fg:var(--_t-color-fg-warning)] jb:[--_rc:var(--_t-color-icon-warning)]',
  danger:
    'jb:[--_bg:var(--_t-color-surface-danger)] jb:[--_fg:var(--_t-color-fg-danger)] jb:[--_rc:var(--_t-color-icon-danger)]',
  info: 'jb:[--_bg:var(--_t-color-surface-info)] jb:[--_fg:var(--_t-color-fg-info)] jb:[--_rc:var(--_t-color-icon-info)]',
}
const SIZE: Record<BadgeSize, string> = {
  sm: 'jb:px-1.5 jb:py-0.5 jb:text-xs jb:gap-1',
  md: 'jb:px-2 jb:py-1 jb:text-sm jb:gap-1.5',
}
// 元の host（inline-block + vertical-align: middle）と base（inline-flex）を 1 つの要素にまとめる
const BASE =
  'jimble jb:align-middle jb:bg-(--jimble-badge-bg,var(--_bg)) jb:[color:var(--jimble-badge-text,var(--_fg))] ' +
  'jb:[--_ring:var(--jimble-badge-border,color-mix(in_oklab,var(--_rc)_20%,transparent))] ' +
  'jb:inline-flex jb:items-center jb:whitespace-nowrap jb:font-medium jb:ring-1 jb:ring-inset jb:ring-(--_ring) ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:[border-radius:var(--jimble-badge-radius,var(--_t-radius-md))]'
const DOT =
  'jb:size-1.5 jb:shrink-0 jb:rounded-full jb:[background-color:var(--jimble-badge-dot-color,currentColor)]'

export interface BadgeProps extends Omit<ComponentPropsWithRef<'span'>, 'prefix'> {
  /** 意味（トーン）。未知の値は neutral にフォールバックする */
  variant?: BadgeVariant
  /** 大きさ。既定は md */
  size?: BadgeSize
  /** ラベルの前に、色の丸を出す（読み上げには含めない） */
  dot?: boolean
  /** ラベルの前のアイコンなど（元の prefix スロット） */
  prefix?: ReactNode
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<BadgePart, string>>
}

/**
 * 状態やカテゴリを示す小さなラベル。色だけで意味を伝えないよう、必ず文字を含めること。
 *
 * 色は variant で選ぶほか、`--jimble-badge-bg` / `-text` / `-border` で自由に決められる（予約の状態や、
 * テナントが選んだラベルの色など）。文字と背景のコントラスト（4.5:1）は、色を決める側で確かめること。
 * `dot` を付けると、ラベルの前に、文字色の小さな丸を出す。
 *
 * @cssprop [--jimble-badge-radius=var(--jimble-radius-md)] - 角丸
 * @cssprop [--jimble-badge-bg=variant に応じる] - 背景色
 * @cssprop [--jimble-badge-text=variant に応じる] - 文字色
 * @cssprop [--jimble-badge-border=variant に応じる] - 枠の色
 * @cssprop [--jimble-badge-dot-color=文字色] - `dot` の丸の色
 */
export function Badge({
  variant = 'neutral',
  size = 'md',
  dot = false,
  prefix,
  className,
  classNames,
  children,
  ...rest
}: BadgeProps) {
  const known = variant in VARIANT ? variant : 'neutral'
  return (
    <span
      data-jimble="badge"
      data-part="base"
      data-variant={known}
      {...rest}
      className={cx(
        BASE,
        VARIANT[known],
        SIZE[size] ?? SIZE.md,
        classNames?.base,
        className,
      )}
    >
      {dot ? <span data-part="dot" aria-hidden="true" className={cx(DOT, classNames?.dot)} /> : null}
      {prefix != null && prefix !== false ? (
        <span data-part="prefix" className={cx('jb:inline-flex', classNames?.prefix)}>
          {prefix}
        </span>
      ) : null}
      <span data-part="label" className={classNames?.label}>
        {children}
      </span>
    </span>
  )
}
