import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { useTranslate, type MessageKey } from '../../i18n'
import { checkCircle, exclamationTriangle, informationCircle, xCircle, xMark } from '../../icons/generated'
import type { IconDef } from '../../icons/types'
import { cx } from '../../internal/cx'
import { onModalChange, topModal } from '../../internal/modal-stack'
import { renderIcon } from '../../internal/render-icon'
import { Button } from '../button/Button'
import {
  getServerToasts,
  getToasts,
  pauseToast,
  registerToaster,
  resumeToast,
  subscribeToasts,
  toast,
  type ToastRecord,
  type ToastVariant,
} from './toast'

export type ToastPlacement = 'top-start' | 'top' | 'top-end' | 'bottom-start' | 'bottom' | 'bottom-end'
export type ToasterPart =
  | 'base'
  | 'polite'
  | 'assertive'
  | 'toast'
  | 'icon'
  | 'content'
  | 'title'
  | 'body'
  | 'actions'
  | 'close-button'

const ICON: Record<ToastVariant, IconDef> = {
  info: informationCircle,
  success: checkCircle,
  warning: exclamationTriangle,
  danger: xCircle,
}
// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
const ICON_COLOR: Record<ToastVariant, string> = {
  info: 'jb:text-icon-info',
  success: 'jb:text-icon-success',
  warning: 'jb:text-icon-warning',
  danger: 'jb:text-icon-danger',
}
const LABEL: Record<ToastVariant, MessageKey> = {
  info: 'alert.info',
  success: 'alert.success',
  warning: 'alert.warning',
  danger: 'alert.danger',
}
const PLACEMENT: Record<ToastPlacement, string> = {
  'top-start': 'jb:left-0 jb:top-0',
  top: 'jb:left-1/2 jb:top-0 jb:-translate-x-1/2',
  'top-end': 'jb:right-0 jb:top-0',
  'bottom-start': 'jb:left-0 jb:bottom-0',
  bottom: 'jb:left-1/2 jb:bottom-0 jb:-translate-x-1/2',
  'bottom-end': 'jb:right-0 jb:bottom-0',
}
// 領域はトップレイヤーの popover(manual)。UA の既定（中央寄せ・枠・背景）を消して隅に置く
const REGION =
  'jb:pointer-events-none jb:fixed jb:inset-auto jb:m-0 jb:border-0 jb:bg-transparent jb:p-4 jb:overflow-visible ' +
  'jb:w-[min(26rem,100%)] jb:max-h-dvh jb:flex jb:flex-col jb:gap-2 jb:not-open:hidden'
const STACK = 'jb:flex jb:flex-col jb:gap-2'
const TOAST =
  'jb:pointer-events-auto jb:flex jb:w-full jb:items-start jb:gap-3 jb:bg-surface-overlay jb:p-3 jb:text-sm jb:text-fg jb:shadow-overlay ' +
  'jb:ring-1 jb:ring-inset jb:ring-line jb:outline jb:outline-1 jb:outline-transparent jb:forced-colors:outline-[CanvasText] ' +
  'jb:[border-radius:var(--jimble-toast-radius,var(--_t-radius-overlay))]'
const CLOSE =
  'jb:inline-flex jb:size-6 jb:shrink-0 jb:items-center jb:justify-center jb:rounded-md jb:cursor-pointer jb:text-fg-muted ' +
  'jb:hover:[background-color:var(--jimble-icon-button-hover-bg,var(--_t-color-surface-sunken))] ' +
  'jb:hover:[color:var(--jimble-icon-button-hover-fg,var(--_t-color-fg-muted))] jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:focus-visible:outline-2 jb:focus-visible:outline-offset-1 jb:focus-visible:outline-focus'

type Classes = Partial<Record<ToasterPart, string>>

export interface ToasterProps {
  /** 表示する位置。既定は右下（bottom-end） */
  placement?: ToastPlacement
  /** 領域（data-part="base"）に足すクラス */
  className?: string
  /** 内部の要素に足すクラス（元の ::part() の代わり。toast 以降は通知 1 件ごとの要素） */
  classNames?: Classes
}

/** popover を表示状態にする（DOM を移動すると表示状態が失われるので、移動のたびに呼ぶ） */
function ensureShown(el: HTMLElement | null) {
  if (el?.isConnected && !el.matches(':popover-open')) el.showPopover()
}

/**
 * 通知（`toast()`）の置き場。アプリに 1 つだけ置く。`document.body` へポータルで描画する。
 *
 * - Popover API（`manual`）でトップレイヤーに常に表示する。新しい通知が来るたびに出し直し、他のオーバーレイより手前に出す。
 * - 支援技術向けのライブリージョン（polite: info / success、assertive: warning / danger）を、通知が来る前から持っている。
 * - モーダルの `<dialog>` が開いている間は、いちばん上のモーダルの中へ移動する。モーダルの外は inert になり、
 *   外にある通知は操作も読み上げもできなくなるため（設計書 R4）。閉じたら body へ戻る。
 *
 * @cssprop [--jimble-toast-radius=var(--jimble-radius-overlay)] - 通知の角丸
 * @cssprop [--jimble-icon-button-hover-bg] / [--jimble-icon-button-hover-fg] - 閉じるボタンにマウスを重ねたときの色
 */
export function Toaster({ placement = 'bottom-end', className, classNames }: ToasterProps) {
  const toasts = useSyncExternalStore(subscribeToasts, getToasts, getServerToasts)
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  const baseRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => registerToaster(), [])

  // ポータル先。React の外で作り、モーダルの中と body の間を移動させる（中身の状態は保たれる）
  useLayoutEffect(() => {
    const el = document.createElement('div')
    el.className = 'jimble jb:contents'
    el.dataset.jimble = 'toast-region'
    const relocate = () => {
      const target: Node = topModal() ?? document.body
      if (el.parentNode !== target) target.appendChild(el)
      ensureShown(baseRef.current)
    }
    relocate()
    const off = onModalChange(relocate)
    setContainer(el)
    return () => {
      off()
      el.remove()
      setContainer(null)
    }
  }, [])

  // 新しい通知が来たら、他のオーバーレイより手前に出し直す（トップレイヤーは「後から出したものが上」）
  const count = toasts.length
  const prevCount = useRef(0)
  useLayoutEffect(() => {
    const base = baseRef.current
    if (!base) return
    if (count > prevCount.current && base.matches(':popover-open')) base.hidePopover()
    prevCount.current = count
    // ライブリージョンは通知が来る前から表示されている必要があるので、空でも常に表示しておく
    ensureShown(base)
  }, [count, container])

  if (!container) return null
  const polite = toasts.filter((t) => t.variant === 'info' || t.variant === 'success')
  const assertive = toasts.filter((t) => t.variant === 'warning' || t.variant === 'danger')
  const p: ToastPlacement = placement in PLACEMENT ? placement : 'bottom-end'

  return createPortal(
    <div
      ref={baseRef}
      popover="manual"
      data-part="base"
      data-placement={p}
      className={cx(REGION, PLACEMENT[p], classNames?.base, className)}
    >
      <div data-part="polite" role="status" aria-live="polite" className={cx(STACK, classNames?.polite)}>
        {polite.map((t) => (
          <ToastItem key={t.id} record={t} classNames={classNames} />
        ))}
      </div>
      <div data-part="assertive" role="alert" className={cx(STACK, classNames?.assertive)}>
        {assertive.map((t) => (
          <ToastItem key={t.id} record={t} classNames={classNames} />
        ))}
      </div>
    </div>,
    container,
  )
}

/** 通知 1 件。マウスが乗っている間・フォーカスがある間は、自動で消えるまでの時間を止める */
function ToastItem({ record, classNames }: { record: ToastRecord; classNames?: Classes }) {
  const t = useTranslate()
  const hovered = useRef(false)
  const { id, variant, title, message, action, dismissible } = record
  const hasTitle = title != null && title !== false && title !== ''

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const el = event.currentTarget
    setTimeout(() => {
      if (!hovered.current && !el.matches(':focus-within')) resumeToast(id)
    })
  }

  return (
    <div
      data-part="toast"
      data-variant={variant}
      data-toast-id={id}
      className={cx(TOAST, classNames?.toast)}
      onPointerEnter={() => {
        hovered.current = true
        pauseToast(id)
      }}
      onPointerLeave={(event) => {
        hovered.current = false
        if (!event.currentTarget.matches(':focus-within')) resumeToast(id)
      }}
      onFocus={() => pauseToast(id)}
      onBlur={handleBlur}
    >
      <span data-part="icon" className={cx('jb:mt-0.5 jb:inline-flex jb:shrink-0', ICON_COLOR[variant], classNames?.icon)}>
        {renderIcon(ICON[variant], 'jb:size-5')}
      </span>
      <div data-part="content" className={cx('jb:min-w-0 jb:flex-1', classNames?.content)}>
        <span className="jb:sr-only">{t(LABEL[variant])}: </span>
        {hasTitle ? (
          <div data-part="title" className={cx('jb:font-semibold', classNames?.title)}>
            {title}
          </div>
        ) : null}
        <div data-part="body" className={cx(hasTitle && 'jb:mt-0.5 jb:text-fg-muted', classNames?.body)}>
          {message}
        </div>
        {action ? (
          <div data-part="actions" className={cx('jb:mt-2 jb:flex jb:gap-2', classNames?.actions)}>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                action.onClick?.()
                toast.dismiss(id)
              }}
            >
              {action.label}
            </Button>
          </div>
        ) : null}
      </div>
      {dismissible ? (
        <button
          type="button"
          data-part="close-button"
          className={cx(CLOSE, classNames?.['close-button'])}
          aria-label={t('toast.dismiss')}
          onClick={() => toast.dismiss(id)}
        >
          {renderIcon(xMark, 'jb:size-4')}
        </button>
      ) : null}
    </div>
  )
}
