import type { CSSProperties } from 'react'

// SidebarNav・NavItem・NavGroup が共有するクラス。公開 API ではない。
// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。

/** 項目（リンク・ボタン）の形 */
export const LINK =
  'jb:flex jb:w-full jb:items-center jb:gap-2 jb:rounded-md jb:px-2.5 jb:py-1.5 jb:text-sm jb:font-medium jb:no-underline ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:focus-visible:outline-2 jb:focus-visible:outline-offset-1 ' +
  'jb:focus-visible:[outline-color:var(--jimble-sidebar-nav-ring-focus,var(--_t-color-focus))]'
/** 項目の色。利用者が CSS 変数で変えられる（既定は意味トークン） */
export const IDLE =
  'jb:[color:var(--jimble-sidebar-nav-text,var(--_t-color-fg))] ' +
  'jb:hover:[background-color:var(--jimble-sidebar-nav-hover-bg,var(--_t-color-surface-sunken))]'
/** 現在のページ。強制色モードでは色が消えるので、選択色の輪郭で示す */
export const CURRENT =
  'jb:[background-color:var(--jimble-sidebar-nav-current-bg,var(--_t-color-surface-accent))] ' +
  'jb:[color:var(--jimble-sidebar-nav-current-text,var(--_t-color-fg-accent))] ' +
  'jb:forced-colors:outline-2 jb:forced-colors:-outline-offset-2 jb:forced-colors:outline-[Highlight]'
/** アイコンの色 */
export const ICON =
  'jb:inline-flex jb:shrink-0 jb:[color:var(--jimble-sidebar-nav-icon-color,var(--_t-color-fg-muted))]'
export const ICON_CURRENT =
  'jb:inline-flex jb:shrink-0 jb:[color:var(--jimble-sidebar-nav-current-icon-color,var(--jimble-sidebar-nav-icon-color,var(--_t-color-fg-muted)))]'
/**
 * アイコンの大きさ。中の Icon が読む --jimble-icon-size に、--jimble-sidebar-nav-icon-size を渡す
 * （未指定なら変数が無効になり、アイコン自身の大きさが使われる。元と同じ）。
 * 配布する CSS は --jimble-* を宣言しない約束（:root での上書きを妨げない）なので、クラスではなくインラインの style で渡す。
 */
export const ICON_STYLE = { '--jimble-icon-size': 'var(--jimble-sidebar-nav-icon-size)' } as CSSProperties
export const CHEVRON =
  'jb:inline-flex jb:shrink-0 jb:[color:var(--jimble-sidebar-nav-icon-color,var(--_t-color-fg-muted))]'
/** 項目名: 通常は行いっぱいに出し、compact では見えなくして読み上げだけに残す */
export const LABEL = 'jb:min-w-0 jb:flex-1 jb:truncate'
export const LABEL_HIDDEN = 'jb:sr-only'
/** アイコンのない項目を compact にしたときの、頭文字の表示 */
export const INITIAL =
  'jb:inline-flex jb:size-5 jb:shrink-0 jb:items-center jb:justify-center jb:rounded-md jb:text-xs jb:font-semibold ' +
  'jb:[background-color:var(--jimble-sidebar-nav-hover-bg,var(--_t-color-surface-sunken))] ' +
  'jb:[color:var(--jimble-sidebar-nav-text,var(--_t-color-fg))]'
/** 項目の後ろのバッジ（件数など） */
export const BADGE = 'jb:ms-auto jb:inline-flex jb:shrink-0'
/** 項目を並べる領域 */
export const LIST = 'jb:flex jb:flex-col jb:gap-0.5'
