// title: 色とアイコンの大きさを変える（ダークなヘッダーとサイドバー）
// frame: 560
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
