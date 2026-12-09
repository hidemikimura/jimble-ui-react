import type { ComponentPropsWithRef, ReactNode } from 'react'
import { useTranslate, type MessageKey } from '../../i18n'
import {
  checkCircle,
  exclamationTriangle,
  informationCircle,
  xCircle,
  xMark,
} from '../../icons/generated'
import type { IconDef } from '../../icons/types'
import { cx } from '../../internal/cx'
import { renderIcon } from '../../internal/render-icon'
import { useControllableState } from '../../internal/use-controllable'

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger'
export type AlertPart = 'base' | 'icon' | 'content' | 'title' | 'body' | 'actions' | 'close-button'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
const VARIANT: Record<AlertVariant, string> = {
  info: 'jb:bg-surface-info jb:text-fg-info-strong jb:ring-icon-info/20',
  success: 'jb:bg-surface-success jb:text-fg-success-strong jb:ring-icon-success/20',
  warning: 'jb:bg-surface-warning jb:text-fg-warning-strong jb:ring-icon-warning/20',
  danger: 'jb:bg-surface-danger jb:text-fg-danger-strong jb:ring-icon-danger/20',
}
const ICON_COLOR: Record<AlertVariant, string> = {
  info: 'jb:text-icon-info',
  success: 'jb:text-icon-success',
  warning: 'jb:text-icon-warning',
  danger: 'jb:text-icon-danger',
}
const ICON: Record<AlertVariant, IconDef> = {
  info: informationCircle,
  success: checkCircle,
  warning: exclamationTriangle,
  danger: xCircle,
}
const LABEL: Record<AlertVariant, MessageKey> = {
  info: 'alert.info',
  success: 'alert.success',
  warning: 'alert.warning',
  danger: 'alert.danger',
}
// 元の host（display: block）と base（flex）を 1 つの要素にまとめる
const BASE =
  'jimble jb:flex jb:items-start jb:gap-3 jb:p-(--jimble-alert-padding,calc(var(--_t-spacing)*4)) jb:ring-1 jb:ring-inset ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:[border-radius:var(--jimble-alert-radius,var(--_t-radius-card))]'
const CLOSE =
  'jb:inline-flex jb:size-6 jb:shrink-0 jb:items-center jb:justify-center jb:rounded-md jb:cursor-pointer ' +
  'jb:text-current jb:hover:[background-color:color-mix(in_oklab,currentColor_8%,transparent)] jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:focus-visible:ring-2 jb:focus-visible:ring-inset jb:focus-visible:ring-focus'

export interface AlertProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  /** 種別。未知の値は info にフォールバックする */
  variant?: AlertVariant
  /** 閉じるボタンを表示する */
  dismissible?: boolean
  /** 見出し（元の title スロット） */
  title?: ReactNode
  /** 既定のアイコンの差し替え（元の icon スロット） */
  icon?: ReactNode
  /** 本文の下に置く操作（元の actions スロット） */
  actions?: ReactNode
  /** 表示するか（制御）。閉じるボタンを押しても、親が false にするまで消えない */
  open?: boolean
  /** 最初に表示するか（非制御）。既定は true */
  defaultOpen?: boolean
  /** 閉じるボタンが押された（元の jimble-dismiss）。閉じさせたくないときは `open` で制御する */
  onDismiss?: () => void
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<AlertPart, string>>
}

function hasContent(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== ''
}

/**
 * ページ内の通知。danger / warning は role="alert"（即時に読み上げ）、それ以外は role="status"。
 * 色だけで種別を伝えないよう、種別名（「エラー」など）を視覚的に隠したテキストで補う。
 *
 * @cssprop [--jimble-alert-radius=var(--jimble-radius-card)] - 角丸
 * @cssprop [--jimble-alert-padding=4 単位(1rem)] - 内側の余白
 */
export function Alert({
  variant = 'info',
  dismissible = false,
  title,
  icon,
  actions,
  open,
  defaultOpen = true,
  onDismiss,
  className,
  classNames,
  children,
  ...rest
}: AlertProps) {
  const t = useTranslate()
  const [isOpen, setOpen] = useControllableState(open, defaultOpen)
  if (!isOpen) return null

  const known: AlertVariant = variant in VARIANT ? variant : 'info'
  const role = known === 'danger' || known === 'warning' ? 'alert' : 'status'
  const showTitle = hasContent(title)
  const showActions = hasContent(actions)
  const dismiss = () => {
    onDismiss?.()
    setOpen(false)
  }

  return (
    <div
      role={role}
      data-jimble="alert"
      data-part="base"
      data-variant={known}
      {...rest}
      className={cx(BASE, VARIANT[known], classNames?.base, className)}
    >
      <span
        data-part="icon"
        className={cx('jb:mt-0.5 jb:inline-flex jb:shrink-0', ICON_COLOR[known], classNames?.icon)}
      >
        {hasContent(icon) ? icon : renderIcon(ICON[known], 'jb:size-5')}
      </span>
      <div data-part="content" className={cx('jb:min-w-0 jb:flex-1 jb:text-sm', classNames?.content)}>
        <span className="jb:sr-only">{t(LABEL[known])}: </span>
        {showTitle ? (
          <div data-part="title" className={cx('jb:font-semibold', classNames?.title)}>
            {title}
          </div>
        ) : null}
        <div data-part="body" className={cx(showTitle && 'jb:mt-1', classNames?.body) || undefined}>
          {children}
        </div>
        {showActions ? (
          <div data-part="actions" className={cx('jb:mt-3 jb:flex jb:gap-2', classNames?.actions)}>
            {actions}
          </div>
        ) : null}
      </div>
      {dismissible ? (
        <button
          type="button"
          data-part="close-button"
          className={cx(CLOSE, classNames?.['close-button'])}
          aria-label={t('alert.dismiss')}
          onClick={dismiss}
        >
          {renderIcon(xMark, 'jb:size-5')}
        </button>
      ) : null}
    </div>
  )
}
