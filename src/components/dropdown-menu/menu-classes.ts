// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
// 元の jimble-menu-item.ts（MENU / BASE / VARIANT）と dropdown-menu.host.css から移植。
import type { PopupPlacement } from './popup-trigger'

/** root（元の :host(jimble-dropdown-menu) の display: inline-block） */
export const ROOT = 'jimble jb:inline-block'
/** トリガーを包む要素（位置の基準） */
export const ANCHOR = 'jb:inline-flex'

/** メニューの面（ドロップダウンメニューと、サブメニューで共通） */
const SURFACE =
  'jb:max-h-[min(24rem,50dvh)] jb:min-w-40 jb:overflow-auto jb:border-0 jb:bg-surface-overlay jb:p-1 jb:text-fg ' +
  'jb:shadow-overlay jb:ring-1 jb:ring-inset jb:ring-line jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:[border-radius:var(--jimble-menu-radius,var(--_t-radius-overlay))] jb:forced-colors:[outline-color:CanvasText]'

/**
 * メニュー本体。位置は CSS Anchor Positioning（画面の端では反転する）。
 * light DOM では anchor 名が文書全体で共有されるので、部品ごとに一意の名前を style で付ける。
 */
export const MENU =
  SURFACE +
  ' jb:fixed jb:inset-auto jb:mx-0 jb:my-1 jb:[position-try-fallbacks:flip-block,flip-inline,flip-block_flip-inline]'
export const MENU_PLACEMENT: Record<PopupPlacement, string> = {
  'bottom-start': 'jb:[position-area:bottom_span-right]',
  'bottom-end': 'jb:[position-area:bottom_span-left]',
  'top-start': 'jb:[position-area:top_span-right]',
  'top-end': 'jb:[position-area:top_span-left]',
}

/** サブメニュー: 親の項目の右に、上端をそろえて出す（メニューの内側の余白ぶん上げる） */
export const SUBMENU =
  SURFACE +
  ' jb:fixed jb:inset-auto jb:mx-1 jb:mt-[-0.25rem] jb:mb-0 jb:[position-area:right_span-bottom] ' +
  'jb:[position-try-fallbacks:flip-inline,flip-block,flip-block_flip-inline]'

/** 項目（元の jimble-menu-item の host + base を 1 つの要素にまとめた） */
export const ITEM =
  'jb:flex jb:w-full jb:items-center jb:gap-2 jb:rounded-md jb:px-2.5 jb:py-1.5 jb:text-sm jb:no-underline ' +
  'jb:select-none jb:cursor-default jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:hover:bg-item-hover jb:focus:bg-item-hover ' +
  'jb:forced-colors:focus:outline-2 jb:forced-colors:focus:[outline-color:Highlight] jb:forced-colors:focus:-outline-offset-2'
export const ITEM_DEFAULT = 'jb:text-fg'
export const ITEM_DANGER = 'jb:text-fg-danger'
export const ITEM_DISABLED = 'jb:opacity-(--jimble-opacity-disabled,0.5) jb:cursor-not-allowed'
export const ITEM_PREFIX = 'jb:inline-flex jb:shrink-0'
export const ITEM_LABEL = 'jb:min-w-0 jb:flex-1'
export const ITEM_CHEVRON = 'jb:ms-auto jb:size-4 jb:shrink-0 jb:text-fg-muted'

export const SEPARATOR = 'jb:my-1 jb:h-px jb:bg-line-divider'
