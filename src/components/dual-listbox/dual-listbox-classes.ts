// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
// 元の jimble-dual-listbox.ts と dual-listbox.host.css から移植。

/** root（元の :host { display: block; width: var(--jimble-input-width, auto) } と base） */
export const ROOT = 'jimble jb:block jb:w-(--jimble-input-width,auto)'
export const BASE = 'jb:flex jb:flex-col jb:gap-3 jb:@container'
export const LAYOUT = 'jb:flex jb:flex-col jb:gap-3 jb:@[36rem]:flex-row jb:@[36rem]:items-stretch'

export const PANEL = 'jb:flex jb:min-w-0 jb:flex-1 jb:flex-col jb:gap-2'
export const PANEL_TITLE = 'jb:text-sm jb:font-semibold'
export const LIST_WRAP = 'jb:[--_h:var(--jimble-dual-listbox-height,16rem)]'

export const LIST =
  'jb:h-(--_h) jb:overflow-auto jb:rounded-md jb:border jb:border-line-control jb:bg-surface ' +
  'jb:forced-colors:outline jb:forced-colors:outline-1 jb:forced-colors:[outline-color:CanvasText]'
export const EMPTY = 'jb:flex jb:items-center jb:justify-center jb:px-3 jb:text-sm jb:text-fg-muted'

export const ROW =
  'jb:flex jb:w-full jb:items-center jb:justify-between jb:gap-2 jb:border-b jb:border-line-divider jb:px-3 jb:py-2 ' +
  'jb:text-sm jb:text-fg jb:select-none jb:cursor-default jb:outline jb:outline-1 jb:outline-transparent jb:-outline-offset-2 ' +
  'jb:focus-visible:outline-2 jb:focus-visible:outline-focus'
/** 選んだ行（元の host.css の左の帯を含む） */
export const ROW_PICKED = 'jb:bg-surface-accent jb:[box-shadow:inset_3px_0_0_var(--_t-color-focus)]'
export const ROW_IDLE = 'jb:hover:bg-item-hover'
export const ROW_DISABLED = 'jb:opacity-(--jimble-opacity-disabled,0.5) jb:cursor-not-allowed'
/** ドラッグできる行と、挿入位置の線（元の host.css） */
export const ROW_DRAGGABLE = 'jb:cursor-grab'
export const ROW_DROP =
  'jb:data-drop:bg-[linear-gradient(var(--_t-color-focus),var(--_t-color-focus))] jb:data-drop:bg-no-repeat ' +
  'jb:data-drop:bg-size-[100%_3px] jb:data-[drop=before]:bg-top jb:data-[drop=after]:bg-bottom'
export const ROW_LABEL = 'jb:min-w-0 jb:flex-1 jb:truncate'
export const GROUP_TAG = 'jb:shrink-0 jb:text-xs jb:text-fg-muted'
export const MOVE = 'jb:inline-flex jb:shrink-0 jb:rounded-full jb:text-fg-muted jb:hover:text-fg-accent'
export const MOVE_ICON = 'jb:size-5'
export const GROUP_LABEL =
  'jb:border-b jb:border-line-divider jb:bg-surface-muted jb:px-3 jb:py-1.5 jb:text-xs jb:font-semibold jb:text-fg-muted'

export const CONTROLS =
  'jb:flex jb:flex-row jb:items-center jb:justify-center jb:gap-2 jb:@[36rem]:flex-col jb:@[36rem]:pt-24'
export const MOVE_BTN =
  'jb:inline-flex jb:h-8 jb:min-w-24 jb:items-center jb:justify-center jb:gap-1.5 jb:rounded-md jb:px-3 jb:text-sm jb:font-medium jb:cursor-pointer ' +
  'jb:bg-surface jb:text-fg-accent jb:ring-1 jb:ring-inset jb:ring-line-control jb:hover:bg-surface-accent ' +
  'jb:disabled:cursor-not-allowed jb:disabled:opacity-(--jimble-opacity-disabled,0.5) jb:disabled:hover:bg-surface ' +
  'jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:focus-visible:outline-2 jb:focus-visible:outline-offset-2 jb:focus-visible:outline-focus'
export const PRIMARY_BTN =
  'jb:inline-flex jb:h-8 jb:min-w-24 jb:items-center jb:justify-center jb:gap-1.5 jb:rounded-md jb:px-3 jb:text-sm jb:font-medium jb:cursor-pointer ' +
  'jb:bg-primary-600 jb:text-fg-on-primary jb:hover:bg-primary-700 jb:disabled:cursor-not-allowed ' +
  'jb:disabled:opacity-(--jimble-opacity-disabled,0.5) jb:disabled:hover:bg-primary-600 ' +
  'jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:focus-visible:outline-2 jb:focus-visible:outline-offset-2 jb:focus-visible:outline-focus'
/** 追加・削除の矢印（狭いときは縦向き） */
export const ARROW_ICON = 'jb:size-4 jb:rotate-90 jb:@[36rem]:rotate-0'
export const BTN_ICON = 'jb:size-4'
export const SEARCH_DISABLED = 'jb:cursor-not-allowed jb:opacity-50 jb:bg-surface-sunken'
export const SEARCH_ICON = 'jb:size-4'
