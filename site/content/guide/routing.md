---
title: ルーターと組み合わせる
order: 5
description: react-router などのリンクを、SidebarNav と Breadcrumb に差し込む方法
---

jimble-ui-react には、ルーターが**ありません**。元の Web Components 版の `<jimble-router>` は移植していません。React のアプリは、react-router・TanStack Router・Next.js などのルーターをすでに使っているためです。

その代わりに、リンクを描く部品は、リンクの描き方を差し替えられます。ルーターのリンクの部品（react-router の `Link` など）に描かせれば、クリックでページを読み込み直さずに移動します。

| 部品                                              | 差し替える props                                 | 受け取る属性の型      |
| ------------------------------------------------- | ------------------------------------------------ | --------------------- |
| [NavItem](../../components/sidebar-nav/)          | `render`                                         | `NavItemLinkProps`    |
| [Breadcrumb](../../components/breadcrumb/)・BreadcrumbItem | `renderLink`（Breadcrumb に書くと全項目に効き、項目の指定が優先） | `BreadcrumbLinkProps` |

受け取った属性（`className`・`aria-current`・`data-part`・`children` など）は、**すべて**自分のリンクの部品に広げて返します。部品の見た目と、現在のページの読み上げは、この属性で付きます。`href` は部品に渡したものがそのまま入るので、ルーターが `to` を使うなら、`to` に渡し直します。

## react-router の例

```tsx
import { Link, useLocation } from 'react-router'
import {
  Breadcrumb,
  BreadcrumbItem,
  Icon,
  NavItem,
  SidebarNav,
  type BreadcrumbRenderLink,
  type NavItemLinkProps,
} from '@hidemikimura/jimble-ui-react'
import { home, shoppingCart } from '@hidemikimura/jimble-ui-react/icons'

// NavItem の render: href を to に渡し直す
function renderNavLink({ href = '/', ...props }: NavItemLinkProps) {
  return <Link {...props} to={href} />
}

// Breadcrumb の renderLink
const renderCrumbLink: BreadcrumbRenderLink = ({ href, ...props }) => <Link {...props} to={href} />

export function Sidebar() {
  const { pathname } = useLocation()
  return (
    <SidebarNav>
      <NavItem href="/" current={pathname === '/'} icon={<Icon icon={home} />} render={renderNavLink}>
        ダッシュボード
      </NavItem>
      <NavItem
        href="/orders"
        current={pathname.startsWith('/orders')}
        icon={<Icon icon={shoppingCart} />}
        render={renderNavLink}
      >
        注文
      </NavItem>
    </SidebarNav>
  )
}

export function OrderBreadcrumb({ id }: { id: string }) {
  return (
    <Breadcrumb renderLink={renderCrumbLink}>
      <BreadcrumbItem href="/">ホーム</BreadcrumbItem>
      <BreadcrumbItem href="/orders">注文</BreadcrumbItem>
      <BreadcrumbItem>注文 {id}</BreadcrumbItem>
    </Breadcrumb>
  )
}
```

- **どれが現在のページかは、アプリが決めます。** NavItem に `current` を付けると、`aria-current="page"` と現在のページの見た目になります。上の例では、react-router の `useLocation()` で判定しています（`useMatch()` などでもかまいません）。react-router の `NavLink` の `isActive` は使わず、`current` で渡してください（見た目と読み上げを部品が付けるため）。
- Breadcrumb は、`href` の無い最後の項目（または `current` を付けた項目）が現在のページになり、リンクにしません。
- Next.js の `Link` は `href` を受け取るので、`render={(props) => <Link {...props} href="/orders" />}` のように、そのまま広げられます。
- [NavGroup](../../components/sidebar-nav/) は、中に `current` の NavItem があると、最初から開きます（非制御で `defaultOpen` を指定しないとき）。

## AppShell との組み合わせ

[AppShell](../../components/app-shell/) は、狭い画面ではサイドバーをドロワーとして開きます。ドロワーの中のリンク（`a[href]`）をたどると、ドロワーは自動で閉じます。ルーターのリンクも `<a href>` として描かれるので、そのまま閉じます。

ページの中身は、ルーターの出口（react-router の `<Outlet />` など）を AppShell の中身に置きます。

```tsx
<AppShell sidebar={<Sidebar />} …>
  <Outlet />
</AppShell>
```

AppShell の props は、[AppShell のページ](../../components/app-shell/) を見てください。

## ボタン・ページ送りでの移動

- [Button](../../components/button/) の `href` は、普通の `<a>` として描きます。ルーターで移動するときは、`onClick` で `navigate()` を呼ぶか、ルーターのリンクの部品を使います。
- [Pagination](../../components/pagination/) は、既定ではボタンで、`onPageChange(page, event)` でページの変化を受けます。URL にページ番号を持つなら、`onPageChange` で react-router の `setSearchParams()` や `navigate()` を呼びます。`hrefTemplate` / `getHref` を付けると普通の `<a>` で描くので（描き方は差し替えられません）、ルーターで移動するなら、`onPageChange` で `event.preventDefault()` してから `navigate()` します。
- [CommandPalette](../../components/command-palette/) の `Command` に `href` を付けると、閉じたあとに移動します。既定は `location.assign()`（ページの読み込み直し）なので、ルーターで移動するときは、CommandPalette の `onNavigate` に `navigate` を渡します（`onNavigate={(href) => navigate(href)}`）。
