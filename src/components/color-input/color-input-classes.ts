// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
// 元の jimble-color-input.ts と color-input.host.css から移植。

/** 既定の候補の色（元と同じ 12 色） */
export const DEFAULT_PRESETS: readonly string[] = [
  '#dc2626',
  '#ea580c',
  '#d97706',
  '#16a34a',
  '#0d9488',
  '#0284c7',
  '#4f46e5',
  '#9333ea',
  '#db2777',
  '#374151',
  '#9ca3af',
  '#ffffff',
]

/** root（元の :host { display: block; width: var(--jimble-input-width, auto) }） */
export const ROOT = 'jimble jb:relative jb:block jb:w-(--jimble-input-width,auto)'

/** 枠（ポップアップの位置の基準）。light DOM では anchor 名が文書で共有されるので、部品ごとの名前を --_anchor で渡す */
export const ANCHOR = 'jb:items-center jb:[anchor-name:var(--_anchor)]'

/** 色見本のボタン（市松模様と色は color-input.css の [data-swatch]） */
export const SWATCH_BUTTON =
  'jb:inline-flex jb:size-6 jb:shrink-0 jb:cursor-pointer jb:rounded-md jb:ring-1 jb:ring-inset jb:ring-line-control ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:focus-visible:outline-2 jb:focus-visible:outline-offset-1 ' +
  'jb:focus-visible:outline-focus jb:disabled:cursor-not-allowed'
export const SWATCH_ICON = 'jb:size-4 jb:m-auto jb:text-fg-muted'

/** ポップアップの面（popover="auto"）。位置は CSS Anchor Positioning */
export const POPUP =
  'jb:border-0 jb:bg-surface-overlay jb:p-3 jb:text-fg jb:shadow-overlay jb:ring-1 jb:ring-inset jb:ring-line ' +
  'jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:[border-radius:var(--jimble-color-input-popup-radius,var(--_t-radius-overlay))] ' +
  'jb:fixed jb:inset-auto jb:mx-0 jb:my-1 jb:[position-anchor:var(--_anchor)] ' +
  'jb:[position-area:bottom_span-right] ' +
  'jb:[position-try-fallbacks:flip-block,flip-inline,flip-block_flip-inline] ' +
  'jb:w-64 jb:max-w-[calc(100vw_-_1rem)] jb:forced-colors:[outline-color:CanvasText]'
export const POPUP_BODY = 'jb:flex jb:flex-col jb:gap-3'
export const PREVIEW = 'jb:h-10 jb:w-full jb:rounded-md jb:ring-1 jb:ring-inset jb:ring-line-control'

export const SLIDER_ROW = 'jb:flex jb:items-center jb:gap-3 jb:text-sm'
export const SLIDER_LABEL_ALPHA = 'jb:w-14 jb:shrink-0 jb:text-fg-muted'
export const SLIDER_LABEL = 'jb:w-10 jb:shrink-0 jb:text-fg-muted'
/** スライダーの見た目（トラックのグラデーション・つまみ）は color-input.css */
export const SLIDER = 'jb:min-w-0 jb:flex-1'

export const PRESETS = 'jb:flex jb:flex-wrap jb:gap-2'
export const PRESET =
  'jb:size-7 jb:rounded-md jb:cursor-pointer jb:ring-1 jb:ring-inset jb:ring-line-control ' +
  'jb:aria-pressed:ring-2 jb:aria-pressed:ring-focus jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:focus-visible:outline-2 jb:focus-visible:outline-offset-1 jb:focus-visible:outline-focus'

export const FOOTER = 'jb:flex jb:justify-end'
export const TEXT_BUTTON =
  'jb:inline-flex jb:h-8 jb:items-center jb:rounded-md jb:px-2.5 jb:text-sm jb:font-medium jb:text-fg-accent jb:cursor-pointer ' +
  'jb:hover:bg-surface-accent jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:focus-visible:outline-2 jb:focus-visible:outline-offset-1 jb:focus-visible:outline-focus'
