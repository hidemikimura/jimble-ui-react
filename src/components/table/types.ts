import type { ReactNode } from 'react'

export type TableAlign = 'start' | 'center' | 'end'
export type SortDirection = 'ascending' | 'descending'

/** 並べ替えの状態（どの列を、どちら向きに） */
export interface TableSort {
  /** 列の key */
  key: string
  direction: SortDirection
}

/** 列の定義 */
export interface TableColumn<T> {
  /** 行のデータの、この列の値のキー（並べ替えの key にもなる） */
  key: string
  /** 見出し */
  label: ReactNode
  /** 列の幅（CSS の幅。例: `8rem`・`20%`）。省略すると内容に合わせる（virtual では均等） */
  width?: string
  /** 横位置。end は右寄せ・等幅数字 */
  align?: TableAlign
  /** 行見出し（`<th scope="row">`）の列にする。選択のチェックボックスの名前にも使う */
  header?: boolean
  /** 見出しを並べ替えのボタンにする（並べ替え自体は、onSortChange を受けて利用者が行う） */
  sortable?: boolean
  /** セルの中身を作る（元のスロットの代わり）。省略すると `row[key]` を文字にする */
  render?: (row: T, index: number) => ReactNode
}

export type TablePart =
  | 'base'
  | 'scroller'
  | 'table'
  | 'header'
  | 'headerCell'
  | 'sortButton'
  | 'body'
  | 'row'
  | 'cell'
  | 'select'
  | 'empty'
  | 'loading'
