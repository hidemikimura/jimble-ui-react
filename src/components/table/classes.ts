// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
import type { TableAlign } from './types'

export const ROOT = 'jimble jb:block'
export const SCROLLER =
  'jb:relative jb:overflow-auto jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:focus-visible:outline-2 jb:focus-visible:-outline-offset-2 jb:focus-visible:outline-focus'
/** 通常: `--jimble-table-max-height` を超えると縦にスクロール */
export const SCROLLER_MAX = 'jb:[max-height:var(--jimble-table-max-height,none)]'
/** 仮想スクロール: 表の高さを決める（既定 24rem） */
export const SCROLLER_VIRTUAL = 'jb:h-[var(--jimble-table-max-height,24rem)]'
export const TABLE = 'jb:w-full jb:border-separate jb:border-spacing-0'
export const TABLE_FIXED = 'jb:table-fixed'
export const TABLE_LOADING = 'jb:opacity-(--jimble-opacity-loading,0.6)'

const PAD =
  'jb:px-[calc(var(--_t-spacing)*var(--jimble-table-cell-padding-x,3))] ' +
  'jb:py-[calc(var(--_t-spacing)*var(--jimble-table-cell-padding-y,2))]'
const DIVIDER = 'jb:shadow-[inset_0_-1px_0_var(--_t-color-line-divider)]'

export const CELL = `${PAD} ${DIVIDER} jb:min-w-0 jb:align-middle jb:text-start jb:text-sm jb:text-fg`
/** 仮想スクロール: 行の高さを固定するため、文字を 1 行に収めて省略する */
export const CELL_NOWRAP = 'jb:whitespace-nowrap jb:overflow-hidden jb:text-ellipsis'
export const ROW_HEADER = 'jb:font-semibold'
export const HEAD_CELL =
  `${PAD} ${DIVIDER} jb:align-middle jb:text-start jb:text-sm jb:font-semibold jb:whitespace-nowrap ` +
  'jb:bg-(--jimble-table-header-bg,var(--_t-color-surface-muted)) jb:text-(--jimble-table-header-text,var(--_t-color-fg-muted))'
export const STICKY = 'jb:sticky jb:top-0 jb:z-[1]'

export const ALIGN: Record<TableAlign, string> = {
  start: '',
  center: 'jb:text-center',
  end: 'jb:text-end jb:tabular-nums',
}

export const ROW_HOVER = 'jb:hover:bg-(--jimble-table-row-hover-bg,var(--_t-color-surface-muted))'
export const ROW_STRIPE = 'jb:bg-surface-muted'
export const ROW_SELECTED = 'jb:bg-surface-accent'

/** 行頭の選択の列。本文のセルと同じ余白・区切り線 */
export const SELECT_CELL = `${PAD} ${DIVIDER} jb:pe-0 jb:align-middle jb:leading-[0]`
/** 選択の列の幅（table-fixed でも潰れないよう、余白 + チェックボックスの幅） */
export const SELECT_COL = 'jb:w-[calc(var(--_t-spacing)*var(--jimble-table-cell-padding-x,3)_+_0.875rem)]'

export const SORT_BUTTON =
  'jb:inline-flex jb:items-center jb:gap-1 jb:rounded-sm jb:font-[inherit] jb:text-[length:inherit] jb:cursor-pointer ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:focus-visible:outline-2 jb:focus-visible:outline-offset-2 ' +
  'jb:focus-visible:outline-focus jb:hover:text-fg'
export const SORT_BUTTON_END = 'jb:flex-row-reverse'

export const EMPTY = 'jb:px-4 jb:py-8 jb:text-center jb:text-sm jb:text-fg-muted'
export const LOADING =
  'jb:pointer-events-none jb:absolute jb:inset-0 jb:grid jb:place-items-center jb:text-icon-accent'

export const CHECKBOX_WRAP = 'jb:relative jb:inline-flex jb:shrink-0 jb:size-3.5 jb:align-middle'
export const CHECKBOX =
  'jb:peer jb:size-3.5 jb:appearance-none jb:cursor-pointer jb:rounded-sm jb:bg-surface jb:shadow-sm jb:ring-1 jb:ring-inset jb:ring-line-control ' +
  'jb:checked:bg-primary-600 jb:checked:ring-primary-600 jb:indeterminate:bg-primary-600 jb:indeterminate:ring-primary-600 ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:focus-visible:outline-2 jb:focus-visible:outline-offset-2 jb:focus-visible:outline-focus'
export const CHECK_ICON =
  'jb:pointer-events-none jb:absolute jb:inset-0 jb:m-auto jb:hidden jb:size-2.5 jb:text-fg-on-primary jb:peer-[:checked:not(:indeterminate)]:block'
export const MINUS_ICON =
  'jb:pointer-events-none jb:absolute jb:inset-0 jb:m-auto jb:hidden jb:size-2.5 jb:text-fg-on-primary jb:peer-indeterminate:block'
