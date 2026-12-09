import type { ComponentPropsWithRef, MouseEvent, ReactNode } from 'react'
import { useTranslate } from '../../i18n'
import { spinner } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { warn } from '../../internal/env'
import { renderIcon } from '../../internal/render-icon'

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'
export type ButtonPart = 'base' | 'label' | 'prefix' | 'suffix' | 'spinner'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
// 公開 CSS 変数 → 内部変数(--_x) → ユーティリティ、の順に受ける（元の設計書 §13.3）。
const VARIANT: Record<ButtonVariant, string> = {
  primary:
    'jb:[--_bg:var(--jimble-button-primary-bg,var(--jimble-button-bg,var(--_t-color-primary-600)))] ' +
    'jb:[--_bg-hover:var(--jimble-button-primary-bg-hover,var(--jimble-button-bg-hover,var(--_t-color-primary-500)))] ' +
    'jb:[--_fg-hover:var(--jimble-button-primary-fg-hover,var(--jimble-button-fg-hover,var(--_fg)))] ' +
    'jb:[--_fg:var(--jimble-button-fg,var(--_t-color-fg-on-primary))] ' +
    'jb:[--_ring:var(--jimble-button-ring,transparent)] jb:[--_shadow:var(--jimble-button-shadow,var(--_t-shadow-sm))]',
  secondary:
    'jb:[--_bg:var(--jimble-button-secondary-bg,var(--jimble-button-bg,var(--_t-color-surface)))] ' +
    'jb:[--_bg-hover:var(--jimble-button-secondary-bg-hover,var(--jimble-button-bg-hover,var(--_t-color-surface-muted)))] ' +
    'jb:[--_fg-hover:var(--jimble-button-secondary-fg-hover,var(--jimble-button-fg-hover,var(--_fg)))] ' +
    'jb:[--_fg:var(--jimble-button-fg,var(--_t-color-fg))] ' +
    'jb:[--_ring:var(--jimble-button-ring,var(--_t-color-line-button))] jb:[--_shadow:var(--jimble-button-shadow,var(--_t-shadow-sm))]',
  danger:
    'jb:[--_bg:var(--jimble-button-danger-bg,var(--jimble-button-bg,var(--_t-color-danger-600)))] ' +
    'jb:[--_bg-hover:var(--jimble-button-danger-bg-hover,var(--jimble-button-bg-hover,var(--_t-color-danger-700)))] ' +
    'jb:[--_fg-hover:var(--jimble-button-danger-fg-hover,var(--jimble-button-fg-hover,var(--_fg)))] ' +
    'jb:[--_fg:var(--jimble-button-fg,var(--_t-color-fg-on-primary))] ' +
    'jb:[--_ring:var(--jimble-button-ring,transparent)] jb:[--_shadow:var(--jimble-button-shadow,var(--_t-shadow-sm))]',
  ghost:
    'jb:[--_bg:var(--jimble-button-ghost-bg,var(--jimble-button-bg,transparent))] ' +
    'jb:[--_bg-hover:var(--jimble-button-ghost-bg-hover,var(--jimble-button-bg-hover,var(--_t-color-surface-sunken)))] ' +
    'jb:[--_fg-hover:var(--jimble-button-ghost-fg-hover,var(--jimble-button-fg-hover,var(--_fg)))] ' +
    'jb:[--_fg:var(--jimble-button-fg,var(--_t-color-fg))] ' +
    'jb:[--_ring:var(--jimble-button-ring,transparent)] jb:[--_shadow:var(--jimble-button-shadow,none)]',
}
const SIZE: Record<ButtonSize, string> = {
  sm:
    'jb:[--_h:var(--jimble-button-height,var(--jimble-control-height-sm,2rem))] ' +
    'jb:[--_px:var(--jimble-button-padding-x,calc(var(--_t-spacing)*2.5))] ' +
    'jb:[--_gap:var(--jimble-button-gap,calc(var(--_t-spacing)*1.5))] jb:text-sm',
  md:
    'jb:[--_h:var(--jimble-button-height,var(--jimble-control-height-md,2.25rem))] ' +
    'jb:[--_px:var(--jimble-button-padding-x,calc(var(--_t-spacing)*3))] ' +
    'jb:[--_gap:var(--jimble-button-gap,calc(var(--_t-spacing)*2))] jb:text-sm',
  lg:
    'jb:[--_h:var(--jimble-button-height,var(--jimble-control-height-lg,2.5rem))] ' +
    'jb:[--_px:var(--jimble-button-padding-x,calc(var(--_t-spacing)*4))] ' +
    'jb:[--_gap:var(--jimble-button-gap,calc(var(--_t-spacing)*2))] jb:text-base',
}
const BASE =
  'jb:inline-flex jb:min-h-(--_h) jb:items-center jb:justify-center jb:whitespace-nowrap jb:select-none jb:relative jb:isolate jb:before:pointer-events-none jb:before:absolute jb:before:inset-0 jb:before:-z-10 jb:before:rounded-[inherit] jb:before:[box-shadow:var(--_shadow)] ' +
  'jb:cursor-pointer jb:bg-(--_bg) jb:text-(--_fg) jb:hover:bg-(--_bg-hover) jb:hover:text-(--_fg-hover) ' +
  'jb:ring-1 jb:ring-inset jb:ring-(--_ring) jb:[border-radius:var(--jimble-button-radius,var(--_t-radius-control))] ' +
  'jb:[font-weight:var(--jimble-button-font-weight,600)] jb:gap-(--_gap) ' +
  'jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:focus-visible:ring-2 jb:focus-visible:ring-inset jb:focus-visible:ring-focus ' +
  'jb:disabled:cursor-not-allowed jb:disabled:opacity-(--jimble-opacity-disabled,0.5) ' +
  'jb:aria-disabled:cursor-not-allowed jb:aria-disabled:opacity-(--jimble-opacity-disabled,0.5) jb:aria-busy:cursor-progress'
const PADDING = 'jb:px-(--_px)'
const ICON_ONLY = 'jb:w-(--_h) jb:p-0'
const BLOCK = 'jb:flex jb:w-full'

type NativeButtonProps = Omit<ComponentPropsWithRef<'button'>, 'type' | 'prefix'>
type NativeAnchorProps = Omit<ComponentPropsWithRef<'a'>, 'type' | 'prefix'>

interface ButtonOwnProps {
  /** 見た目。既定は secondary */
  variant?: ButtonVariant
  /** 高さ 32 / 36 / 40px。既定は md */
  size?: ButtonSize
  /** ネイティブと違い既定は button（誤送信を避ける） */
  type?: 'button' | 'submit' | 'reset'
  /** 操作不可。フォーカスもできない */
  disabled?: boolean
  /** 処理中。クリック無効・スピナー表示。フォーカスは維持する */
  loading?: boolean
  /** アイコンのみ（正方形）。aria-label が必須 */
  iconOnly?: boolean
  /** 幅いっぱいに広げる */
  block?: boolean
  /** ラベルの前のアイコンなど（元の prefix スロット） */
  prefix?: ReactNode
  /** ラベルの後のアイコンなど（元の suffix スロット） */
  suffix?: ReactNode
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<ButtonPart, string>>
  /** ボタンの文字（ラベル） */
  children?: ReactNode
}

export type ButtonProps = ButtonOwnProps &
  (
    | ({ href?: undefined } & Omit<NativeButtonProps, keyof ButtonOwnProps>)
    | ({
        /** リンク先。付けると `<a>` として描画する（`target`・`rel` などのリンクの属性も受け取る） */
        href: string
      } & Omit<NativeAnchorProps, keyof ButtonOwnProps>)
  )

/**
 * ボタン。操作の実行・ページ遷移に使う。`href` があるとリンク（`<a>`）として描画する。
 *
 * 状態は data 属性で CSS から選べる: `data-loading` / `data-disabled` / `data-icon-only`。
 *
 * @cssprop [--jimble-button-radius] - 角丸
 * @cssprop [--jimble-button-height] - 高さ（最小）
 * @cssprop [--jimble-button-padding-x] - 左右の余白
 * @cssprop [--jimble-button-gap] - アイコンとラベルの間隔
 * @cssprop [--jimble-button-font-weight] - 文字の太さ
 * @cssprop [--jimble-button-bg] / [--jimble-button-bg-hover] / [--jimble-button-fg] / [--jimble-button-fg-hover] - 色
 * @cssprop [--jimble-button-{primary,secondary,danger,ghost}-{bg,bg-hover,fg-hover}] - variant ごとの色
 * @cssprop [--jimble-button-ring] - 枠（ring）の色
 * @cssprop [--jimble-button-shadow] - 影（`none` で影なし）
 */
export function Button(props: ButtonProps) {
  const {
    variant = 'secondary',
    size = 'md',
    type = 'button',
    disabled = false,
    loading = false,
    iconOnly = false,
    block = false,
    prefix,
    suffix,
    classNames,
    className,
    children,
    onClick,
    ...rest
  } = props as ButtonOwnProps & NativeButtonProps & { href?: string; onClick?: (e: MouseEvent<HTMLElement>) => void }
  const t = useTranslate()

  if (iconOnly && !rest['aria-label'] && !rest['aria-labelledby']) {
    warn('Button', 'iconOnly のときは aria-label が必要です（アイコンだけでは名前が伝わりません）。')
  }

  const classes = cx(
    'jimble jb:align-middle',
    BASE,
    VARIANT[variant] ?? VARIANT.secondary,
    SIZE[size] ?? SIZE.md,
    iconOnly ? ICON_ONLY : PADDING,
    block && BLOCK,
    classNames?.base,
    className,
  )
  const inert = disabled || loading
  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (inert) {
      event.preventDefault()
      return
    }
    onClick?.(event)
  }

  const content = (
    <>
      {loading ? (
        <>
          <span data-part="spinner" className={cx('jb:inline-flex jb:motion-safe:animate-spin', classNames?.spinner)}>
            {renderIcon(spinner, 'jb:size-4')}
          </span>
          <span className="jb:sr-only">{t('common.loading')}</span>
        </>
      ) : null}
      {prefix != null ? (
        <span data-part="prefix" className={cx('jb:inline-flex', classNames?.prefix)}>
          {prefix}
        </span>
      ) : null}
      <span data-part="label" className={cx('jb:inline-flex jb:items-center', classNames?.label)}>
        {children}
      </span>
      {suffix != null ? (
        <span data-part="suffix" className={cx('jb:inline-flex', classNames?.suffix)}>
          {suffix}
        </span>
      ) : null}
    </>
  )

  const common = {
    'data-jimble': 'button',
    'data-part': 'base',
    // テーマの CSS が見た目の種類ごとに変数を変えられるように（元の [variant] 属性に当たる）
    'data-variant': variant,
    'data-loading': loading || undefined,
    'data-disabled': disabled || undefined,
    'data-icon-only': iconOnly || undefined,
    'aria-busy': loading || undefined,
    className: classes,
    onClick: handleClick,
  }

  if (rest.href !== undefined) {
    const { href, target, rel, ...anchorRest } = rest as NativeAnchorProps & { href: string }
    return (
      <a
        {...anchorRest}
        {...common}
        href={disabled ? undefined : href}
        target={target}
        rel={rel ?? (target === '_blank' ? 'noopener' : undefined)}
        role={disabled ? 'link' : anchorRest.role}
        aria-disabled={inert || undefined}
      >
        {content}
      </a>
    )
  }
  return (
    <button
      {...(rest as NativeButtonProps)}
      {...common}
      type={type}
      disabled={disabled}
      aria-disabled={loading && !disabled ? true : undefined}
    >
      {content}
    </button>
  )
}
