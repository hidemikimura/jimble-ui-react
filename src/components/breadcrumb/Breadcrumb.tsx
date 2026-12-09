import {
  Children,
  createContext,
  isValidElement,
  useContext,
  type ComponentPropsWithRef,
  type ReactElement,
  type ReactNode,
} from 'react'
import { useTranslate } from '../../i18n'
import { chevronRight } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { renderIcon } from '../../internal/render-icon'

export type BreadcrumbPart = 'base' | 'list'
export type BreadcrumbItemPart = 'base' | 'separator' | 'link' | 'current'

/** renderLink に渡す属性。そのままリンク要素（ルーターの Link など）に付ける */
export interface BreadcrumbLinkProps {
  href: string
  className: string
  'data-part': 'link'
  children: ReactNode
}

/** リンクの描き方を差し替える関数（ルーターの Link を使うときなど） */
export type BreadcrumbRenderLink = (props: BreadcrumbLinkProps) => ReactElement

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
// 元の host（display: block）と base（nav）を 1 つの要素にまとめる。
const BASE = 'jimble jb:block'
const LIST =
  'jb:flex jb:flex-wrap jb:items-center jb:gap-y-1 jb:text-sm jb:[justify-content:var(--jimble-breadcrumb-justify,flex-start)]'
// 元の host（display: inline-flex）と base を 1 つの li にまとめる。
// 最初の項目の前には区切りを出さない（group-first）。
const ITEM = 'jb:group/crumb jb:inline-flex jb:items-center'
const SEPARATOR = 'jb:mx-1.5 jb:text-fg-muted jb:group-first/crumb:hidden'
const LINK =
  'jb:rounded-sm jb:text-fg-muted jb:underline-offset-2 jb:hover:text-fg jb:hover:underline jb:outline jb:outline-1 ' +
  'jb:outline-transparent jb:focus-visible:outline-2 jb:focus-visible:outline-offset-2 jb:focus-visible:outline-focus'
const CURRENT = 'jb:font-medium jb:text-fg'

interface ItemContextValue {
  /** 並びの最後の項目か（href が無ければ現在のページになる） */
  last: boolean
  /** 親の Breadcrumb に渡されたリンクの描き方 */
  renderLink?: BreadcrumbRenderLink
}
const ItemContext = createContext<ItemContextValue>({ last: false })

export interface BreadcrumbProps extends ComponentPropsWithRef<'nav'> {
  /** nav の名前。省略すると「パンくずリスト」（辞書の breadcrumb.label） */
  label?: string
  /** 全項目のリンクの描き方（ルーターの Link など）。項目の renderLink が優先する */
  renderLink?: BreadcrumbRenderLink
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<BreadcrumbPart, string>>
  /** BreadcrumbItem を並べる。現在のページを最後に置く */
  children?: ReactNode
}

/**
 * パンくずリスト。`nav` ランドマークの中に順序付きリストで `BreadcrumbItem` を並べる。現在のページを最後に置く。
 *
 * @cssprop [--jimble-breadcrumb-justify=flex-start] - 横の位置（`flex-start` / `center` / `flex-end`）
 */
export function Breadcrumb({
  label,
  renderLink,
  classNames,
  className,
  children,
  ...rest
}: BreadcrumbProps) {
  const t = useTranslate()
  const items = Children.toArray(children).filter(isValidElement)
  return (
    <nav
      aria-label={label ?? t('breadcrumb.label')}
      data-jimble="breadcrumb"
      data-part="base"
      {...rest}
      className={cx(BASE, classNames?.base, className)}
    >
      <ol data-part="list" className={cx(LIST, classNames?.list)}>
        {items.map((item, i) => (
          <ItemContext.Provider
            key={item.key ?? i}
            value={{ last: i === items.length - 1, renderLink }}
          >
            {item}
          </ItemContext.Provider>
        ))}
      </ol>
    </nav>
  )
}

export interface BreadcrumbItemProps extends Omit<ComponentPropsWithRef<'li'>, 'children'> {
  /** リンク先。無い最後の項目（または current）は現在のページ */
  href?: string
  /** 現在のページ（aria-current="page"）。href があってもリンクにしない */
  current?: boolean
  /** この項目のリンクの描き方（ルーターの Link など）。省略すると親の renderLink、それも無ければ `<a>` */
  renderLink?: BreadcrumbRenderLink
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<BreadcrumbItemPart, string>>
  /** 項目の文字 */
  children?: ReactNode
}

/** パンくずの 1 項目。`href` があればリンク。`href` が無い最後の項目（または `current`）は現在のページ */
export function BreadcrumbItem({
  href,
  current = false,
  renderLink,
  classNames,
  className,
  children,
  ...rest
}: BreadcrumbItemProps) {
  const ctx = useContext(ItemContext)
  const isCurrent = current || (!href && ctx.last)
  const render = renderLink ?? ctx.renderLink

  let content: ReactNode
  if (href && !isCurrent) {
    const linkProps: BreadcrumbLinkProps = {
      href,
      className: cx(LINK, classNames?.link),
      'data-part': 'link',
      children,
    }
    content = render ? render(linkProps) : <a {...linkProps} />
  } else {
    content = (
      <span
        data-part="current"
        className={cx(CURRENT, classNames?.current)}
        aria-current={isCurrent ? 'page' : undefined}
      >
        {children}
      </span>
    )
  }

  return (
    <li
      data-jimble="breadcrumb-item"
      data-part="base"
      data-current={isCurrent || undefined}
      {...rest}
      className={cx(ITEM, classNames?.base, className)}
    >
      <span data-part="separator" className={cx(SEPARATOR, classNames?.separator)} aria-hidden="true">
        {renderIcon(chevronRight, 'jb:size-4')}
      </span>
      {content}
    </li>
  )
}
