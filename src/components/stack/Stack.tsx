import type { ComponentPropsWithRef } from 'react'
import { cx } from '../../internal/cx'
import { DEFAULT_GAP, gapCss, gapUnits } from './layout'

export type StackDirection = 'vertical' | 'horizontal'
export type StackAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline'
export type StackJustify = 'start' | 'center' | 'end' | 'between'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
const DIRECTION: Record<StackDirection, string> = {
  vertical: 'jb:flex-col',
  horizontal: 'jb:flex-row',
}
const ALIGN: Record<StackAlign, string> = {
  start: 'jb:items-start',
  center: 'jb:items-center',
  end: 'jb:items-end',
  stretch: 'jb:items-stretch',
  baseline: 'jb:items-baseline',
}
const JUSTIFY: Record<StackJustify, string> = {
  start: 'jb:justify-start',
  center: 'jb:justify-center',
  end: 'jb:justify-end',
  between: 'jb:justify-between',
}
// 元の host（display: block）と base（flex）を 1 つの要素にまとめる。
// 並べるだけの箱なので、中の文字は置いた場所の書体と色のまま（.jimble の共通の指定を打ち消す）
const BASE = 'jimble jb:flex jb:[font-family:inherit] jb:[color:inherit]'

export interface StackProps extends ComponentPropsWithRef<'div'> {
  /** 並べる向き。既定は vertical */
  direction?: StackDirection
  /** 間隔。余白の基準（--jimble-spacing、既定 4px）の何倍か（0 以上。小数も可）。既定は 4（16px） */
  gap?: number
  /** 並べる向きと直角の方向のそろえ方。省略すると stretch（縦なら幅いっぱい） */
  align?: StackAlign
  /** 並べる向きのそろえ方。between は両端にそろえて、間を均等に空ける。既定は start */
  justify?: StackJustify
  /** 収まらないときに折り返す（横のとき） */
  wrap?: boolean
}

/**
 * 子の要素を、同じ間隔で縦（または横）に並べる。フォームの項目、ボタンの並び、カードの中身など、
 * 余白をそろえたいところに使う。
 *
 * - 間隔（`gap`）は、余白の基準（`--jimble-spacing`、既定 4px）の何倍か。既定は 4（16px）。
 *   ページ全体の密度（`--jimble-spacing`）を変えると、一緒に変わる。
 * - 並べるだけで、意味（ランドマーク・リスト）は持たない。リストなら `<ul>` を使う。
 * - 中の文字の書体と色は、置いた場所のものを引き継ぐ（部品の既定の書体にしない）。
 */
export function Stack({
  direction = 'vertical',
  gap = DEFAULT_GAP,
  align,
  justify = 'start',
  wrap = false,
  className,
  style,
  children,
  ...rest
}: StackProps) {
  return (
    <div
      data-jimble="stack"
      data-part="base"
      {...rest}
      className={cx(
        BASE,
        DIRECTION[direction] ?? DIRECTION.vertical,
        align && ALIGN[align],
        JUSTIFY[justify] ?? JUSTIFY.start,
        wrap && 'jb:flex-wrap',
        className,
      )}
      // 間隔は数値（小数も可）なので、クラスではなく style で渡す
      style={{ gap: gapCss(gapUnits(gap)), ...style }}
    >
      {children}
    </div>
  )
}
