// 画面の例で使う、サイトの中のリンクの道具（ページの再読み込みをせずに移る）
import type { MouseEvent } from 'react'
import type { BreadcrumbRenderLink } from '@hidemikimura/jimble-ui-react'
import { Link, navigate } from '../../router'

/** 修飾キーなしの左クリックか（新しいタブで開くなどは、ブラウザに任せる） */
const isPlainClick = (e: MouseEvent) =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && !e.defaultPrevented

/**
 * `href` を持つ部品（Button・MenuItem）の onClick に渡す。普通のクリックなら、ルーターで移る。
 * 例: `<Button href="/orders" onClick={spaClick('/orders')}>`
 */
export function spaClick(href: string) {
  return (e: MouseEvent<HTMLElement>) => {
    if (!isPlainClick(e)) return
    e.preventDefault()
    navigate(href)
  }
}

/** Breadcrumb の renderLink（ルーターの Link で描く） */
export const renderRouterLink: BreadcrumbRenderLink = ({ href, className, children, ...rest }) => (
  <Link href={href} className={className} {...rest}>
    {children}
  </Link>
)
