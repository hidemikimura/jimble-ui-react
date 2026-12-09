// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
// 元の jimble-file-input.ts と file-input.host.css から移植。

/** root（元の :host { display: block; width: var(--jimble-input-width, auto) }） */
export const ROOT = 'jimble jb:block jb:w-(--jimble-input-width,auto)'

export const ZONE =
  'jb:flex jb:w-full jb:flex-col jb:items-center jb:gap-2 jb:border-2 jb:border-dashed jb:bg-surface-muted ' +
  'jb:px-4 jb:py-6 jb:text-center jb:text-sm ' +
  'jb:[border-radius:var(--jimble-file-input-radius,var(--_t-radius-control))]'
export const ZONE_DRAGGING = 'jb:border-icon-accent jb:bg-surface-accent jb:forced-colors:border-[Highlight]'
export const ZONE_INVALID = 'jb:border-invalid'
export const ZONE_IDLE = 'jb:border-line-control'
export const ZONE_DISABLED = 'jb:cursor-not-allowed jb:opacity-(--jimble-opacity-disabled,0.5)'
export const ZONE_TEXT = 'jb:text-fg-muted'

export const BROWSE =
  'jb:inline-flex jb:h-8 jb:cursor-pointer jb:items-center jb:gap-1.5 jb:rounded-md jb:px-3 jb:text-sm jb:font-medium ' +
  'jb:bg-surface jb:text-fg jb:ring-1 jb:ring-inset jb:ring-line-control ' +
  'jb:hover:[background-color:var(--jimble-file-input-button-hover-bg,var(--_t-color-surface-sunken))] ' +
  'jb:hover:[color:var(--jimble-file-input-button-hover-fg,var(--_t-color-fg))] ' +
  'jb:disabled:cursor-not-allowed jb:disabled:opacity-(--jimble-opacity-disabled,0.5) ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:focus-visible:outline-2 jb:focus-visible:outline-offset-2 jb:focus-visible:outline-focus'
export const BROWSE_ICON = 'jb:size-4'
export const HINT = 'jb:text-xs jb:text-fg-muted'

export const LIST = 'jb:m-0 jb:mt-2 jb:flex jb:list-none jb:flex-col jb:gap-2 jb:p-0'
export const ITEM =
  'jb:flex jb:items-center jb:gap-3 jb:rounded-md jb:px-3 jb:py-2 jb:ring-1 jb:ring-inset ' +
  'jb:forced-colors:outline jb:forced-colors:outline-1 jb:forced-colors:[outline-color:CanvasText]'
export const ITEM_OK = 'jb:ring-line jb:bg-surface'
export const ITEM_BAD = 'jb:ring-invalid jb:bg-surface-danger'
export const PREVIEW = 'jb:size-10 jb:shrink-0 jb:rounded jb:object-cover'
export const ICON_BOX =
  'jb:inline-flex jb:size-10 jb:shrink-0 jb:items-center jb:justify-center jb:rounded jb:bg-surface-sunken jb:text-fg-muted'
export const ICON = 'jb:size-5'
export const BODY = 'jb:min-w-0 jb:flex-1'
export const NAME = 'jb:block jb:truncate jb:text-sm jb:font-medium'
export const STATUS_OK = 'jb:block jb:text-xs jb:text-fg-muted'
export const STATUS_BAD = 'jb:block jb:text-xs jb:text-fg-danger'
export const DONE_ICON = 'jb:ml-1 jb:inline jb:size-3.5 jb:text-fg-success'
export const PROGRESS = 'jb:mt-1 jb:block jb:h-1.5 jb:w-full jb:accent-primary-600'
export const ICON_BUTTON =
  'jb:inline-flex jb:size-7 jb:shrink-0 jb:items-center jb:justify-center jb:rounded-md jb:cursor-pointer jb:text-fg-muted ' +
  'jb:hover:[background-color:var(--jimble-icon-button-hover-bg,var(--_t-color-surface-sunken))] ' +
  'jb:hover:[color:var(--jimble-icon-button-hover-fg,var(--_t-color-fg))] ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:focus-visible:outline-2 jb:focus-visible:outline-offset-1 jb:focus-visible:outline-focus'
export const ICON_BUTTON_ICON = 'jb:size-4'
