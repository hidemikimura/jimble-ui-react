// title: AppShell のヘッダーの上に置く
// frame: 360
import { AppShell, Banner, NavItem, PageHeader, SidebarNav } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <AppShell
      banner={
        <Banner variant="warning">
          今夜 22 時から、保守のため止まります。<a href="#maintenance">詳しく</a>
        </Banner>
      }
      header={<strong>jimble 管理画面</strong>}
      sidebar={
        <SidebarNav>
          <NavItem href="#" current>
            ダッシュボード
          </NavItem>
          <NavItem href="#">注文</NavItem>
        </SidebarNav>
      }
    >
      <PageHeader heading="ダッシュボード" />
    </AppShell>
  )
}
