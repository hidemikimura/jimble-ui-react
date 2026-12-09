import type { ComponentPropsWithRef } from 'react'
import { cx } from '../../internal/cx'

export type SkeletonVariant = 'text' | 'rect' | 'circle'
export type SkeletonPart = 'base' | 'shape'

const MAX_LINES = 20

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
const SHAPE =
  'jb:block jb:bg-surface-sunken jb:motion-safe:animate-pulse jb:outline jb:outline-1 jb:outline-transparent'
const BLOCK_SHAPE: Record<Exclude<SkeletonVariant, 'text'>, string> = {
  rect:
    'jb:[width:var(--jimble-skeleton-width,100%)] jb:[height:var(--jimble-skeleton-height,4rem)] ' +
    'jb:[border-radius:var(--jimble-skeleton-radius,var(--_t-radius-md))]',
  circle:
    'jb:[width:var(--jimble-skeleton-width,2.5rem)] jb:[height:var(--jimble-skeleton-height,var(--jimble-skeleton-width,2.5rem))] ' +
    'jb:[border-radius:var(--jimble-skeleton-radius,9999px)]',
}
const LINE =
  'jb:[height:var(--jimble-skeleton-height,0.75rem)] jb:[border-radius:var(--jimble-skeleton-radius,var(--_t-radius-sm))]'

/** 行の数を 1〜20 の整数に収める（整数でなければ 1） */
export function skeletonLines(lines: number | undefined): number {
  return lines !== undefined && Number.isInteger(lines) ? Math.min(MAX_LINES, Math.max(1, lines)) : 1
}

export interface SkeletonProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** 形: `text`（文字の行。既定）・`rect`（四角）・`circle`（丸） */
  variant?: SkeletonVariant
  /** 行の数（`text` のとき。1〜20）。2 行以上なら最後の行は短い */
  lines?: number
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<SkeletonPart, string>>
}

/**
 * 読み込み中に、あとから出る内容と同じ形の、仮の面を出す（表の行・カード・文章）。
 * 内容が出たときに、画面がずれないようにするために使う。
 *
 * - 大きさは `--jimble-skeleton-width` / `--jimble-skeleton-height`（`rect` の既定は幅いっぱい × 4rem、丸は 2.5rem）。
 * - **読み上げには出ない**（`aria-hidden="true"`。props で渡した aria-* が優先される）。読み込み中であることは、
 *   包む要素に `aria-busy="true"` を付け、`Spinner` や `role="status"` の文字で伝える。
 * - 「視差効果を減らす」設定では、点滅しない。
 *
 * @cssprop [--jimble-skeleton-width=variant に応じる] - 幅
 * @cssprop [--jimble-skeleton-height=variant に応じる] - 高さ（`text` では 1 行の高さ）
 * @cssprop [--jimble-skeleton-radius=variant に応じる] - 角丸
 */
export function Skeleton({ variant = 'text', lines, className, classNames, ...rest }: SkeletonProps) {
  const common = {
    'data-jimble': 'skeleton',
    'data-part': 'base',
    'aria-hidden': true,
  } as const

  if (variant === 'rect' || variant === 'circle') {
    return (
      <span
        {...common}
        data-variant={variant}
        {...rest}
        className={cx('jimble jb:block', classNames?.base, className)}
      >
        <span data-part="shape" className={cx(SHAPE, BLOCK_SHAPE[variant], classNames?.shape)} />
      </span>
    )
  }

  const n = skeletonLines(lines)
  return (
    <span
      {...common}
      data-variant="text"
      {...rest}
      className={cx(
        'jimble jb:flex jb:flex-col jb:gap-2 jb:[width:var(--jimble-skeleton-width,100%)]',
        classNames?.base,
        className,
      )}
    >
      {Array.from({ length: n }, (_, i) => (
        <span
          key={i}
          data-part="shape"
          className={cx(SHAPE, LINE, n > 1 && i === n - 1 ? 'jb:w-3/5' : 'jb:w-full', classNames?.shape)}
        />
      ))}
    </span>
  )
}
