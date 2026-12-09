import type { ComponentPropsWithRef, ReactNode } from 'react'
import { useTranslate, type MessageKey } from '../../i18n'
import { exclamationTriangle, informationCircle, xCircle, xMark } from '../../icons/generated'
import type { IconDef } from '../../icons/types'
import { cx } from '../../internal/cx'
import { renderIcon } from '../../internal/render-icon'
import { useControllableState } from '../../internal/use-controllable'

export type BannerVariant = 'info' | 'warning' | 'danger'
export type BannerPart = 'base' | 'icon' | 'content' | 'actions' | 'close-button'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
// 塗りつぶした色。既定は private 変数（--_bg / --_fg）で持ち、公開変数 --jimble-banner-* が勝つ
const VARIANT: Record<BannerVariant, string> = {
  info: 'jb:[--_bg:var(--_t-color-surface-inverse)] jb:[--_fg:var(--_t-color-fg-on-primary)]',
  warning: 'jb:[--_bg:var(--_t-color-warning-300)] jb:[--_fg:var(--_t-color-neutral-900)]',
  danger: 'jb:[--_bg:var(--_t-color-danger-600)] jb:[--_fg:var(--_t-color-fg-on-primary)]',
}
const ICON: Record<BannerVariant, IconDef> = {
  info: informationCircle,
  warning: exclamationTriangle,
  danger: xCircle,
}
const LABEL: Record<BannerVariant, MessageKey> = {
  info: 'alert.info',
  warning: 'alert.warning',
  danger: 'alert.danger',
}
// 元の host（display: block）と base（flex）を 1 つの要素にまとめる
const BASE =
  'jimble jb:flex jb:min-h-10 jb:items-center jb:gap-3 jb:px-4 jb:py-2 jb:text-sm jb:font-medium ' +
  'jb:bg-(--jimble-banner-bg,var(--_bg)) jb:[color:var(--jimble-banner-text,var(--_fg))] jb:outline jb:outline-1 jb:outline-transparent'
const CONTENT =
  'jb:flex jb:min-w-0 jb:flex-1 jb:flex-wrap jb:items-center jb:justify-center jb:gap-x-3 jb:gap-y-1 jb:text-center'
// 本文の直下のリンクは、文字の色を引き継いで下線。フォーカスの輪は文字の色。
// 利用者のページの a の色（レイヤー外の宣言）に勝つよう、色と下線は !important にする
const TEXT =
  'jb:[&>a]:text-inherit! jb:[&>a]:underline! jb:[&>a]:underline-offset-2 ' +
  'jb:[&>a:focus-visible]:rounded-sm jb:[&>a:focus-visible]:outline-2 jb:[&>a:focus-visible]:outline-offset-2 jb:[&>a:focus-visible]:outline-current'
const CLOSE =
  'jb:inline-flex jb:size-6 jb:shrink-0 jb:items-center jb:justify-center jb:rounded-md jb:cursor-pointer jb:text-current ' +
  'jb:hover:[background-color:color-mix(in_oklab,currentColor_15%,transparent)] jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:focus-visible:outline-2 jb:focus-visible:-outline-offset-2 jb:focus-visible:outline-current'

export interface BannerProps extends ComponentPropsWithRef<'div'> {
  /** 意味の種類。未知の値は info にフォールバックする */
  variant?: BannerVariant
  /** 閉じるボタンを表示する */
  dismissible?: boolean
  /** 既定のアイコンの差し替え（元の icon スロット） */
  icon?: ReactNode
  /** 本文の横に置く操作（元の actions スロット） */
  actions?: ReactNode
  /** 表示するか（制御）。閉じるボタンを押しても、親が false にするまで消えない */
  open?: boolean
  /** 最初に表示するか（非制御）。既定は true */
  defaultOpen?: boolean
  /** 閉じるボタンが押された（元の jimble-dismiss）。閉じさせたくないときは `open` で制御する */
  onDismiss?: () => void
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<BannerPart, string>>
  /** 本文（1 文程度。リンクは直下に置く） */
  children?: ReactNode
}

function hasContent(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== ''
}

/**
 * 画面のいちばん上に、幅いっぱいで出す知らせ（保守の予定・契約の期限切れ・障害など、アプリ全体に関わること）。
 * ページの一部への知らせは `Alert`、操作の結果は通知（toast）。
 *
 * - `danger` / `warning` は `role="alert"`（すぐに読み上げる）、`info` は `role="status"`。
 * - 本文の直下の `<a>` は、文字の色を引き継いで下線が付く。
 *
 * @cssprop [--jimble-banner-bg=variant に応じる] - 背景色
 * @cssprop [--jimble-banner-text=variant に応じる] - 文字色（アイコン・リンク・フォーカスの輪も同じ色）
 */
export function Banner({
  variant = 'info',
  dismissible = false,
  icon,
  actions,
  open,
  defaultOpen = true,
  onDismiss,
  className,
  classNames,
  children,
  ...rest
}: BannerProps) {
  const t = useTranslate()
  const [isOpen, setOpen] = useControllableState(open, defaultOpen)
  if (!isOpen) return null

  const known: BannerVariant = variant in VARIANT ? variant : 'info'
  const role = known === 'info' ? 'status' : 'alert'
  const dismiss = () => {
    onDismiss?.()
    setOpen(false)
  }

  return (
    <div
      role={role}
      data-jimble="banner"
      data-part="base"
      data-variant={known}
      {...rest}
      className={cx(BASE, VARIANT[known], classNames?.base, className)}
    >
      <span data-part="icon" className={cx('jb:inline-flex jb:shrink-0', classNames?.icon)} aria-hidden="true">
        {hasContent(icon) ? icon : renderIcon(ICON[known], 'jb:size-5')}
      </span>
      <div data-part="content" className={cx(CONTENT, classNames?.content)}>
        <span className={TEXT}>
          <span className="jb:sr-only">{t(LABEL[known])}: </span>
          {children}
        </span>
        {hasContent(actions) ? (
          <span data-part="actions" className={cx('jb:inline-flex jb:flex-wrap jb:items-center jb:gap-2', classNames?.actions)}>
            {actions}
          </span>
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
