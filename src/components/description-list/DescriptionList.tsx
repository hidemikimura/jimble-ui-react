import { createContext, useContext, type ComponentPropsWithRef, type ReactNode } from 'react'
import { cx } from '../../internal/cx'

export type DescriptionListLayout = 'horizontal' | 'vertical'
export type DescriptionItemPart = 'label' | 'value'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
// 元の host（display: grid、1 列）。広い画面（40rem 以上）の horizontal は 2 列。
const LIST = 'jimble jb:grid jb:grid-cols-1'
const LIST_HORIZONTAL =
  'jb:sm:grid-cols-[minmax(8rem,var(--jimble-description-label-width,max-content))_1fr]'
// 項目は自分の箱を持たず（display: contents）、項目名と値をそのまま親のグリッドに参加させる
const ITEM = 'jb:contents'
const CELL = 'jb:px-[calc(var(--_t-spacing)*4)] jb:py-[calc(var(--_t-spacing)*3)]'
const DIVIDER = 'jb:shadow-[inset_0_-1px_0_var(--_t-color-line-divider)]'
// 縦に並ぶとき（狭い画面、または vertical）は、項目名の下の余白と区切り線を消す
// （vertical では区切り線のクラス自体を付けない。同じ要素で shadow の指定がぶつからないように）
const LABEL_STACKED_NARROW = cx(DIVIDER, 'jb:max-sm:pb-0 jb:max-sm:shadow-none')
const LABEL_STACKED = 'jb:pb-0'
const LABEL = 'jb:text-sm jb:font-medium jb:text-fg-muted'
const VALUE = 'jb:text-sm jb:text-fg'

const LayoutContext = createContext<DescriptionListLayout>('horizontal')

export interface DescriptionListProps extends ComponentPropsWithRef<'dl'> {
  /** horizontal（広い画面で 2 列）/ vertical（常に縦）。既定は horizontal */
  layout?: DescriptionListLayout
}

/**
 * 項目名と値の一覧（詳細画面など）。`DescriptionItem` を並べる。ネイティブの `<dl>` / `<dt>` / `<dd>` で描く。
 * 広い画面では項目名を左の列に、狭い画面では値の上に置く（`layout="vertical"` で常に縦）。
 *
 * @cssprop [--jimble-description-label-width=max-content(最小 8rem)] - 項目名の列の幅
 */
export function DescriptionList({
  layout = 'horizontal',
  className,
  children,
  ...rest
}: DescriptionListProps) {
  const known: DescriptionListLayout = layout === 'vertical' ? 'vertical' : 'horizontal'
  return (
    <dl
      data-jimble="description-list"
      data-layout={known}
      {...rest}
      className={cx(LIST, known === 'horizontal' && LIST_HORIZONTAL, className)}
    >
      <LayoutContext.Provider value={known}>{children}</LayoutContext.Provider>
    </dl>
  )
}

export interface DescriptionItemProps extends ComponentPropsWithRef<'div'> {
  /** 項目名（元の label 属性・label スロット） */
  label?: ReactNode
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<DescriptionItemPart, string>>
}

/**
 * 一覧の 1 項目。項目名は `label`、値は `children`。
 * `<div>`（display: contents）の中に `<dt>` と `<dd>` を置く（`<dl>` の中で組をまとめる正しい書き方）。
 */
export function DescriptionItem({
  label,
  className,
  classNames,
  children,
  ...rest
}: DescriptionItemProps) {
  const layout = useContext(LayoutContext)
  return (
    <div data-jimble="description-item" {...rest} className={cx(ITEM, className)}>
      <dt
        data-part="label"
        className={cx(
          CELL,
          LABEL,
          layout === 'vertical' ? LABEL_STACKED : LABEL_STACKED_NARROW,
          classNames?.label,
        )}
      >
        {label}
      </dt>
      <dd data-part="value" className={cx(CELL, DIVIDER, VALUE, classNames?.value)}>
        {children}
      </dd>
    </div>
  )
}
