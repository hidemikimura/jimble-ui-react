// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
// 元の jimble-date-input.ts の定数と date-input.host.css から移植。

/** root（元の :host { display: block; width: var(--jimble-input-width, auto) }） */
export const ROOT = 'jimble jb:relative jb:block jb:w-(--jimble-input-width,auto)'

/** 枠に付ける anchor 名（部品ごとに一意の名前を root の --_anchor で渡す） */
export const ANCHOR = 'jb:[anchor-name:var(--_anchor)]'

/** カレンダーを開く・前後の月など、アイコンだけの小さなボタン */
export const ICON_BUTTON =
  'jb:inline-flex jb:size-7 jb:shrink-0 jb:items-center jb:justify-center jb:rounded-md jb:cursor-pointer jb:text-fg-muted ' +
  'jb:hover:[background-color:var(--jimble-icon-button-hover-bg,var(--_t-color-surface-sunken))] ' +
  'jb:hover:[color:var(--jimble-icon-button-hover-fg,var(--_t-color-fg))] ' +
  'jb:disabled:cursor-not-allowed jb:disabled:opacity-(--jimble-opacity-disabled,0.5) ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:focus-visible:outline-2 jb:focus-visible:outline-offset-1 jb:focus-visible:outline-focus'

/** カレンダーの面（popover）。位置は CSS Anchor Positioning（元の date-input.host.css） */
export const POPUP =
  'jb:border-0 jb:bg-surface-overlay jb:p-3 jb:text-fg jb:shadow-overlay jb:ring-1 jb:ring-inset jb:ring-line ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:[border-radius:var(--jimble-date-input-popup-radius,var(--_t-radius-overlay))] ' +
  'jb:fixed jb:inset-auto jb:mx-0 jb:my-1 jb:[position-anchor:var(--_anchor)] jb:[position-area:bottom_span-right] ' +
  'jb:[position-try-fallbacks:flip-block,flip-inline,flip-block_flip-inline] jb:[position-try-order:most-height] ' +
  'jb:w-max jb:max-w-[calc(100vw_-_1rem)] jb:max-h-full jb:overflow-y-auto ' +
  'jb:forced-colors:[outline:1px_solid_CanvasText]'

const DAY_BASE =
  'jb:inline-flex jb:size-9 jb:items-center jb:justify-center jb:text-sm jb:cursor-pointer ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:focus-visible:outline-2 jb:focus-visible:outline-offset-1 jb:focus-visible:outline-focus ' +
  'jb:disabled:cursor-not-allowed jb:disabled:opacity-(--jimble-opacity-disabled,0.5) ' +
  'jb:forced-colors:aria-[current=date]:outline-2 jb:forced-colors:aria-[current=date]:[outline-color:Highlight] ' +
  'jb:forced-colors:group-aria-selected:outline-2 jb:forced-colors:group-aria-selected:[outline-color:Highlight] ' +
  'jb:forced-colors:group-aria-selected:-outline-offset-2'

/** 日のボタン（状態ごと） */
export const DAY = {
  edge: `${DAY_BASE} jb:rounded-md jb:bg-primary-600 jb:text-fg-on-primary jb:font-semibold`,
  inRange: `${DAY_BASE} jb:rounded-none jb:bg-surface-accent-strong jb:text-fg jb:hover:bg-surface-accent-stronger`,
  today: `${DAY_BASE} jb:rounded-md jb:text-fg-accent jb:font-semibold jb:ring-1 jb:ring-inset jb:ring-icon-accent jb:hover:bg-surface-sunken`,
  normal: `${DAY_BASE} jb:rounded-md jb:text-fg jb:hover:bg-surface-sunken`,
} as const

/** 「今日」「クリア」「完了」のボタン */
export const TEXT_BTN =
  'jb:inline-flex jb:h-8 jb:items-center jb:rounded-md jb:px-2.5 jb:text-sm jb:font-medium jb:text-fg-accent jb:cursor-pointer ' +
  'jb:hover:bg-surface-accent jb:disabled:cursor-not-allowed jb:disabled:opacity-(--jimble-opacity-disabled,0.5) ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:focus-visible:outline-2 jb:focus-visible:outline-offset-1 jb:focus-visible:outline-focus'

/** 見出しの月の選択・年の入力 */
export const TITLE_CONTROL =
  'jb:h-8 jb:rounded-md jb:bg-surface jb:px-1.5 jb:text-sm jb:font-semibold jb:text-fg jb:ring-1 jb:ring-inset jb:ring-line-control ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:focus-visible:outline-2 jb:focus-visible:outline-offset-1 jb:focus-visible:outline-focus jb:cursor-pointer'

/** 時・分の欄 */
export const TIME_INPUT =
  'jb:h-8 jb:w-14 jb:rounded-md jb:bg-surface jb:px-2 jb:text-center jb:text-sm jb:text-fg jb:ring-1 jb:ring-inset jb:ring-line-control ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:focus-visible:outline-2 jb:focus-visible:outline-offset-1 jb:focus-visible:outline-focus ' +
  'jb:disabled:cursor-not-allowed jb:disabled:opacity-(--jimble-opacity-disabled,0.5)'
