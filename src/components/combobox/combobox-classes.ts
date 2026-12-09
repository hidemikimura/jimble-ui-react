// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
// 元の jimble-combobox.ts の定数と combobox.host.css から移植。--_ring-focus は text-control の VARS が root で宣言する。

const ICON_BUTTON_HOVER =
  'jb:hover:[background-color:var(--jimble-icon-button-hover-bg,var(--_t-color-surface-sunken))] ' +
  'jb:hover:[color:var(--jimble-icon-button-hover-fg,var(--_t-color-fg))]'
const SMALL_HOVER =
  'jb:hover:[background-color:var(--jimble-icon-button-hover-bg,var(--_t-color-surface-overlay))] ' +
  'jb:hover:[color:var(--jimble-icon-button-hover-fg,var(--_t-color-fg))]'
const FOCUS_RING =
  'jb:outline jb:outline-1 jb:outline-transparent jb:focus-visible:outline-2 jb:focus-visible:outline-offset-1 jb:focus-visible:outline-focus'

/** 消去・開閉ボタン */
export const ICON_BUTTON =
  'jb:inline-flex jb:size-7 jb:shrink-0 jb:items-center jb:justify-center jb:rounded-md jb:cursor-pointer jb:text-fg-muted ' +
  'jb:disabled:cursor-not-allowed ' +
  ICON_BUTTON_HOVER +
  ' ' +
  FOCUS_RING

/** 選択中の項目の一覧（multiple） */
export const CHIPS = 'jb:m-0 jb:flex jb:list-none jb:flex-wrap jb:gap-1 jb:p-0'

/** チップ 1 つ（元の host.css の outline・ドラッグの挿入位置・forced-colors を含む） */
export const CHIP =
  'jb:group/chip jb:inline-flex jb:max-w-full jb:items-center jb:gap-0.5 jb:rounded-md jb:bg-surface-sunken jb:py-0.5 jb:pl-2 jb:pr-0.5 jb:text-sm jb:text-fg ' +
  'jb:ring-1 jb:ring-inset jb:ring-line jb:outline-none ' +
  'jb:focus-visible:outline-2 jb:focus-visible:outline-solid jb:focus-visible:outline-(--_ring-focus) jb:focus-visible:outline-offset-1 ' +
  'jb:data-[drop=before]:shadow-[-3px_0_0_var(--_ring-focus)] jb:data-[drop=after]:shadow-[3px_0_0_var(--_ring-focus)] ' +
  'jb:forced-colors:data-drop:outline-2 jb:forced-colors:data-drop:outline-solid jb:forced-colors:data-drop:[outline-color:Highlight]'
/** ドラッグできるチップ */
export const CHIP_DRAGGABLE = 'jb:cursor-grab'
export const CHIP_LABEL = 'jb:min-w-0 jb:truncate'

/** チップの × */
export const CHIP_REMOVE =
  'jb:inline-flex jb:size-5 jb:shrink-0 jb:items-center jb:justify-center jb:rounded jb:cursor-pointer jb:text-fg-muted ' +
  SMALL_HOVER +
  ' ' +
  FOCUS_RING

/** 前へ / 後ろへボタン。チップにフォーカスがあるとき（タップした直後など）だけ出す */
export const CHIP_MOVE =
  'jb:hidden jb:group-focus-within/chip:inline-flex jb:size-5 jb:shrink-0 jb:items-center jb:justify-center jb:rounded jb:cursor-pointer jb:text-fg-muted ' +
  'jb:disabled:cursor-not-allowed jb:disabled:opacity-(--jimble-opacity-disabled,0.5) ' +
  SMALL_HOVER +
  ' ' +
  FOCUS_RING

export const INPUT =
  'jb:min-w-0 jb:flex-1 jb:bg-transparent jb:p-0 jb:outline-none jb:placeholder:text-(--_ph) jb:disabled:cursor-not-allowed'
export const INPUT_MULTI =
  'jb:min-w-24 jb:flex-1 jb:bg-transparent jb:p-0 jb:outline-none jb:placeholder:text-(--_ph) jb:disabled:cursor-not-allowed'

/** root（枠）に足すもの。anchor 名は部品ごとに root の --_anchor で渡す */
export const ROOT_SINGLE = 'jb:items-center jb:[anchor-name:var(--_anchor)]'
export const ROOT_MULTI = 'jb:items-center jb:flex-wrap jb:py-1 jb:[anchor-name:var(--_anchor)]'

/** 候補の面（popover）。位置は CSS Anchor Positioning（元の combobox.host.css） */
export const POPUP =
  'jb:max-h-[min(20rem,50dvh)] jb:overflow-auto jb:border-0 jb:bg-surface-overlay jb:p-1 jb:text-fg jb:shadow-overlay ' +
  'jb:ring-1 jb:ring-inset jb:ring-line jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:[border-radius:var(--jimble-combobox-radius,var(--_t-radius-overlay))] ' +
  'jb:fixed jb:inset-auto jb:mx-0 jb:my-1 jb:[position-anchor:var(--_anchor)] ' +
  'jb:[position-area:bottom_span-right] ' +
  'jb:[position-try-fallbacks:flip-block,flip-inline,flip-block_flip-inline] ' +
  'jb:min-w-[anchor-size(width)] jb:forced-colors:[outline-color:CanvasText]'

export const GROUP_LABEL = 'jb:px-2.5 jb:pb-0.5 jb:pt-1.5 jb:text-xs jb:font-semibold jb:text-fg-muted'

export const OPTION =
  'jb:flex jb:w-full jb:items-center jb:justify-between jb:gap-2 jb:rounded-md jb:px-2.5 jb:py-1.5 jb:text-sm jb:text-fg jb:select-none ' +
  'jb:cursor-default jb:outline jb:outline-1 jb:outline-transparent jb:hover:bg-item-hover ' +
  'jb:forced-colors:data-active:outline-2 jb:forced-colors:data-active:[outline-color:Highlight] jb:forced-colors:data-active:-outline-offset-2'
export const OPTION_ACTIVE = 'jb:bg-item-hover'
export const OPTION_DISABLED = 'jb:opacity-(--jimble-opacity-disabled,0.5) jb:cursor-not-allowed'
export const OPTION_LABEL = 'jb:min-w-0 jb:flex-1'
export const OPTION_CHECK = 'jb:size-4 jb:shrink-0 jb:text-icon-accent'

export const EMPTY = 'jb:px-2.5 jb:py-1.5 jb:text-sm jb:text-fg-muted'
