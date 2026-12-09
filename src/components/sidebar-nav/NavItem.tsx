import type {
  ComponentPropsWithRef,
  MouseEventHandler,
  ReactNode,
  Ref,
} from 'react'
import { cx } from '../../internal/cx'
import {
  BADGE,
  CURRENT,
  ICON,
  ICON_CURRENT,
  ICON_STYLE,
  IDLE,
  INITIAL,
  LABEL,
  LABEL_HIDDEN,
  LINK,
} from './classes'
import { initialOf, textOf, useSidebarCompact } from './sidebar-context'

export type NavItemPart = 'item' | 'link' | 'icon' | 'initial' | 'label' | 'badge'

/**
 * `render` に渡す属性。ルーターのリンク（react-router の `Link`、Next.js の `Link` など）にそのまま広げる。
 * `href` は NavItem に渡したもの（ルーターが `to` を使うなら、自分で渡す）。
 */
export interface NavItemLinkProps {
  ref?: Ref<HTMLAnchorElement>
  href?: string
  target?: string
  rel?: string
  className: string
  'aria-current'?: 'page'
  'data-part': 'link'
  onClick?: MouseEventHandler<HTMLElement>
  children: ReactNode
  [attribute: `data-${string}` | `aria-${string}`]: unknown
}

interface NavItemOwnProps {
  /** 行き先。指定するとリンク（`<a>`）、無ければボタン（`<button type="button">`）になる */
  href?: string
  /** リンクの target。`_blank` なら rel="noopener" を付ける */
  target?: string
  /** 現在のページ（`aria-current="page"`）。どれが今かは、アプリが決める */
  current?: boolean
  /** 前に置くアイコン（`<Icon icon={home} />` など）。細い表示でも意味が伝わるよう、付けることを勧める */
  icon?: ReactNode
  /** 後ろに置くバッジ（件数など）。細い表示では見えなくなる（読み上げには残る） */
  badge?: ReactNode
  /**
   * リンクの描き方を差し替える（ルーター連携用）。受け取った属性を、自分のリンクの部品に広げて返す。
   * 例: `render={(props) => <Link {...props} to="/orders" />}`
   */
  render?: (props: NavItemLinkProps) => ReactNode
  /** クリック。ボタンの項目の動作や、リンクの遷移の前の処理に使う */
  onClick?: MouseEventHandler<HTMLElement>
  /** リンク・ボタンへの ref */
  ref?: Ref<HTMLElement>
  /** 項目の文字 */
  children?: ReactNode
  /** 内部の要素に足すクラス（元の ::part() の代わり）。`className` はリンク・ボタンに付く */
  classNames?: Partial<Record<NavItemPart, string>>
}

export type NavItemProps = NavItemOwnProps &
  Omit<ComponentPropsWithRef<'a'>, keyof NavItemOwnProps | 'type'>

/**
 * ナビゲーションの項目（`SidebarNav` / `NavGroup` の中に置く）。`href` があればリンク、無ければボタン。
 * 現在のページは `current`（`aria-current="page"`）。
 *
 * - `className`・`ref`・その他の属性は、リンク（ボタン）に付く。一覧の項目（li）には `classNames.item`。
 * - ルーターと組み合わせるときは `render` で、自分のリンクの部品に描かせる。
 */
export function NavItem({
  href,
  target,
  current = false,
  icon,
  badge,
  render,
  onClick,
  ref,
  children,
  className,
  classNames,
  ...rest
}: NavItemProps) {
  const compact = useSidebarCompact()
  const hasIcon = icon != null && icon !== false
  const hasBadge = badge != null && badge !== false

  const content = (
    <>
      {hasIcon ? (
        <span data-part="icon" style={ICON_STYLE} className={cx(current ? ICON_CURRENT : ICON, classNames?.icon)}>
          {icon}
        </span>
      ) : null}
      {compact && !hasIcon ? (
        // 読み上げでは項目名が読まれるので、頭文字は隠す
        <span data-part="initial" aria-hidden="true" className={cx(INITIAL, classNames?.initial)}>
          {initialOf(textOf(children))}
        </span>
      ) : null}
      <span data-part="label" className={cx(compact ? LABEL_HIDDEN : LABEL, classNames?.label)}>
        {children}
      </span>
      {hasBadge ? (
        <span data-part="badge" className={cx(compact ? LABEL_HIDDEN : BADGE, classNames?.badge)}>
          {badge}
        </span>
      ) : null}
    </>
  )

  const shared = {
    ...rest,
    'aria-current': current ? ('page' as const) : undefined,
    'data-part': 'link' as const,
    className: cx(LINK, current ? CURRENT : IDLE, classNames?.link, className),
    onClick,
  }
  const rel = target === '_blank' ? 'noopener' : undefined

  let link: ReactNode
  if (render) {
    link = render({ ...shared, ref, href, target, rel, children: content } as NavItemLinkProps)
  } else if (href !== undefined) {
    link = (
      <a {...shared} ref={ref as Ref<HTMLAnchorElement>} href={href} target={target} rel={rel}>
        {content}
      </a>
    )
  } else {
    const buttonProps = shared as unknown as ComponentPropsWithRef<'button'>
    link = (
      <button
        {...buttonProps}
        ref={ref as Ref<HTMLButtonElement>}
        type="button"
        className={cx(shared.className, 'jb:cursor-pointer jb:text-start')}
      >
        {content}
      </button>
    )
  }

  return (
    <li data-jimble="nav-item" data-part="item" data-current={current || undefined} className={cx('jb:block', classNames?.item)}>
      {link}
    </li>
  )
}
