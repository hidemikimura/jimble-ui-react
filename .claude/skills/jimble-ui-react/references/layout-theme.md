<!-- 生成物: scripts/gen-skill.ts が作る。直接編集しない。 -->

# AppShell・ルーター・テーマ

管理画面の骨格（AppShell）、ルーターとの組み合わせ、テーマ（余白の段階・既製のテーマ・CSS 変数・ダークモード）の詳細。

## 骨格: AppShell + SidebarNav + PageHeader

- `AppShell`: `header`（上に固定）・`sidebar`（`SidebarNav` を渡す）・`children`（本文）・`banner`（`Banner`。ヘッダーの上）。広い画面（48rem 以上）はサイドバーを常に表示、狭い画面はヘッダーのボタンでモーダルのドロワー。
- 本文は `<main>` の中に描かれる。**`children` の中に `<main>` を書かない。** スキップリンク・固定ヘッダーがフォーカスを隠さない補正は部品が持つ。
- 一覧ページの本文は `PageHeader`（`heading`・`description`・`breadcrumb` に `Breadcrumb`・`actions` に主ボタン・`level` 既定 1・`children` にタブなど）→ 絞り込み → `Table`（+ `Pagination`）の順。
- `SidebarNav`（`label` 既定「メインメニュー」）> `NavItem`（`href`・`current`・`icon`・`badge`・`render`。`href` が無ければボタンで `onClick`）/ `NavGroup`（`label`・`icon`。`current` の子があれば最初から開く。`open` / `onOpenChange` / `defaultOpen`）。
- **現在のページの判定はアプリ**: `NavItem` に `current` を付ける（`aria-current="page"`）。
- サイドバーを細くできる: `sidebarCollapsible`（アイコンだけ 4rem ⇔ 項目名つき 16rem。広い画面のみ）。項目には `icon` を付ける（無いと頭文字）。状態は `defaultSidebarCollapsed` か `sidebarCollapsed` + `onSidebarToggle(collapsed)`（覚えるなら `localStorage` に保存）。`SidebarNav` の `compact` は自動で付くので書かない。
- 狭い画面のドロワーは部品に任せる（持つなら `sidebarOpen` + `onSidebarOpenChange`）。中の `a[href]` をたどると自動で閉じる（ルーターの `Link` も `<a href>` なので閉じる）。

```tsx
import {
  AppShell,
  Breadcrumb,
  BreadcrumbItem,
  Button,
  Card,
  NavItem,
  PageHeader,
  Pagination,
  SidebarNav,
  Tab,
  TabList,
  TabPanel,
  Table,
  Tabs,
  type TableColumn,
} from '@hidemikimura/jimble-ui-react'

interface Order {
  id: string
  customer: string
  amount: string
}

const columns: TableColumn<Order>[] = [
  { key: 'id', label: '注文番号', header: true },
  { key: 'customer', label: '顧客' },
  { key: 'amount', label: '金額', align: 'end' },
]

const orders: Order[] = [
  { id: '#1024', customer: '山田 太郎', amount: '¥12,800' },
  { id: '#1023', customer: '佐藤 花子', amount: '¥3,400' },
  { id: '#1022', customer: '鈴木 一郎', amount: '¥58,000' },
]

export default function Example() {
  return (
    <AppShell
      header={<strong>jimble 管理画面</strong>}
      sidebar={
        <SidebarNav>
          <NavItem href="#">ダッシュボード</NavItem>
          <NavItem href="#" current>
            注文
          </NavItem>
          <NavItem href="#">顧客</NavItem>
        </SidebarNav>
      }
    >
      <PageHeader
        heading="注文"
        description="受け付けた注文の一覧です。"
        breadcrumb={
          <Breadcrumb>
            <BreadcrumbItem href="#">ホーム</BreadcrumbItem>
            <BreadcrumbItem>注文</BreadcrumbItem>
          </Breadcrumb>
        }
        actions={<Button variant="primary">新規注文</Button>}
      />
      <Tabs label="注文の絞り込み" style={{ marginTop: '1rem' }}>
        <TabList>
          <Tab value="all">すべて</Tab>
          <Tab value="open">未処理</Tab>
        </TabList>
        <TabPanel value="all">
          <Card footer={<Pagination defaultPage={1} total={243} pageSize={20} size="sm" />}>
            <Table label="注文一覧" columns={columns} rows={orders} rowKey="id" />
          </Card>
        </TabPanel>
        <TabPanel value="open">未処理の注文はありません。</TabPanel>
      </Tabs>
    </AppShell>
  )
}
```

## ルーターと組み合わせる

jimble-ui-react にルーターは無い（元の `<jimble-router>` は移植していない）。リンクを描く部品の描き方を差し替える。

- `NavItem` の `render(props: NavItemLinkProps)`、`Breadcrumb`（全項目）/ `BreadcrumbItem` の `renderLink`（型 `BreadcrumbRenderLink`）。
- **受け取った属性（`className`・`aria-current`・`data-part`・`children` など）は全部、自分のリンクに広げる**（見た目と読み上げがこれで付く）。`href` は部品に渡したものが入るので、`to` に渡し直す。
- react-router の `NavLink` の `isActive` は使わず、`current` で渡す。
- ページの中身は、ルーターの出口（`<Outlet />`）を `AppShell` の `children` に置く。

```tsx
import type { Ref } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import {
  AppShell,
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
function renderNavLink({ href = '/', ref, ...props }: NavItemLinkProps) {
  return <Link {...props} ref={ref as Ref<HTMLAnchorElement>} to={href} />
}

// Breadcrumb の renderLink
const renderCrumbLink: BreadcrumbRenderLink = ({ href, ...props }) => <Link {...props} to={href} />

export function Layout() {
  const { pathname } = useLocation()
  return (
    <AppShell
      header={<strong>管理画面</strong>}
      sidebar={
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
      }
    >
      <Outlet />
    </AppShell>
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

- `Breadcrumb` は `href` の無い最後の項目（か `current` の項目）が現在のページになり、リンクにしない。
- Next.js の `Link` は `href` を受けるので、`render={(props) => <Link {...props} href="/orders" />}` のように広げるだけ。
- `Button` の `href` は普通の `<a>`。ルーターで移すなら `onClick` で `navigate()`。
- `Pagination` は `onPageChange(page, event)` で `setSearchParams()` / `navigate()`。`hrefTemplate` / `getHref` で `<a>` にしたなら、`event.preventDefault()` してから `navigate()`。
- `CommandPalette` の `href` は既定で `location.assign()`。`onNavigate={(href) => navigate(href)}` を渡す。

## 余白の段階（密度）

- `import '@hidemikimura/jimble-ui-react/density.css'` を読み込み、`<html>` か要素に `data-jimble-density`: `compact`（3px・高さ 28/32/36）・`default`（既定。4px・32/36/40）・`comfortable`（5px・36/40/44）・`spacious`（6px・40/44/48）。
- 要素に付ければその中だけ。入れ子は内側が優先（ゆとりのあるページの中に詰めた表）。JS では `document.documentElement.dataset.jimbleDensity = 'compact'`。
- 変わるのは `--jimble-spacing` と `--jimble-control-height-sm` / `-md` / `-lg` だけ（文字の大きさは変わらない）。

## 既製のテーマ

- `ocean`（青・角丸小）・`forest`（緑）・`plum`（紫・角丸大）・`sand`（橙）・`high-contrast`（文字 7:1・枠とアイコン 4.5:1・フォーカスの輪 3px）。**この 5 つだけ**（存在しない名前を書かない）。
- `styles.css` の後に `import '@hidemikimura/jimble-ui-react/themes/ocean.css'`。主色・灰色・角丸が、ライトとダークの両方で変わる。
- 一部だけ変える: テーマの上に `:root { --jimble-…: … }`（テーマは詳細度 0 なので利用者の指定が勝つ。`<html data-jimble-theme>` を使うときはテーマより後に書く）。
- ページの一部だけ別のテーマ: テーマの CSS を読み込み、要素に `data-jimble-theme="forest"`。JS で切り替えるなら、使うテーマを全部読み込んで `document.documentElement.dataset.jimbleTheme` を書き換える。`Toaster` の通知はページ全体のテーマになる。
- OS の「コントラストを上げる」に合わせるなら `@import '@hidemikimura/jimble-ui-react/themes/high-contrast.css' (prefers-contrast: more);`。
- **`tokens.css` と一緒に読み込まない**（テーマより強く効く。`styles.css` だけで既定値は入っている）。

```tsx
import '@hidemikimura/jimble-ui-react/themes/ocean.css'
import '@hidemikimura/jimble-ui-react/themes/forest.css'
import '@hidemikimura/jimble-ui-react/themes/plum.css'
import '@hidemikimura/jimble-ui-react/themes/sand.css'
import '@hidemikimura/jimble-ui-react/themes/high-contrast.css'
import { Badge, Button, Card, Field, Grid, Input, Stack, Switch } from '@hidemikimura/jimble-ui-react'

const THEMES = [
  { name: 'ocean', badge: '青' },
  { name: 'forest', badge: '緑' },
  { name: 'plum', badge: '紫' },
  { name: 'sand', badge: '橙' },
  { name: 'high-contrast', badge: '高コントラスト' },
] as const

export default function Example() {
  return (
    <Grid minColumnWidth="15rem" gap={4}>
      {THEMES.map(({ name, badge }) => (
        <section key={name} data-jimble-theme={name} aria-label={name}>
          <Card
            header={
              <Stack direction="horizontal" justify="between" align="center">
                <strong>{name}</strong>
                <Badge variant="primary">{badge}</Badge>
              </Stack>
            }
            footer={
              <Stack direction="horizontal" gap={2} justify="end">
                <Button>キャンセル</Button>
                <Button variant="primary">保存</Button>
              </Stack>
            }
          >
            <Stack gap={3}>
              <Field label="名前">
                <Input defaultValue="山田 太郎" />
              </Field>
              <Switch defaultChecked>通知を受け取る</Switch>
            </Stack>
          </Card>
        </section>
      ))}
    </Grid>
  )
}
```

## CSS 変数

- `:root` に書けば全部品に届く（`--jimble-color-primary-600: #0f766e` など。主ボタンの背景は `primary-600`、hover は `primary-500`、文字は白 → 4.5:1 以上）。
- 部品固有の変数は、その部品か祖先に書く（`className` + `[data-jimble='button']` のセレクタ、または `style={{ '--jimble-button-radius': '9999px' } as React.CSSProperties}`）。
- 倍率でまとめて変える: `--jimble-radius-scale`（既定 1、0 で角なし）・`--jimble-font-size-scale`（既定 1）・`--jimble-spacing`（既定 0.25rem）。段階ごとの変数（`--jimble-radius-lg` など）が優先。文字を大きくしても入力欄の高さは変わらない（`--jimble-control-height-*`）。
- よく変えるもの: 枠 `--jimble-color-ring-card` / `-ring-divider` / `-ring-button`、影 `--jimble-card-shadow` / `--jimble-input-shadow` / `--jimble-button-shadow`（`none` で影なし）、ボタンの種類ごと `--jimble-button-{primary,secondary,danger,ghost}-bg` / `-bg-hover` / `-fg-hover`、項目の hover `--jimble-color-item-hover`、表 `--jimble-table-header-bg` / `-text` / `--jimble-table-row-hover-bg`、暗幕 `--jimble-backdrop-opacity`。
- 面の高さは背景と影を組みで変える: raised（`--jimble-color-surface-raised` + `--jimble-shadow-raised`）、overlay（`--jimble-color-surface-overlay` + `--jimble-shadow-overlay`）。
- ヘッダー・サイドバー: `--jimble-app-shell-header-bg` / `-header-text` / `-header-hover-bg` / `-header-ring`、`--jimble-app-shell-sidebar-bg` / `-sidebar-ring`、`--jimble-sidebar-nav-text` / `-icon-color` / `-icon-size` / `-hover-bg` / `-current-bg` / `-current-text` / `-ring-focus`。大きさは `--jimble-app-shell-header-height`・`-sidebar-width`・`-sidebar-collapsed-width`・`-main-padding`。**背景を暗くするなら、文字・アイコン・hover・現在のページ・フォーカスの色も一緒に変える**（文字 4.5:1、アイコン 3:1）。

```tsx
import type { CSSProperties } from 'react'
import { AppShell, Icon, NavGroup, NavItem, PageHeader, SidebarNav } from '@hidemikimura/jimble-ui-react'
import { cog6Tooth, home, shoppingCart, users } from '@hidemikimura/jimble-ui-react/icons'

// 公開している CSS 変数は、style か自分の CSS（:root など）で渡す
const darkTheme = {
  '--jimble-app-shell-header-bg': '#0f172a',
  '--jimble-app-shell-header-text': '#f8fafc',
  '--jimble-app-shell-header-hover-bg': '#1e293b',
  '--jimble-app-shell-header-ring': '#0f172a',
  '--jimble-app-shell-sidebar-bg': '#0f172a',
  '--jimble-app-shell-sidebar-ring': '#0f172a',
  '--jimble-sidebar-nav-text': '#cbd5e1',
  '--jimble-sidebar-nav-icon-color': '#94a3b8',
  '--jimble-sidebar-nav-icon-size': '1.5rem',
  '--jimble-sidebar-nav-hover-bg': '#1e293b',
  '--jimble-sidebar-nav-current-bg': '#4338ca',
  '--jimble-sidebar-nav-current-text': '#ffffff',
  '--jimble-sidebar-nav-ring-focus': '#a5b4fc',
} as CSSProperties

export default function Example() {
  return (
    <AppShell
      sidebarCollapsible
      style={darkTheme}
      header={<strong>jimble 管理画面</strong>}
      sidebar={
        <SidebarNav>
          <NavItem href="#" current icon={<Icon icon={home} />}>
            ダッシュボード
          </NavItem>
          <NavItem href="#" icon={<Icon icon={shoppingCart} />}>
            注文
          </NavItem>
          <NavItem href="#" icon={<Icon icon={users} />}>
            顧客
          </NavItem>
          <NavGroup label="設定" icon={<Icon icon={cog6Tooth} />} defaultOpen>
            <NavItem href="#">プロフィール</NavItem>
            <NavItem href="#">チーム</NavItem>
          </NavGroup>
        </SidebarNav>
      }
    >
      <PageHeader
        heading="ダッシュボード"
        description="ヘッダーとサイドバーの色、アイコンの大きさを、CSS 変数で変えています。"
      />
    </AppShell>
  )
}
```

## ダークモード

- `color-scheme` に従う。何も書かなければライト。`:root { color-scheme: light dark }` で OS に従う、`dark` で常にダーク、要素に書けばその中だけ。
- 部品側に専用の関数や Provider は無い。JS で切り替えるなら `document.documentElement.style.colorScheme = 'dark'`（`localStorage` に保存し、ちらつきを避けるなら `index.html` の `<head>` の普通の `<script>` でも当てる）。
- **ページの `body` の背景・文字の色は自分で指定する**（部品は塗らない）。
- 色の変数を 1 つの値で上書きすると両方のモードで同じになる。モードで変えるなら `light-dark(明, 暗)`（`--jimble-color-surface: light-dark(#ffffff, #0b1220)`）。

```tsx
import { Alert, Button, Card, Field, Grid, Input, Stack } from '@hidemikimura/jimble-ui-react'

const SCHEMES = [
  { scheme: 'light', label: 'ライト' },
  { scheme: 'dark', label: 'ダーク' },
] as const

export default function Example() {
  return (
    <Grid minColumnWidth="15rem" gap={4}>
      {SCHEMES.map(({ scheme, label }) => (
        <div key={scheme} style={{ colorScheme: scheme }}>
          <Card
            header={<strong>{label}</strong>}
            footer={
              <Stack direction="horizontal" gap={2} justify="end">
                <Button>キャンセル</Button>
                <Button variant="primary">保存</Button>
              </Stack>
            }
          >
            <Stack gap={3}>
              <Alert variant="info">color-scheme: {scheme}</Alert>
              <Field label="メールアドレス">
                <Input type="email" defaultValue="taro@example.com" />
              </Field>
            </Stack>
          </Card>
        </div>
      ))}
    </Grid>
  )
}
```
