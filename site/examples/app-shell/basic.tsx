// title: 管理画面の枠組み（幅を変えると、サイドバーがドロワーになります）
// frame: 520
import { AppShell, Button, Card, NavGroup, NavItem, PageHeader, SidebarNav } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <AppShell
      header={
        <>
          <strong>jimble 管理画面</strong>
          <Button size="sm" variant="ghost" style={{ marginInlineStart: 'auto' }}>
            ログアウト
          </Button>
        </>
      }
      sidebar={
        <SidebarNav>
          <NavItem href="#" current>
            ダッシュボード
          </NavItem>
          <NavItem href="#">注文</NavItem>
          <NavItem href="#">顧客</NavItem>
          <NavGroup label="設定">
            <NavItem href="#">プロフィール</NavItem>
            <NavItem href="#">チーム</NavItem>
          </NavGroup>
        </SidebarNav>
      }
    >
      <PageHeader
        heading="ダッシュボード"
        description="今日の状況です。"
        actions={<Button variant="primary">新規注文</Button>}
      />
      <Card style={{ marginTop: '1rem' }}>
        <p style={{ margin: 0 }}>ここに本文が入ります。</p>
      </Card>
    </AppShell>
  )
}
