// title: サイドバーを細くできる（sidebarCollapsible。ヘッダー左のボタンで切り替え）
// frame: 560
import { AppShell, Card, Icon, NavGroup, NavItem, PageHeader, SidebarNav } from '@hidemikimura/jimble-ui-react'
import { cog6Tooth, home, shoppingCart, users } from '@hidemikimura/jimble-ui-react/icons'

export default function Example() {
  return (
    <AppShell
      sidebarCollapsible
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
          <NavGroup label="設定" icon={<Icon icon={cog6Tooth} />}>
            <NavItem href="#">プロフィール</NavItem>
            <NavItem href="#">チーム</NavItem>
          </NavGroup>
        </SidebarNav>
      }
    >
      <PageHeader
        heading="ダッシュボード"
        description="ヘッダー左のボタンで、サイドバーを細くできます。細いときも、マウスを重ねると項目名と子項目が出ます。"
      />
      <Card style={{ marginTop: '1rem' }}>
        <p style={{ margin: 0 }}>ここに本文が入ります。</p>
      </Card>
    </AppShell>
  )
}
