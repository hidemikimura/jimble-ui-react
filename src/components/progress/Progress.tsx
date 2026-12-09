import type { ComponentPropsWithRef } from 'react'
import { cx } from '../../internal/cx'

export type ProgressVariant = 'primary' | 'success' | 'warning' | 'danger'
export type ProgressSize = 'sm' | 'md'
export type ProgressPart = 'base' | 'header' | 'label' | 'value' | 'track' | 'fill'

const DEFAULT_MAX = 100

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
// 公開変数 --jimble-progress-fill を書けば、そちらが勝つ（既定は variant の色）。
// 溝との対比（3:1）を、ライト・ダークの両方で満たすよう、文字の色（700 / ダークは 300）を使う
const FILL: Record<ProgressVariant, string> = {
  primary: 'jb:[background-color:var(--jimble-progress-fill,var(--_t-color-fg-accent))]',
  success: 'jb:[background-color:var(--jimble-progress-fill,var(--_t-color-fg-success))]',
  warning: 'jb:[background-color:var(--jimble-progress-fill,var(--_t-color-fg-warning))]',
  danger: 'jb:[background-color:var(--jimble-progress-fill,var(--_t-color-fg-danger))]',
}
const TRACK: Record<ProgressSize, string> = { sm: 'jb:h-1', md: 'jb:h-2' }
const TRACK_BASE =
  'jb:relative jb:overflow-hidden jb:rounded-full jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:[background-color:var(--jimble-progress-track,var(--_t-color-surface-track))]'

/** 正した終わりの値（正の数でなければ 100） */
export function progressMax(max: number | undefined): number {
  return max !== undefined && Number.isFinite(max) && max > 0 ? max : DEFAULT_MAX
}

/** 正した今の値（0〜max に収める）。不確定なら undefined */
export function progressNow(value: number | null | undefined, max: number): number | undefined {
  if (value === undefined || value === null || !Number.isFinite(value)) return undefined
  return Math.min(max, Math.max(0, value))
}

/** 割合（0〜100 の整数）。不確定なら undefined */
export function progressPercent(value: number | null | undefined, max?: number): number | undefined {
  const m = progressMax(max)
  const now = progressNow(value, m)
  return now === undefined ? undefined : Math.round((now / m) * 100)
}

export interface ProgressProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** 進み具合（0〜max）。付けない（undefined / null）と不確定 */
  value?: number | null
  /** 終わりの値。既定は 100（正の数でなければ 100） */
  max?: number
  /** 名前（棒の上に表示し、progressbar の名前にもなる）。無いときは `aria-label` を付ける */
  label?: string
  /** 色。既定は primary */
  variant?: ProgressVariant
  /** 棒の太さ 4 / 8px。既定は md */
  size?: ProgressSize
  /** 棒の上の右に割合（`45%`）を出す */
  showValue?: boolean
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<ProgressPart, string>>
}

/**
 * 処理の進み具合を、横の棒で示す（ファイルの取り込み・一括の処理・設定の完了の度合い）。
 *
 * - `value`（0〜`max`）を渡すと、その割合だけ棒を満たす。
 * - `value` を付けないと、終わりの分からない進み具合（不確定。root に `data-indeterminate`）になり、棒が動き続ける
 *   （「視差効果を減らす」設定では、動かずに点滅する）。動きは `progress.css`。
 * - **名前が要る**: `label`（棒の上に表示する）か、`aria-label`。
 * - root が `role="progressbar"` と `aria-valuenow` などを持つ。
 * - 数秒で終わる処理には `Spinner` を使う。
 *
 * @cssprop [--jimble-progress-fill=variant に応じる] - 満たされた部分の色
 * @cssprop [--jimble-progress-track=var(--jimble-color-surface-track)] - 溝の色
 */
export function Progress({
  value,
  max,
  label,
  variant = 'primary',
  size = 'md',
  showValue = false,
  className,
  classNames,
  ...rest
}: ProgressProps) {
  const m = progressMax(max)
  const now = progressNow(value, m)
  const percent = progressPercent(value, m)
  const indeterminate = percent === undefined
  const showHeader = !!label || (showValue && !indeterminate)

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={m}
      aria-valuenow={now}
      aria-label={label || undefined}
      data-jimble="progress"
      data-part="base"
      data-indeterminate={indeterminate ? '' : undefined}
      {...rest}
      className={cx('jimble jb:flex jb:flex-col jb:gap-1.5', classNames?.base, className)}
    >
      {showHeader ? (
        <div
          data-part="header"
          className={cx('jb:flex jb:items-baseline jb:justify-between jb:gap-3 jb:text-sm', classNames?.header)}
        >
          <span
            data-part="label"
            aria-hidden="true"
            className={cx('jb:text-fg jb:[font-weight:var(--_t-font-weight-medium)]', classNames?.label)}
          >
            {label}
          </span>
          {showValue && !indeterminate ? (
            <span
              data-part="value"
              aria-hidden="true"
              className={cx('jb:tabular-nums jb:text-fg-muted', classNames?.value)}
            >
              {percent}%
            </span>
          ) : null}
        </div>
      ) : null}
      <div data-part="track" className={cx(TRACK_BASE, TRACK[size] ?? TRACK.md, classNames?.track)}>
        <div
          data-part="fill"
          className={cx(
            'jb:h-full jb:rounded-full',
            FILL[variant] ?? FILL.primary,
            !indeterminate && 'jb:transition-[width] jb:duration-200 jb:motion-reduce:transition-none',
            classNames?.fill,
          )}
          style={indeterminate ? undefined : { width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
