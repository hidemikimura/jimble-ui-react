import type { ComponentPropsWithRef } from 'react'
import { cx } from '../../internal/cx'
import { DEFAULT_GAP, gapCss, gapUnits } from '../stack/layout'

/** CSS の長さとして使ってよい値か（`16rem`・`240px`・`20ch` など。式や var() は受け付けない） */
const LENGTH = /^\d+(\.\d+)?(px|rem|em|ch|%)$/

// 元の host（display: block）と base（grid）を 1 つの要素にまとめる。
// 並べるだけの箱なので、中の文字は置いた場所の書体と色のまま（.jimble の共通の指定を打ち消す）
const BASE = 'jimble jb:grid jb:[font-family:inherit] jb:[color:inherit]'

export interface GridProps extends ComponentPropsWithRef<'div'> {
  /** 列の数（1 以上の整数）。既定は 1 */
  columns?: number
  /** 列の最小の幅（`16rem` など）。付けると、画面の幅に合わせて列の数が変わる（columns より優先） */
  minColumnWidth?: string
  /** 間隔。余白の基準（--jimble-spacing、既定 4px）の何倍か（0 以上。小数も可）。既定は 4（16px） */
  gap?: number
}

/** 列の指定（grid-template-columns）を決める */
export function gridTemplate(columns: number, minColumnWidth: string | undefined): string {
  const min = minColumnWidth?.trim()
  // 狭い画面でははみ出さないよう、最小の幅を箱の幅で抑える
  if (min && LENGTH.test(min)) return `repeat(auto-fit, minmax(min(${min}, 100%), 1fr))`
  const n = Number.isInteger(columns) && columns >= 1 ? columns : 1
  return `repeat(${n}, minmax(0, 1fr))`
}

/**
 * 子の要素を、同じ間隔の格子に並べる。数字のカード、カードの一覧、2 列のフォームなどに使う。
 *
 * - `columns` で列の数を決める（既定 1）。
 * - `minColumnWidth` を付けると、その幅を下回らない範囲で、入るだけの列に並べる
 *   （画面の幅に合わせて列の数が変わる。`columns` より優先する）。狭い画面では 1 列になる。
 * - 間隔（`gap`）は、余白の基準（`--jimble-spacing`、既定 4px）の何倍か。既定は 4（16px）。
 * - 並べるだけで、意味は持たない。中の文字の書体と色は、置いた場所のものを引き継ぐ。
 */
export function Grid({
  columns = 1,
  minColumnWidth,
  gap = DEFAULT_GAP,
  className,
  style,
  children,
  ...rest
}: GridProps) {
  return (
    <div
      data-jimble="grid"
      data-part="base"
      {...rest}
      className={cx(BASE, className)}
      // 列の数・間隔は任意の値なので、クラスではなく style で渡す
      style={{
        gridTemplateColumns: gridTemplate(columns, minColumnWidth),
        gap: gapCss(gapUnits(gap)),
        ...style,
      }}
    >
      {children}
    </div>
  )
}
