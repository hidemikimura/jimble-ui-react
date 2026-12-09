import {
  useId,
  useRef,
  type ComponentPropsWithRef,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from 'react'
import { useTranslate } from '../../i18n'
import { xMark } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { getDeepActiveElement } from '../../internal/focus'
import { useMergedRef } from '../../internal/form-helpers'
import { useIme } from '../../internal/ime'
import { renderIcon } from '../../internal/render-icon'
import {
  knownPlacement,
  toIdent,
  triggerIdOf,
  withPopupAria,
  type PopupPlacement,
} from '../dropdown-menu/popup-trigger'
import { usePopup, type CommonCloseReason } from '../dropdown-menu/use-popup'

export type PopoverPlacement = PopupPlacement
/** 閉じた理由。trigger はトリガーの押し直し、api は親が open を false にした */
export type PopoverCloseReason = 'escape' | 'tab' | 'close-button' | CommonCloseReason
export type PopoverPart = 'base' | 'anchor' | 'panel' | 'header' | 'heading' | 'close-button' | 'body'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
// 元の jimble-popover.ts（PANEL / CLOSE）と popover.host.css から移植。
const PANEL =
  'jb:border-0 jb:bg-surface-overlay jb:text-sm jb:text-fg jb:shadow-overlay jb:ring-1 jb:ring-inset jb:ring-line ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:max-h-[min(32rem,80dvh)] jb:overflow-auto ' +
  'jb:[width:var(--jimble-popover-width,20rem)] jb:max-w-[calc(100vw_-_1rem)] ' +
  'jb:[border-radius:var(--jimble-popover-radius,var(--_t-radius-overlay))] ' +
  'jb:[padding:var(--jimble-popover-padding,calc(var(--_t-spacing)*4))] ' +
  'jb:focus-visible:outline-2 jb:focus-visible:outline-focus jb:forced-colors:[outline-color:CanvasText] ' +
  'jb:fixed jb:inset-auto jb:mx-0 jb:my-1.5 jb:[position-try-fallbacks:flip-block,flip-inline,flip-block_flip-inline]'
const PLACEMENT: Record<PopoverPlacement, string> = {
  'bottom-start': 'jb:[position-area:bottom_span-right]',
  'bottom-end': 'jb:[position-area:bottom_span-left]',
  'top-start': 'jb:[position-area:top_span-right]',
  'top-end': 'jb:[position-area:top_span-left]',
}
const CLOSE =
  'jb:inline-flex jb:size-7 jb:shrink-0 jb:items-center jb:justify-center jb:rounded-md jb:cursor-pointer jb:text-fg-muted ' +
  'jb:border-0 jb:bg-transparent jb:p-0 ' +
  'jb:hover:[background-color:var(--jimble-icon-button-hover-bg,var(--_t-color-surface-sunken))] ' +
  'jb:hover:[color:var(--jimble-icon-button-hover-fg,var(--_t-color-fg-muted))] jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:focus-visible:outline-2 jb:focus-visible:outline-offset-1 jb:focus-visible:outline-focus'

/** 開いたときに最初にフォーカスする要素。React の autoFocus は属性を出さないので data-autofocus も受ける */
const AUTOFOCUS = '[autofocus], [data-autofocus]'
/** 開いたときに、フォーカスを試す要素（この中から、実際にフォーカスできた最初のもの） */
const FOCUS_CANDIDATES =
  'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable=""], [contenteditable="true"]'
const MAX_FOCUS_TRIES = 50

export interface PopoverProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** パネルを開くボタン（Button など）。aria-haspopup="dialog" / aria-expanded / aria-controls が足される */
  trigger: ReactElement
  /** パネルの中身 */
  children?: ReactNode
  /** 見出し（パネルの上に表示し、パネルの名前にする。元の heading 属性と title スロット） */
  heading?: ReactNode
  /** パネルの名前（見出しを表示しないとき） */
  label?: string
  /** 見出しの横の閉じるボタンを出さない */
  hideCloseButton?: boolean
  /** パネルを開く位置。画面に収まらないときは反転する。既定は bottom-start */
  placement?: PopoverPlacement
  /** 開いているか（制御） */
  open?: boolean
  /** 最初に開いているか（非制御） */
  defaultOpen?: boolean
  /** 開閉が変わったとき */
  onOpenChange?: (open: boolean) => void
  /** 閉じたとき（理由つき。元の jimble-close） */
  onClose?: (reason: PopoverCloseReason) => void
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<PopoverPart, string>>
}

/** フォーカスを試し、パネルの中に入ったら true */
function tryFocus(el: HTMLElement, panel: HTMLElement): boolean {
  if ((el as HTMLElement & { disabled?: boolean }).disabled) return false
  el.focus()
  const active = getDeepActiveElement()
  return !!active && active !== document.body && panel.contains(active)
}

/** 開いたときのフォーカス: autofocus → 中の最初のフォーカスできる要素 → パネル */
function focusInitial(panel: HTMLElement, body: HTMLElement | null): void {
  const auto = body?.querySelector<HTMLElement>(AUTOFOCUS)
  if (auto && tryFocus(auto, panel)) return
  const candidates = [...(body?.querySelectorAll<HTMLElement>(FOCUS_CANDIDATES) ?? [])].slice(0, MAX_FOCUS_TRIES)
  for (const el of candidates) if (tryFocus(el, panel)) return
  panel.focus()
}

/**
 * ボタンの近くに開く、操作できる小さなパネル（ポップオーバー）。絞り込みの条件・その場での確認・
 * 表示の設定など、1 つの作業で完結する中身に使う。モーダルではない（背面も操作できる）。
 *
 * - パネルは Popover API のトップレイヤーに表示され、位置は CSS Anchor Positioning で決まる（画面の端では反転する）。
 * - 支援技術には、モーダルでないダイアログ（`role="dialog"`）として伝える。名前は `heading` か `label`。
 * - 開くと、`data-autofocus`（または `autofocus` 属性）の要素、なければ中の最初のフォーカスできる要素、なければパネルにフォーカスする。
 * - 閉じ方: Esc（トリガーへ戻る。IME の変換中は閉じない）・外側のクリック・Tab でパネルの外へ出る・
 *   `data-popover-close` を付けた要素と閉じるボタン（トリガーへ戻る）・トリガーの押し直し。中のセレクトを開いても閉じない。
 *
 * 状態は data 属性で CSS から選べる: root の `data-open` / `data-placement`。
 *
 * @cssprop [--jimble-popover-width=20rem] - パネルの幅（画面の幅を超えない）
 * @cssprop [--jimble-popover-radius=var(--jimble-radius-overlay)] - 角丸
 * @cssprop [--jimble-popover-padding=calc(var(--jimble-spacing) * 4)] - 内側の余白
 * @cssprop [--jimble-icon-button-hover-bg] / [--jimble-icon-button-hover-fg] - 閉じるボタンにマウスを重ねたときの色
 */
export function Popover(props: PopoverProps) {
  const {
    trigger,
    children,
    heading,
    label,
    hideCloseButton = false,
    placement = 'bottom-start',
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    onClose,
    classNames,
    className,
    ref,
    onKeyDown,
    onBlur,
    ...rest
  } = props
  const t = useTranslate()
  const ime = useIme()
  const uid = toIdent(useId())
  const panelId = `jb-popover-${uid}`
  const headingId = `${panelId}-heading`
  const triggerId = triggerIdOf(trigger) ?? `${panelId}-trigger`
  const anchorName = `--${panelId}`
  const rootRef = useRef<HTMLSpanElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const mergedRef = useMergedRef<HTMLSpanElement>(rootRef, ref)

  const popup = usePopup<PopoverCloseReason>({
    open: openProp,
    defaultOpen,
    onOpenChange,
    onClose,
    rootRef,
    popupRef: panelRef,
    onShown: () => {
      if (panelRef.current) focusInitial(panelRef.current, bodyRef.current)
    },
  })
  const { open, openRef, close, changeOpen } = popup

  const handleTriggerClick = () => {
    if (popup.onTriggerClick()) changeOpen(true)
  }

  // Esc: 中の部品（セレクトなど）が処理した Esc（preventDefault 済み）は無視する。
  // preventDefault して、ブラウザの light dismiss ではなく自分で閉じる（理由とフォーカスの戻し先を決めるため）
  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    onKeyDown?.(event)
    if (event.key !== 'Escape' || !openRef.current || event.defaultPrevented) return
    event.preventDefault()
    // IME の変換中の Esc は、変換の取り消し。ポップオーバーは閉じない
    if (ime.isComposing(event)) return
    close('escape', true)
  }

  // Tab などで、フォーカスがポップオーバーの外へ出たら閉じる（非モーダルなので閉じ込めない）
  const handleBlur = (event: FocusEvent<HTMLSpanElement>) => {
    onBlur?.(event)
    if (!openRef.current) return
    const next = event.relatedTarget as Node | null
    // 行き先が無い（ウィンドウの外・フォーカスできない場所のクリック）ときは、外側のクリックの処理に任せる
    if (!next || rootRef.current?.contains(next)) return
    close('tab', false)
  }

  // data-popover-close を付けた要素（中身のボタンなど）のクリックで閉じる
  const handlePanelClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = (event.target as Element).closest?.('[data-popover-close]')
    if (target && panelRef.current?.contains(target)) close('close-button', true)
  }

  const known = knownPlacement(placement)
  const hasHeading = heading != null && heading !== false && heading !== ''

  return (
    <span
      {...rest}
      ref={mergedRef}
      data-jimble="popover"
      data-part="base"
      data-open={open || undefined}
      data-placement={known}
      className={cx('jimble jb:inline-block', classNames?.base, className)}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      {...ime.handlers}
    >
      <span
        data-part="anchor"
        className={cx('jb:inline-flex', classNames?.anchor)}
        style={{ anchorName } as CSSProperties}
        onPointerDown={popup.onTriggerPointerDown}
        onClick={handleTriggerClick}
      >
        {withPopupAria('Popover', trigger, {
          haspopup: 'dialog',
          expanded: open,
          controls: panelId,
          id: triggerId,
        })}
      </span>
      <div
        ref={panelRef}
        id={panelId}
        popover="auto"
        role="dialog"
        tabIndex={-1}
        data-part="panel"
        aria-labelledby={hasHeading ? headingId : undefined}
        aria-label={hasHeading ? undefined : label || undefined}
        className={cx(PANEL, PLACEMENT[known], classNames?.panel)}
        style={{ positionAnchor: anchorName } as CSSProperties}
        onClick={handlePanelClick}
      >
        {hasHeading ? (
          <div data-part="header" className={cx('jb:mb-3 jb:flex jb:items-start jb:gap-2', classNames?.header)}>
            <div
              id={headingId}
              data-part="heading"
              className={cx('jb:min-w-0 jb:flex-1 jb:text-base jb:font-semibold jb:leading-7', classNames?.heading)}
            >
              {heading}
            </div>
            {hideCloseButton ? null : (
              <button
                type="button"
                data-part="close-button"
                className={cx(CLOSE, classNames?.['close-button'])}
                aria-label={t('dialog.close')}
                onClick={() => close('close-button', true)}
              >
                {renderIcon(xMark, 'jb:size-4')}
              </button>
            )}
          </div>
        ) : null}
        <div ref={bodyRef} data-part="body" className={classNames?.body}>
          {children}
        </div>
      </div>
    </span>
  )
}
