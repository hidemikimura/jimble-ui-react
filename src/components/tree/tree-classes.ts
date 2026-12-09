// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
// 元の jimble-tree.ts / jimble-tree-item.ts / tree.host.css から移植。

/** 木（role="tree"）。ul の既定の余白・印を消す */
export const TREE = 'jimble jb:m-0 jb:flex jb:list-none jb:flex-col jb:p-0'
/** 項目（role="treeitem"）。フォーカスの印は行に描く */
export const ITEM = 'jb:block jb:outline-none'

// 行: 項目（li）のフォーカス（:focus-visible）に連動してリングを出す。入れ子の項目に広がらないよう、直接の子だけ
export const ROW =
  'jb:flex jb:min-h-8 jb:items-center jb:gap-1.5 jb:rounded-md jb:px-1.5 jb:py-1 jb:text-sm jb:select-none jb:cursor-default ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:[li:focus-visible>&]:outline-2 ' +
  'jb:[li:focus-visible>&]:-outline-offset-2 jb:[li:focus-visible>&]:outline-focus'
export const ROW_HOVER = 'jb:hover:bg-item-hover'
export const ROW_IDLE = 'jb:text-fg'
export const ROW_SELECTED = 'jb:bg-surface-accent jb:text-fg-accent jb:font-medium'
export const ROW_DISABLED = 'jb:opacity-(--jimble-opacity-disabled,0.5)'

export const TOGGLE =
  'jb:inline-flex jb:size-5 jb:shrink-0 jb:items-center jb:justify-center jb:rounded jb:text-fg-muted jb:cursor-pointer ' +
  'jb:hover:[background-color:var(--jimble-icon-button-hover-bg,var(--_t-color-surface-sunken))]'
export const TOGGLE_EMPTY = 'jb:inline-flex jb:size-5 jb:shrink-0'
export const TOGGLE_LOADING = 'jb:inline-flex jb:size-5 jb:shrink-0 jb:items-center jb:justify-center jb:text-fg-muted'
export const CHEVRON = 'jb:size-3.5 jb:transition-transform jb:motion-reduce:transition-none'
export const CHEVRON_OPEN = 'jb:size-3.5 jb:transition-transform jb:motion-reduce:transition-none jb:rotate-90'
export const SPINNER = 'jb:size-3.5 jb:motion-safe:animate-spin'

export const BOX =
  'jb:inline-flex jb:size-4 jb:shrink-0 jb:items-center jb:justify-center jb:rounded-sm jb:shadow-sm jb:ring-1 jb:ring-inset ' +
  'jb:outline jb:outline-1 jb:outline-transparent'
export const BOX_ON = 'jb:bg-primary-600 jb:ring-primary-600 jb:text-fg-on-primary'
export const BOX_OFF = 'jb:bg-surface jb:ring-line-control'
export const BOX_ICON = 'jb:size-3'

export const ICON = 'jb:inline-flex jb:shrink-0 jb:text-fg-muted'
export const LABEL = 'jb:min-w-0 jb:flex-1 jb:truncate'
export const END = 'jb:inline-flex jb:shrink-0'

// 子の項目の字下げ: 子は親の group の中にあるので、group の余白が階層ごとに積み重なる。
// 階層の線（guides）は、開閉の印の中央の真下に、group の左の線として描く
export const GROUP =
  'jb:my-0 jb:me-0 jb:pe-0 jb:list-none jb:ms-[0.875rem] jb:ps-[calc(var(--jimble-tree-indent,1.25rem)_-_0.875rem_-_1px)] ' +
  'jb:border-0 jb:border-s jb:border-solid jb:border-transparent jb:data-guides:border-line-divider'
