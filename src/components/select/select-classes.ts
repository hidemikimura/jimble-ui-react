// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
// 元の base/text-control.ts（textWrapClasses）と jimble-select / jimble-option / select.host.css から移植。

export type SelectSize = 'sm' | 'md' | 'lg'

/** root（元の :host(jimble-select) の display: block と幅） */
export const ROOT = 'jimble jb:relative jb:block jb:w-(--jimble-input-width,auto)'

const VARS =
  'jb:[--_bg:var(--jimble-input-bg,var(--_t-color-surface))] ' +
  'jb:[--_fg:var(--jimble-input-fg,var(--_t-color-fg))] ' +
  'jb:[--_ph:var(--jimble-input-placeholder,var(--_t-color-fg-placeholder))] ' +
  'jb:[--_ring:var(--jimble-input-ring,var(--_t-color-line-control))] ' +
  'jb:[--_ring-focus:var(--jimble-input-ring-focus,var(--_t-color-focus))]'
const INVALID_VARS =
  'jb:[--_ring:var(--jimble-input-ring-invalid,var(--_t-color-invalid))] ' +
  'jb:[--_ring-focus:var(--jimble-input-ring-invalid,var(--_t-color-invalid))]'
const SIZE: Record<SelectSize, string> = {
  sm:
    'jb:[--_h:var(--jimble-input-height,var(--jimble-control-height-sm,2rem))] ' +
    'jb:[--_px:var(--jimble-input-padding-x,calc(var(--_t-spacing)*2.5))] jb:text-sm',
  md:
    'jb:[--_h:var(--jimble-input-height,var(--jimble-control-height-md,2.25rem))] ' +
    'jb:[--_px:var(--jimble-input-padding-x,calc(var(--_t-spacing)*3))] jb:text-sm',
  lg:
    'jb:[--_h:var(--jimble-input-height,var(--jimble-control-height-lg,2.5rem))] ' +
    'jb:[--_px:var(--jimble-input-padding-x,calc(var(--_t-spacing)*3.5))] jb:text-base',
}
const WRAP =
  'jb:flex jb:w-full jb:min-h-(--_h) jb:gap-2 jb:bg-(--_bg) jb:text-(--_fg) jb:px-(--_px) ' +
  'jb:[--_shadow:var(--jimble-input-shadow,var(--_t-shadow-sm))] jb:relative jb:isolate ' +
  'jb:before:pointer-events-none jb:before:absolute jb:before:inset-0 jb:before:-z-10 ' +
  'jb:before:rounded-[inherit] jb:before:[box-shadow:var(--_shadow)] ' +
  'jb:ring-1 jb:ring-inset jb:ring-(--_ring) jb:focus-within:ring-2 jb:focus-within:ring-(--_ring-focus) ' +
  'jb:[border-radius:var(--jimble-input-radius,var(--_t-radius-control))] ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:focus-within:outline-2'
const DISABLED = 'jb:cursor-not-allowed jb:opacity-50 jb:bg-surface-sunken'
const BUTTON_EXTRA = 'jb:items-center jb:text-left jb:cursor-pointer'

/** 現在の値を表示するボタンのクラス */
export function buttonClasses(size: SelectSize, invalid: boolean, disabled: boolean): string {
  return [WRAP, VARS, SIZE[size] ?? SIZE.md, invalid ? INVALID_VARS : '', disabled ? DISABLED : '', BUTTON_EXTRA]
    .filter(Boolean)
    .join(' ')
}

export const VALUE = 'jb:min-w-0 jb:flex-1 jb:truncate'
export const VALUE_PLACEHOLDER = 'jb:text-fg-placeholder'
export const CHEVRON = 'jb:size-5 jb:shrink-0 jb:text-fg-muted'

/**
 * 一覧（popover）。位置は CSS Anchor Positioning（元の select.host.css）。
 * light DOM では anchor 名が文書全体で共有されるので、部品ごとに一意の名前を root の --_anchor で渡す。
 */
export const LIST =
  'jb:max-h-[min(20rem,50dvh)] jb:overflow-auto jb:border-0 jb:bg-surface-overlay jb:p-1 jb:text-fg jb:shadow-overlay ' +
  'jb:ring-1 jb:ring-inset jb:ring-line jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:[border-radius:var(--jimble-select-radius,var(--_t-radius-overlay))] ' +
  'jb:fixed jb:inset-auto jb:mx-0 jb:my-1 jb:[position-anchor:var(--_anchor)] ' +
  'jb:[position-area:bottom_span-right] ' +
  'jb:[position-try-fallbacks:flip-block,flip-inline,flip-block_flip-inline] ' +
  'jb:min-w-[anchor-size(width)] jb:forced-colors:[outline-color:CanvasText]'
export const ANCHOR = 'jb:[anchor-name:var(--_anchor)]'
export const EMPTY = 'jb:px-2.5 jb:py-1.5 jb:text-sm jb:text-fg-muted'

/** 選択肢（元の jimble-option の host + base を 1 つの要素にまとめた） */
export const OPTION =
  'jb:flex jb:w-full jb:items-center jb:justify-between jb:gap-2 jb:rounded-md jb:px-2.5 jb:py-1.5 ' +
  'jb:text-sm jb:text-fg jb:select-none jb:cursor-default jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:hover:bg-item-hover jb:focus:bg-item-hover ' +
  'jb:forced-colors:focus:outline-2 jb:forced-colors:focus:[outline-color:Highlight] jb:forced-colors:focus:-outline-offset-2'
export const OPTION_DISABLED = 'jb:opacity-(--jimble-opacity-disabled,0.5) jb:cursor-not-allowed'
export const OPTION_LABEL = 'jb:min-w-0 jb:flex-1'
export const OPTION_CHECK = 'jb:size-4 jb:shrink-0 jb:text-icon-accent'
